// フィールド（探索・戦闘）シーン
import { ENEMY_STREAM, FX_STREAM, streamFor } from '../systems/rng';
import Phaser from 'phaser';
import { registerArt } from '../art/art';
import { registerBossArt } from '../art/boss';
import { WorldPainter } from '../art/world';
import { HERO_CLASS_IDS, heroTextureKey, type HeroFrame } from '../art/hero';
import { ATTIC, BED_TILE, BED_WAKE, DREAM_CLOCK, DREAM_ROOM, DREAM_STAIRS, DREAM_START } from '../data/map';
import { BOSS_ESCORT, bossFirstShards, DREAM, DREAM_KINDS, DREAM_SHARD, dreamBossDef, dreamDef, dreamRecord, enemyCount, isBossFloor, reachFloor, WAKE_LINE_CHANCE, WAKE_LINES } from '../systems/dream';
import { classSkillOf, PARTY_TIME, partySpeedMul, ROUNDS } from '../systems/classSkills';
import { registerChapter2Art } from '../art/chapter2Art';
import { CANAL_IDS, type CanalId, DEEP, NECK_GATE, FOLDS, GATE_RETURN, HILL, INNER, inNoCarveZone, scmX, LARYNX, MAXILLA, NECK, NOSE, NP, OMC, SINUS, THROAT, TONSIL_BACK, swellRow, TUBE, TYMP, TYMP_ARRIVE, TYMP_DOOR, TYMP_SIGNS } from '../data/map';
import { doorOpenSec, shouldYawn, TUBE_DOOR } from '../systems/eustachian';
import { registerHillArt } from '../art/hillArt';
import { carveCrystal, CRYSTAL, crystalStage } from '../systems/tragusHill';
import { BRIDGE_ORDER, bridgeChoices, canCloseFlap, CLEAR_REWARD, isRightPart } from '../systems/reconstruction';
import { registerDeepAtticArt } from '../art/deepAtticArt';
import { registerNasopharynxArt } from '../art/nasopharynxArt';
import { registerNoseArt } from '../art/noseArt';
import { registerPolypArt } from '../art/polypArt';
import { registerSinusArt } from '../art/sinusArt';
import { registerThroatArt } from '../art/throatArt';
import { registerNeckArt } from '../art/neckArt';
import { registerInnerArt } from '../art/innerArt';
import { registerMastoidArt } from '../art/mastoidArt';
import { otolithPos, OTOLITH, tiltDir, tiltPhase } from '../systems/innerEar';
import { APEX, APEX_PX, COCHLEA, cycleSec, dryRadius, FLOORS, fillSecFor, GAME_CLEAR_REWARD, HYDROPS, hydropsDamage, hydropsPhase, hydropsScale, hydropsWaveHits, hydropsWaveRadius, type HydropsPhase, waveGapAngle } from '../systems/cochlea';
import { showEnding } from '../ui/ending';
import { ARENA, ARENA_CELLS, ARENA_SEPTA, arenaCellCenter, erodeTarget, LEFT_EAR_REWARD, MASTOID, MASTOIDITIS, nextCell, SEPTA, SEPTUM_HP } from '../systems/mastoid';
import { CH4_CLEAR_REWARD, firstEmptySlot, POLYP, rootDamage, stepRegrow } from '../systems/polyp';
import { ABSCESS, abscessWaveHits, canSummonChain, CH6_CLEAR_REWARD, inHotFloor, isHot, waveRadius } from '../systems/abscess';
import { glottisPhase, pushToward, SWALLOW, swallowPhase } from '../systems/larynx';
import { inPellet, NODULES, onVoiceLine, PART3_CLEAR_REWARD, reviveHp, shouldRevive } from '../systems/nodules';
import { ADULT, ADULT_KINDS, ADULTS, adultsDown, allAdultsDown, type AdultKind, inPool, nextAdultPhase, splitsCrossed } from '../systems/adultDragon';
import { CYST, cystWaveHits, cystWaveRadius, PARATHYROID_COUNT, PART4_CLEAR_REWARD, shouldShrink, swellHealAmount, swellUp } from '../systems/cyst';
import { CH8_CLEAR_REWARD, inStonePellet, laneEvery, MEAL, mealPhase, onStoneLane, peeledLayers, STONE, stoneTexture } from '../systems/sialolith';
import { coreDamage, FUNGUS, inLiquid, PART2_CLEAR_REWARD, regenCore, shouldSplit, sporeInterval, sporesToRelease, tideAt } from '../systems/fungus';
import { ALLERGEN_KINDS, isSwollen, NOSE_FX, noseSideAt, noseTierAt, stepSwell } from '../systems/nose';
import { ADENOID, adenoidBodyDamage, adenoidScale, blockAfterLobeBreak, blockAfterLobeHit, canSummonNp, CH3_CLEAR_REWARD, clogLevel, clogSpeedMul, stepBlock } from '../systems/adenoid';
import { canSummonPearl, carvePlate, DRAGON, freshPlates, pillarStage, plateDamage, platesLeft } from '../systems/pearlDragon';
import { dreamTextureKey, registerDreamArt } from '../art/dreamArt';
import { artLayout, BEHIND_HERO, ENEMY_BODY, groupOffset, petLayout } from '../systems/enemyArt';
import { canCarve, carveWall, GATE_WALL_HP, wallStage } from '../systems/boneWall';
import { areaAtRow, areaCameraY, nearAreaEdge, type Area } from '../data/areas';
import { ARENA_BOTTOM, CAVE_MIN_LEVEL, LAIR_BOTTOM, LAIR_TOP, PLUG_TILE, buildMap, canalCenter, regionAtRow, REGIONS, ISTHMUS_CERUMEN_ROWS, MAP_H, MAP_W, SPAWN_ZONES, T, TILE, WALKABLE, type MapData, type Spawn } from '../data/map';
import { pickRespawnTile, respawnSeconds, zoneCandidates } from '../systems/spawning';
import { gearLightWithLevel, giveAccExp } from '../systems/equipment';
import { addMaterial, canRegrow, CERUMEN_REGROW_SEC, tickBuffs } from '../systems/exchange';
import { BUFF_POWER, CERUMEN_MAT_CHANCE, MATERIALS, TRADERS } from '../data/materials';
import { registerMaterialIcons } from '../art/materialIcons';
import { petArtSize, petTextureKey, registerCompanionArt } from '../art/companionArt';
import { onCerumen, onKill, onVisit, questDef } from '../systems/quests';
import {
  COMPANIONS, type Companion, giveCompanionExp, isCompanionKind, PET_BEHAVIOR, petPower, pickPetTarget,
  recruitChance, recruitOrResearch, RESEARCH_DONE_MONEY, RESEARCH_MAX, researchTitle, RETURN_DIST, takeNoteRewards, TOGGLE_COOLDOWN, toggleOut, type CompanionKind,
} from '../systems/companions';
import { fmtNum } from '../systems/format';
import { BULGE, BULGE_SUMMONS, bulgeDefense, canIncise, stepGauge, waveHits } from '../systems/boss';
import { canSummon, PLUG, PLUG_SUMMONS, shellCracked, shellDamage } from '../systems/plug';
import { REBIRTH_LEVEL } from '../systems/rebirth';
import { hurtCompanion, PET_HP, PET_SHOT_COLOR, PET_SHOT_SPEED, petContactDamage, petHpOf, petMaxHpOf, petSpecialDamage, pickChaseTarget, restoreAll } from '../systems/petHp';
import { petDerivedOf } from '../systems/petStats';
import { CERUMEN, ENEMIES, GEARS, ITEMS, WEAPONS, type EnemyDef, type EnemyKind } from '../data/gameData';
import { darknessAtRow, equipmentLight, lightRadius } from '../systems/lighting';
import { pixelZoom } from '../systems/view';
import { attackCandidates, calcDamage, contactDamage, hitChance, nearestInRange, overhang, rollHit } from '../systems/combat';
import { addExp, attackInterval, MAG_SPECIAL_PER_POINT, STAT_KEYS } from '../systems/progression';
import { facingFrom, type Facing } from '../systems/input';
import {
  CAUTERY_RADIUS, CAUTERY_RANGE, CAUTERY_SEC, CAUTERY_TICK, castBlock, INCISED_MULT, INCISED_SEC, INCISION_HALF_ANGLE,
  INCISION_LEVEL, INCISION_RADIUS, inCone, learnSpell, SPELLS, spellPower, spRegen, type SpellId,
  CURETTE_DEF_IGNORE, CURETTE_HALF_ANGLE, CURETTE_RADIUS, DRILL_LENGTH, DRILL_SEC, DRILL_TICKS, DRILL_WIDTH, inLine, pierceDef,
} from '../systems/magic';
import { addItem, bus, curClass, curGearBonus, derived, ear, gainItem, itemCount, itemRoomOf, moneyMul, petSkills, petStowedRate, progress, rebirths, reloadGuard, store } from '../game/store';
import { writeSave } from '../game/storage';

type Body = Phaser.Physics.Arcade.Body;
type Sprite = Phaser.Physics.Arcade.Sprite;

interface EnemyState {
  def: EnemyDef;
  hp: number;
  group: number; // 出現グループ番号
  home: Phaser.Math.Vector2;
  wanderT: number;
  wanderDir: Phaser.Math.Vector2;
  stun: number;
  enraged: boolean;
  dropT: number; // ホテリの「腫れ」を残す間隔
  incisedT: number; // 魔法「切開線」の「切開」の状態の残り秒数（受けるダメージ＋25%。設計レビュー37）
  regenBlockT: number; // 魔法「焼灼」で再生が止まっている残り秒数（再生する敵は第2章から）
  areaId?: string; // 出た画面（エリア）。このエリアから出ない・ほかのエリアにいる間は止まって隠れる（v0.4.3.1：設計レビュー79）
  parked?: boolean; // ほかのエリアにいるので止まって隠れている
  plates?: number[]; // 真珠竜の殻の板の耐久（v0.4.4：設計レビュー82 RR2）
  adult?: { phase: 'walk' | 'windup' | 'charge' | 'rest'; t: number; vx: number; vy: number; poolT: number; poolTick: number; pools: { x: number; y: number; warn: number; t: number }[]; lastHp: number }; // 真珠竜の成竜の動き（v0.9.0）
  rand?: () => number; // 敵ごとの乱数の流れ（R2。v0.8.0.1：設計レビュー113）。無い敵は Math.random
}

/** 崩せる骨の壁（v0.4.3 門・v0.4.4 奥） */
interface BoneWall {
  id: string; // 'gate'・'inner'（上鼓室）、'eth_*'（篩骨洞の薄い仕切り：v0.6.2）
  hp: number;
  max: number;
  img: Phaser.GameObjects.Container;
  body: Phaser.GameObjects.Rectangle;
  cracks: Phaser.GameObjects.Graphics;
  vertical?: boolean; // 縦向き（1マス×2マス）。乳突の奥のボス部屋の仕切り（v0.10.1）
  colliders?: Phaser.Physics.Arcade.Collider[]; // 作り直す壁だけ、壊すときに外す（v0.10.1）
}

/** 真珠竜の動き（歩く → 前触れ → 突進 → 止まる）と、時間で使う技の残り秒数 */
interface DragonAi {
  mode: 'walk' | 'windup' | 'charge' | 'rest';
  t: number;
  dx: number;
  dy: number;
  flakeCd: number;
  erodeCd: number;
  summonCd: number;
}
function newDragonAi(): DragonAi {
  return { mode: 'walk', t: 2, dx: 0, dy: 0, flakeCd: 4, erodeCd: 6, summonCd: 5 };
}

/** 大きな敵（ボス・洞窟の主・幻の主・真珠竜）：押し戻されない・引き寄せられない・仲間にならない */
function isBigDef(d: EnemyDef | undefined): boolean {
  return !!(d?.boss || d?.miniBoss || d?.dreamBoss || d?.midBoss || d?.guard || d?.polyp || d?.fungus === 'core' || d?.fishbone || d?.abscess || d?.nodule || d?.sialolith || d?.cyst || d?.adult || d?.otolith || d?.hydrops || d?.mastoiditis); // 番人アデノイドと張り出し（v0.5.1）・鼻茸の房（v0.6.1）・真菌の塊（v0.6.3）・刺さった骨（v0.7.0）・膿の袋（v0.7.1）
}

/** 出している仲間（設計レビュー41） */
interface Pet {
  kind: CompanionKind;
  s: Sprite;
  cd: number; // 次に攻撃できるまでの秒数
  ax: number; // 不動の仲間の置き場所（それ以外は使わない）
  ay: number;
  inv: number; // 攻撃を受けたあと、続けて受けない残り秒数（v0.2.13）
  bar: Phaser.GameObjects.Graphics; // 頭の上の体力の帯
  ring: Phaser.GameObjects.Ellipse; // 足元の青い輪（敵と見分ける仲間の印：v0.4.2.4）
  art: number; // 絵の大きさ（ドット）
}

/** 仲間の弾（v0.2.13：設計レビュー51 Z3） */
interface PetShot {
  dot: Phaser.GameObjects.Arc;
  glow: Phaser.GameObjects.Arc;
  t: Sprite;
  pow: number;
  mult: number;
  crit: number;
  life: number;
  trailT: number;
  color: number;
}

/** 魔法「焼灼」の円（設計レビュー37） */
interface Burn {
  x: number;
  y: number;
  t: number; // 残り秒数
  tick: number; // 次にダメージを与えるまでの秒数
  g: Phaser.GameObjects.Graphics;
}

interface CerumenState {
  idx: number;
  hp: number;
}

const CONVEYOR_SPEED = 16; // 外耳道の床が外向き（画面下向き）に流れる速さ px/秒（演出：MED-EAC-04）
const INVULN = 0.8;
const VILLAGE_ROW = REGIONS.find((r) => r.id === 'village')!.y0; // 集落の先頭行（外耳道の入口）
const NOTE_COUNT = 16; // 響きの粒の数
const NOTE_SPEED = 18; // 響きの粒が奥（画面の上）へ進む速さ px/秒
const NPC_SPOTS: [number, number][] = [[6, 129], [13, 130], [9, 134], [16, 127]]; // 響きの民の初期位置（タイル）
const DUST_INTERVAL = 0.12; // 走りの煙を出す間隔（秒）
const DUST_MIN_INPUT = 0.6; // スティックをこれ以上倒しているときだけ煙を出す
const DARK_SIZE = 1024; // 暗幕テクスチャの一辺（ワールド px）。引いた画面（PC の1倍表示を含む）より十分大きくする
const DARK_COLOR = '22, 8, 12'; // 暗い赤褐色（皮膚の中にいる感じ）
const LIGHT_FORWARD = 10; // 明かりの中心を向いている方向へずらす量（px）
// --- 中ボス「膨隆の主」（設計レビュー21） ---
const BOSS_X = canalCenter(2) * TILE + 8; // 鼓膜の門の中心
const BOSS_Y = BULGE.height / 2; // 絵の上端を行0にそろえる
const INCISE_Y = BOSS_Y + 26; // 切開する場所（膨らみの下端）
const SUMMON_GI0 = 1000; // 呼び出した起炎菌の組番号はここから（再出現しない）
const PLUG_GI0 = 2000; // 洞窟の主が呼び出した菌の組番号はここから（再出現しない。v0.2.11）
const SKILL_REGEN_SEC = 5; // アエルギのスキル：5秒ごとに回復（v0.3.3）
const PICKUP_BASE = 16; // 拾う範囲（体が触れる程度。大耳垢のスキルで広がる：v0.3.3）
const ENEMY_ANIM_FPS = 3; // 敵の2コマの速さ（1秒に3コマ。響きの民と同じ。仮：設計レビュー65 II4）
// 画面（エリア）の切り替え（v0.4.3.1：設計レビュー79 QQ1。数値は仮）
const AREA_FADE_OUT_MS = 110; // 暗転
const AREA_FADE_IN_MS = 170; // 明転
const AREA_COVER_COLOR = 0x000000; // エリアの外を覆う幕の色
// v0.6.2：地図が575行まで伸び、物の深さ（行×16）が9000を超えたので、重ねる層をすべて +10000 した（暗さ 19000・響きの粒 19001・
// 画面の切り替えの黒い覆い 19002・攻撃の光など 19500〜20000）
const AREA_COVER_DEPTH = 19002; // 暗さ（19000）・響きの粒（19001）より上。攻撃の光など一瞬の演出（19500〜）より下
const AREA_EDGE_PX = 4; // 境目からこれだけ入ったら切り替える（px）
const AREA_EDGE_CALM_PX = TILE; // 境の上下これだけの間は外耳道の床の流れを止める（px。v0.4.3.2：レポート80 §4 案A）
const AREA_COVER_PAD = 2000; // 地図の外まで覆う余白（px）
const MARUTO_ID = 'i_maruto'; // 丸刀（第2章の鍵になる道具：v0.4.0）
const DREAM_GI0 = 3000; // 夢回廊の幻の組番号はここから（再出現しない。v0.3.1）
const DRAGON_GI0 = 9000; // 真珠竜が呼び出した子の組番号はここから（再出現しない。v0.4.4。夢回廊の幻には数えない）
const HILL_GI0 = 9500; // 耳珠の丘の頂上の守りの敵（再出現しない。v0.4.5）
const ADENO_GI0 = 9800; // 番人アデノイドの張り出し（9800・9801）と、呼び出した菌（9810から）。再出現しない（v0.5.1）
const ADENO_SUMMON_GI0 = 9810;
const POLYP_GI0 = 30000; // 鼻茸の房（30000〜30004。再出現しない。v0.6.1）
const FUNGUS_GI0 = 40000; // 真菌の塊（40000）とかけら（40001〜40003）。上顎洞に入ったときに出す。再出現しない（v0.6.3）
const FUNGUS_SPORE_GI0 = 40100; // 真菌の塊がまいた胞子（40100〜49999。再出現しない）
const THROAT_GI0 = 50000; // 中咽頭：陰窩の穴から出た白い粒・分かれた短い鎖（50000〜59999。再出現しない。v0.7.0）
const FISHBONE_GI = 60000; // 中咽頭の中ボス「刺さった骨」（右の森に入ったときに出す。v0.7.0）
const ABSCESS_GI = 61000; // 扁桃の裏のボス「膿の袋」（部屋に入ったときに出す。v0.7.1）
const ABSCESS_SUMMON_GI0 = 61100; // 膿の袋が呼んだ鎖の球菌（61100〜61999。再出現しない）
const NODULE_GI_L = 62000; // 声帯のボス：左のこぶ（部屋に入ったときに出す。v0.7.3）
const NODULE_GI_R = 62001; // 声帯のボス：右のこぶ
const STONE_GI = 63000; // 第8章のボス「唾石」（管に入ったときに出す。v0.8.1）
const STONE_SHARD_GI0 = 63100; // 唾石の層がはがれたときに飛び出したかけら（63100〜63999。再出現しない）
const CYST_GI = 65000; // 第9章のボス「側頸嚢胞」（側頸に入ったときに出す。v0.8.2）
const COLD_GI0 = 65100; // 嚢胞へ向かうかぜの粒（65100〜65999。再出現しない）
const ADULT_GI: Record<AdultKind, number> = { bone: 66000, split: 66001, shell: 66002 }; // 真珠竜の成竜（部屋に入ったときに出す。v0.9.0）
const WORLD_CHUNK = 4096; // 背景の絵を分ける高さ px（v0.9.2）
const MAS_BOSS_GI = 69000; // 乳突炎（ボス部屋に入ったときに出す。v0.10.1）
const MAS_BUG_GI0 = 69100; // 乳突炎が仕切りを溶かしたときに出す菌（69100〜69999。再出現しない）
const HYDROPS_GI = 68000; // ラスボス「内リンパ水腫」（頂の部屋に入ったときに出す。v0.9.2）
const HYD_DROP_GI0 = 68100; // 水腫が出した内リンパのしずく（68100〜68999。再出現しない）
const OTOLITH_GI0 = 67000; // 中ボス「迷い込んだ耳石」の3つ（67000〜67002。後半規管に入ったときに出す。v0.9.1）
const CANAL_NAME: Record<CanalId, string> = { lat: '外側半規管', ant: '前半規管', post: '後半規管' };
const ADULT_CHILD_GI0 = 66100; // 分かれる竜から分かれ出た子（66100〜66999。再出現しない）
const NOSE_GI0 = 20000; // 鼻腔：ダニのかけらが分かれた小さい方（再出現しない。v0.6.0）
const NP_SUMMON_KINDS: EnemyKind[] = ['np_pneumo', 'np_hflu', 'np_morax', 'np_staph'];
/** 伝音の架け橋の台（v0.4.6）：橋のたもと（鼓索神経の上の行）の右 */
const BRIDGE_PEDESTAL = { tx: TYMP.bridge[1] + 1, ty: TYMP.hallTop } as const;
const DREAM_REGION_Y0 = REGIONS.find((r) => r.id === 'dream')!.y0;
const DREAM_REGION_Y1 = REGIONS.find((r) => r.id === 'dream')!.y1;
const TYMP_REGION_Y0 = REGIONS.find((r) => r.id === 'tympanum')!.y0;
const ARENA_DARK = 0.35; // 戦いの間（膨隆の主の赤い光）と撃破後（光錐の戻った鼓膜）は広間が少し明るい（演出）
const SWELL_SLOW = 0.55; // ホテリの「腫れ」を踏んだときの速度の倍率（v0.1 から）
// 集落の入口（扉の1つ下のタイルの上端あたり）
const SHOP_DOOR = { x: 14 * TILE + 8, y: 126 * TILE + 2 }; // 器械室＝医療材料室
const SMITH_DOOR = { x: 4 * TILE + 8, y: 126 * TILE + 2 }; // 診療所＝器械の手入れ
const BOARD_POS = { x: 10 * TILE + 8, y: 128 * TILE + 8 }; // 依頼の掲示板（設計レビュー44）
// ニゲル（v0.2.10）：体力の戻り（毎秒・最大体力の割合）、胞子の間隔と威力（数値は仮）
const NIGER_REGEN = 0.02;
const NIGER_SPORE_SEC = 3;
const NIGER_SPORE_MUL = 0.7;

export class FieldScene extends Phaser.Scene {
  private mapData!: MapData;
  private layer!: Phaser.Tilemaps.TilemapLayer;
  private player!: Sprite;
  private enemies!: Phaser.Physics.Arcade.Group;
  private npcs!: Phaser.Physics.Arcade.Group;
  private cerumens!: Phaser.Physics.Arcade.StaticGroup;
  private swells!: Phaser.Physics.Arcade.Group;
  private drops!: Phaser.Physics.Arcade.Group;
  private professor!: Phaser.Physics.Arcade.Image;
  private desk!: Phaser.Physics.Arcade.Image;
  private flakes: Phaser.GameObjects.Image[] = [];
  private notes: Phaser.GameObjects.Image[] = [];
  private darkness!: Phaser.GameObjects.Image;
  private darkTex!: Phaser.Textures.CanvasTexture;
  private drawnRadius = -1;

  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private stick = new Phaser.Math.Vector2(0, 0);
  private attackHeld = false;
  private facing = new Phaser.Math.Vector2(0, -1);
  private dir: Facing = 'down'; // 主人公の見た目の向き（4方向）

  private attackCd = 0;
  private specialCd = 0;
  private invuln = 0;
  private slowUntil = 0;
  private dustT = 0;
  private dead = false;

  private regionId = '';
  /** いまの画面（エリア）。v0.4.3.1：設計レビュー79 QQ1 */
  private areaId = '';
  /** 画面の切り替え中（暗転している間） */
  private areaFading = false;
  /** いまのエリアの外（上・下）を覆う黒い幕 */
  private areaCovers: Phaser.GameObjects.Rectangle[] = [];
  /** 前の frame の主人公の y（瞬間移動を見分ける） */
  private lastAreaCheckY = 0;
  private nearProfessor = false;
  private onDesk = false;
  private atShop = false; // 医療材料室（器械室）の入口
  private atTrader: string | null = null; // 近くにいる交換 NPC
  private cerumenRegrow = new Map<number, number>(); // 取り除いた耳垢が戻るまでの残り秒数
  private atSmith = false; // 診療所の入口（器械の手入れ）
  private atBoard = false; // 依頼の掲示板（設計レビュー44）
  private gateShown = false;
  private bladeHintAt = -99;
  private groupsDead = new Map<number, number>(); // グループ番号 → 全滅した時刻
  private groupSpawn = new Map<number, Spawn>(); // 初期配置（倒れて戻るときに使う）
  // 乱数の流れ（v0.8.0.1：設計レビュー113）。種は画面を作るときに Math.random から1回だけ引く
  private rngSeed = 0;
  private fxRand: () => number = Math.random; // 飾りの流れ（R1）
  private groupSpawnN = new Map<number, number>(); // 組を何回出したか（R2 の番号に使う）
  private zoneCands: { tx: number; ty: number }[][] = []; // 出現エリアごとの再出現候補タイル
  private autosaveT = 0;
  // ボス戦
  private boss: Sprite | null = null;
  private bossActive = false; // 主人公が広間に入って戦いが始まっている
  private gauge = 0; // 膨隆ゲージ
  private vulnT = 0; // 切開後に弱っている残り時間
  private summonT = 0;
  private dripT = 0;
  private waveT = 0;
  private summonIdx = 0;
  private nextSummonGi = SUMMON_GI0;
  private waves: { r: number; hit: boolean; g: Phaser.GameObjects.Graphics; petHit?: Set<CompanionKind> }[] = [];
  private puddles!: Phaser.Physics.Arcade.Group;
  private slowMul = SWELL_SLOW;
  private hudT = 0;
  private buffT = 0;
  private buffShown = false;
  private unsubs: (() => void)[] = [];
  // 魔法（設計レビュー37）
  private spellCd: Record<SpellId, number> = { incision: 0, cautery: 0, curette: 0, drill: 0 };
  // 上鼓室の門の骨の壁（v0.4.3：設計レビュー77 PP2）
  /** 崩せる骨の壁（上鼓室の門：v0.4.3、奥の骨の壁：v0.4.4） */
  private boneWalls: BoneWall[] = [];
  // 真珠竜（v0.4.4：設計レビュー82 RR2）
  private dragonAi: DragonAi = newDragonAi();
  private plateImgs: Phaser.GameObjects.Image[] = [];
  private pillars: { hp: number; img: Phaser.GameObjects.Image; body: Phaser.GameObjects.Rectangle }[] = [];
  private pearlFlakes!: Phaser.Physics.Arcade.Group; // 真珠竜の白いはがれ
  private nextDragonGi = DRAGON_GI0;
  private chestImg: Phaser.GameObjects.Image | null = null;
  // 耳珠の丘（v0.4.5：設計レビュー84 SS2）
  private crystal: { hp: number; img: Phaser.GameObjects.Image; body: Phaser.GameObjects.Rectangle } | null = null;
  private hillChestImg: Phaser.GameObjects.Image | null = null;
  private hillHintAt = 0;
  // 再建と第2章のクリア（v0.4.6：設計レビュー84 SS3〜SS5）
  private bridgeG: Phaser.GameObjects.Graphics | null = null;
  private cartilageWall: Phaser.GameObjects.Rectangle | null = null;
  /** 問いかけ（壁・架け橋・皮弁）を出したあと、その場所から離れるまで次を出さない */
  private askedAt: string | null = null;
  // 耳管（v0.5.0：設計レビュー87 TT2・TT3）
  private tubeDoor: { img: Phaser.GameObjects.Graphics; body: Phaser.GameObjects.Rectangle; openUntil: number } | null = null;
  private tubeIdle = 0;
  // 上咽頭・番人アデノイド（v0.5.1：設計レビュー87 TT5・TT7）
  private adeno = { block: 0, pulseCd: 0, summonCd: 0, windup: 0, regrow: [-1, -1] as number[], pulseG: null as Phaser.GameObjects.Graphics | null };
  private nextAdenoGi = ADENO_SUMMON_GI0;
  private clogFx: Phaser.GameObjects.Graphics | null = null; // 耳の詰まり：画面の端がにじむ（演出）
  private plazaPlug: Phaser.GameObjects.Graphics | null = null; // 広場の入口（耳管の出口の側）をふさいでいく組織（演出）
  private npChestImg: Phaser.GameObjects.Image | null = null;
  private npHub: Phaser.GameObjects.GameObject[] = [];
  private villagePipeImg: Phaser.GameObjects.Image | null = null;
  private atNpDesk = false;
  private atNpOutpost = false;
  // 鼻腔（v0.6.0：設計レビュー94）
  private turbSwells: { tier: number; side: 'L' | 'R'; level: number; zone: Phaser.GameObjects.Zone; g: Phaser.GameObjects.Graphics }[] = [];
  private npGateImgs: Phaser.GameObjects.Image[] = [];
  private noseRoadImg: Phaser.GameObjects.Image | null = null;
  private nextNoseGi = NOSE_GI0;
  private sneezeReadyAt = 0;
  private springReadyAt = 0;
  // 鼻茸の房（v0.6.1：設計レビュー96）
  private polypFx = { regrowT: POLYP.regrowSec as number, dripT: POLYP.dripEvery as number, drips: [] as { x: number; y: number; t: number; g: Phaser.GameObjects.Graphics }[], wets: [] as { x: number; y: number; t: number; g: Phaser.GameObjects.Graphics }[] };
  private omcFrom = 0; // 0：左の中鼻道から来た、1：右から
  private omcExitImg: Phaser.GameObjects.Image | null = null;
  // 副鼻腔（v0.6.2：設計レビュー98）
  private sporeClouds: { x: number; y: number; t: number; g: Phaser.GameObjects.Graphics }[] = [];
  private frontalChestImg: Phaser.GameObjects.Image | null = null;
  private sinusHintAt = 0;
  private noCarveRings: Phaser.GameObjects.Graphics[] = []; // 蝶形骨洞にいるときだけ見せる（v0.6.3）
  // 上顎洞（v0.6.3）：液の満ち引き・胞子・かけら
  private fungusFx = { tideT: 0, sporeT: FUNGUS.sporeEvery as number, split: false, mouthT: 0 };
  private nextFungusSporeGi = FUNGUS_SPORE_GI0;
  // 中咽頭（v0.7.0）：陰窩の穴ごとの待ち時間・出した白い粒の組、刺さった骨の揺れ
  private nextThroatGi = THROAT_GI0;
  private cryptT = new Map<string, number>();
  private cryptGrains = new Map<string, number[]>();
  private boneFx = { t: 4, ring: null as Phaser.GameObjects.Graphics | null };
  // 扁桃の裏（v0.7.1）：ふくらむ波・呼ぶ・熱い床
  private abscessFx = { waveT: ABSCESS.waveEvery as number, waveAge: -1, hit: false, summonT: ABSCESS.summonEvery as number, hotT: 0 };
  private nextAbscessGi = ABSCESS_SUMMON_GI0;
  // 下咽頭・喉頭（v0.7.2）：飲みこみの波・声門の扉、床が押す速さ
  private larynxFx = { swallowT: 0, glottisT: 0, lastSwallow: 'idle' as string, lastGlottis: 'open' as string };
  private pushVX = 0;
  private pushVY = 0;
  private epiZone: Phaser.GameObjects.Zone | null = null;
  private glottisZone: Phaser.GameObjects.Zone | null = null;
  private larynxG: Phaser.GameObjects.Graphics | null = null;
  private larynxChestImgs: Phaser.GameObjects.Image[] = [];
  // 声帯の間（v0.7.3）：声の線・向かい合う（片方を倒した時刻）
  private noduleFx = { beamT: NODULES.beamEvery as number, flash: 0, deadAt: { L: -1, R: -1 } as Record<'L' | 'R', number>, pelletT: NODULES.pelletEvery as number, pellets: [] as { x: number; y: number; t: number }[] };
  private noduleG: Phaser.GameObjects.Graphics | null = null;
  // ワルトン管：食事の合図・唾石（v0.8.1：設計レビュー117）
  private ductFx = { mealT: 0, lastMeal: 'idle' as string, laneT: STONE.laneEvery[0] as number, laneFlash: 0, pelletT: STONE.pelletEvery as number, pellets: [] as { x: number; y: number; t: number }[], peeled: -1, engaged: false };
  private ductG: Phaser.GameObjects.Graphics | null = null;
  private nextStoneShardGi = STONE_SHARD_GI0;
  // 側頸・甲状腺（v0.8.2：設計レビュー120）
  private latFx = { waveT: CYST.waveEvery as number, wave: -1, waveHit: false, bugT: CYST.bugEvery / 2, swell: 0, fedAt: 0 };
  private latG: Phaser.GameObjects.Graphics | null = null;
  private thyG: Phaser.GameObjects.Graphics | null = null;
  private nextColdGi = COLD_GI0;
  private smgEastDoorImg: Phaser.GameObjects.Image | null = null;
  private latChestImg: Phaser.GameObjects.Image | null = null;
  // 真珠竜の成竜（v0.9.0：設計レビュー124）
  private adultG: Phaser.GameObjects.Graphics | null = null;
  private nextAdultChildGi = ADULT_CHILD_GI0;
  // 内耳（v0.9.1：設計レビュー126）
  private ovalDoorImg: Phaser.GameObjects.Image | null = null;
  private latCanalChestImg: Phaser.GameObjects.Image | null = null;
  private postFx = { t: 0, a: -Math.PI / 2, lastPhase: 'roll' as string, lastHp: -1 };
  private vertigoT = 0;
  // 蝸牛「渦巻の塔」・頂の部屋（v0.9.2：設計レビュー128）
  private bellImgs: Phaser.GameObjects.Image[] = [];
  private summitDoorImg: Phaser.GameObjects.Image | null = null;
  private cochleaDoorImg: Phaser.GameObjects.Image | null = null;
  private towerG: Phaser.GameObjects.Graphics | null = null;
  private hydG: Phaser.GameObjects.Graphics | null = null;
  private hydFx = { u: 0, phase: 'ebb' as HydropsPhase, wave: -1, waveHit: false, waveN: 0, waterT: 0, lastPhase: 'ebb' as HydropsPhase, lastHp: -1 };
  private nextHydDropGi = HYD_DROP_GI0;
  // クリア後の門（v0.9.3：設計レビュー130）
  private tegmenDoorImg: Phaser.GameObjects.Image | null = null;
  private neckGateImg: Phaser.GameObjects.Image | null = null;
  private neckGateNear = false;
  // クリア後の左耳（v0.10.0：設計レビュー132）
  private leftTubeImg: Phaser.GameObjects.Image | null = null;
  private masGlow: Record<string, Phaser.GameObjects.Rectangle> = {};
  private masChestImgs: Record<string, Phaser.GameObjects.Image> = {};
  // 乳突の奥のボス（v0.10.1：設計レビュー134）
  private masG: Phaser.GameObjects.Graphics | null = null;
  private masFx = { built: false, cell: ARENA.startCell as string, erodeT: MASTOIDITIS.erodeEvery as number, erodeId: '', erodeWarn: 0, moveT: MASTOIDITIS.moveEvery as number, moveWarn: 0, moveTo: '', moveN: 0, heatT: MASTOIDITIS.heatEvery as number, heats: [] as { x: number; y: number; t: number }[], fused: false, bugN: 0 };
  private nextMasBugGi = MAS_BUG_GI0;
  private abscessG: Phaser.GameObjects.Graphics | null = null;
  private maxLiquid: Phaser.GameObjects.Graphics | null = null;
  private inputLen = 0;
  private nextHillGi = HILL_GI0;
  private wallHintAt = 0;
  private drillRun: { t: number; tick: number; n: number; fx: number; fy: number; g: Phaser.GameObjects.Graphics } | null = null;
  private burns: Burn[] = [];
  private markG!: Phaser.GameObjects.Graphics; // 「切開」の状態の印
  // 仲間（設計レビュー39・41）：出している仲間
  private pets = new Map<CompanionKind, Pet>();
  // 洞窟の主「固まった大耳垢」（v0.2.11：設計レビュー46 V4）
  private plugSummonT = 0;
  private fullHintAt = -99999; // 「これ以上持てない」の知らせを出した時刻
  private petShots: PetShot[] = [];
  private petHudT = 0;
  private wasInVillage = true;
  private plugSummonIdx = 0;
  private nextPlugGi = PLUG_GI0;
  private petToggleAt = 0; // 出す・しまうの連打の防止（この時刻まで押せない。performance.now）
  // 当直明けの夢回廊（v0.3.1：設計レビュー58）。今の階は store.dreamFloor（0＝起きている）
  private dreamStairs!: Phaser.GameObjects.Image;
  private dreamSky!: Phaser.GameObjects.Graphics;
  private dreamBelow!: Phaser.GameObjects.Rectangle; // 夢回廊の部屋より下を隠す（v0.4.2.7）
  private stairsShown = false;
  private atBed = false;
  private atClock = false;

  constructor() {
    super('field');
  }

  create(): void {
    // 乱数の流れを分ける（v0.8.0.1：設計レビュー113）。ここで1回だけ Math.random を引く
    this.rngSeed = Math.floor(Math.random() * 4294967296);
    this.fxRand = streamFor(this.rngSeed, FX_STREAM);
    this.groupSpawnN.clear();
    if (!this.textures.exists('tiles')) registerArt(this);
    registerBossArt(this);
    registerMaterialIcons(this);
    registerCompanionArt(this);
    registerDreamArt(this, [...DREAM_KINDS, ...DREAM_KINDS.map((k) => `${k}_f1`), 'plug0']); // 幻の絵（紫の濃淡）も作る。2コマ目も（v0.4.1）
    registerChapter2Art(this); // 第2章 鼓室の絵（v0.4.0）
    registerDeepAtticArt(this); // 奥の上鼓室・真珠竜の絵（v0.4.4）
    registerNasopharynxArt(this); // 上咽頭・番人アデノイドの絵（v0.5.1）
    registerNoseArt(this); // 鼻腔の敵の絵（v0.6.0）
    registerPolypArt(this); // 鼻茸の房の絵（v0.6.1）
    registerSinusArt(this); // 副鼻腔の敵の絵（v0.6.2）
    registerThroatArt(this); // 中咽頭の敵の絵（v0.7.0）
    registerNeckArt(this); // 頭頸部の敵の絵（v0.8.0）
    registerInnerArt(this); // 内耳の敵の絵（v0.9.1）
    registerMastoidArt(this); // 乳突の迷宮の敵の絵（v0.10.0）
    registerHillArt(this); // 耳珠の丘の絵（v0.4.5）
    this.mapData = buildMap();
    store.dreamFloor = 0; // 夢の中で終わっていても、読み込んだら起きている

    // --- マップ ---
    const map = this.make.tilemap({ data: this.mapData.tiles, tileWidth: TILE, tileHeight: TILE });
    const tileset = map.addTilesetImage('tiles', 'tiles', TILE, TILE, 0, 0)!;
    this.layer = map.createLayer(0, tileset, 0, 0) as Phaser.Tilemaps.TilemapLayer;
    this.layer.setCollisionByExclusion([...WALKABLE]);
    this.layer.setDepth(-10);
    // 背景（設計レビュー15）：マップ全体を1枚の絵として描く。当たり判定は上のタイル層のまま
    // v0.9.2：1枚だと WebGL の最大の大きさ（16384 px）を超えるので、縦 WORLD_CHUNK px ごとに分けて貼る（描く中身は同じ）
    if (!this.textures.exists('world0')) {
      const wp = new WorldPainter(this.mapData);
      wp.paintTerrain();
      wp.paintEardrum(canalCenter(2));
      wp.paintVillage(VILLAGE_ROW);
      wp.toCanvases(WORLD_CHUNK).forEach((c, i) => this.textures.addCanvas(`world${i}`, c.canvas));
    }
    for (let i = 0; i * WORLD_CHUNK < MAP_H * TILE; i++) this.add.image(0, i * WORLD_CHUNK, `world${i}`).setOrigin(0, 0).setDepth(-5);
    // 外耳孔の門の梁（主人公より手前に描き、くぐって通る）
    this.add.image(5 * TILE, VILLAGE_ROW * TILE - 9, 'arch').setOrigin(0, 0).setDepth(8000);
    this.physics.world.setBounds(0, 0, MAP_W * TILE, MAP_H * TILE);

    // --- 主人公 ---
    const e = ear();
    const start = this.mapData.playerStart;
    let px = e.position.x >= 0 ? e.position.x : start.tx * TILE + 8;
    let py = e.position.y >= 0 ? e.position.y : start.ty * TILE + 8;
    // 夢回廊の中の位置が残っていたら、当直室のベッドのそばで目を覚ます（v0.3.1）
    // v0.11.0：もとは「行190より下」だけを見ていたので、鼓室から後ろのどこで保存しても集落へ戻されていた（設計レビュー136 §6）
    if (py >= DREAM_REGION_Y0 * TILE && py < (DREAM_REGION_Y1 + 1) * TILE) {
      px = BED_WAKE.tx * TILE + 8;
      py = BED_WAKE.ty * TILE + 8;
    }
    this.player = this.physics.add.sprite(px, py, heroTextureKey('down0', e.equipment.weapon, curClass().id));
    // 16×16 の絵（2頭身）。座標の基準点は絵の中心
    const pb = this.player.body as Body;
    // 当たり判定（10×7）：基準点の1px下から（v0.1.1〜v0.1.2 と同じ位置）
    pb.setSize(10, 7).setOffset(3, 9);
    this.player.setCollideWorldBounds(true);
    // 歩きアニメ（正面・背中・横 × 武器ごと）。左向きは横向きを反転して使う
    for (const classId of HERO_CLASS_IDS) for (const weaponId of Object.keys(WEAPONS)) {
      for (const group of ['down', 'up', 'side'] as const) {
        const key = `walk_${group}_${weaponId}_${classId}`;
        if (this.anims.exists(key)) continue;
        this.anims.create({
          key,
          frames: [
            { key: heroTextureKey(`${group}0` as HeroFrame, weaponId, classId) },
            { key: heroTextureKey(`${group}1` as HeroFrame, weaponId, classId) },
          ],
          frameRate: 7,
          repeat: -1,
        });
      }
    }
    this.physics.add.collider(this.player, this.layer);

    // --- 診療所の机（セーブ）と教授 ---
    const d = this.mapData.saveDesk;
    this.desk = this.physics.add.staticImage(d.tx * TILE + 8, d.ty * TILE + 8, 'desk');
    const pr = this.mapData.professor;
    this.professor = this.physics.add.staticImage(pr.tx * TILE + 8, pr.ty * TILE + 8, 'professor');
    (this.professor.body as Phaser.Physics.Arcade.StaticBody).setSize(10, 8).setOffset(3, 8);
    this.physics.add.collider(this.player, this.professor);

    // --- 交換できる NPC（設計レビュー31・34）。外耳道の NPC は通り抜けられる ---
    {
      // 耳垢の洞窟の入口と出口（設計レビュー46 V2）：暗い穴と、外へ続く明るい穴
      const m = this.mapData.caveMouth;
      this.add.image(m.tx * TILE + 8, m.ty * TILE + 8, 'cave_hole').setDepth(1);
      const x = this.mapData.caveExit;
      this.add.image(x.tx * TILE + 8, x.ty * TILE + 8, 'cave_exit').setDepth(1);
    }
    this.setupTympanum();
    {
      // 当直明けの夢回廊（v0.3.1）：集落の当直室のベッド、夢の中の目覚まし時計と階段（階段は幻を全部倒すと出る）
      this.add.image(BED_TILE.tx * TILE + 8, BED_TILE.ty * TILE + 8, 'dream_bed').setDepth(BED_TILE.ty * TILE);
      this.add.image(DREAM_CLOCK.tx * TILE + 8, DREAM_CLOCK.ty * TILE + 8, 'dream_clock').setDepth(DREAM_CLOCK.ty * TILE);
      this.dreamStairs = this.add.image(DREAM_STAIRS.tx * TILE + 8, DREAM_STAIRS.ty * TILE + 8, 'dream_stairs').setDepth(1).setVisible(false);
      // 夢の中では、部屋より上（洞窟など）を夜空で隠す。奥行きは、洞窟のものより手前・夢回廊のものより奥
      const sky = this.add.graphics().setDepth(DREAM_REGION_Y0 * TILE - 1).setVisible(false);
      sky.fillStyle(0x100c28, 1).fillRect(0, 0, MAP_W * TILE, DREAM_REGION_Y0 * TILE);
      for (let i = 0; i < 90; i++) {
        sky.fillStyle(0xffffff, 0.3 + this.fxRand() * 0.5);
        sky.fillRect(Math.floor(this.fxRand() * MAP_W * TILE), (DREAM_REGION_Y0 - 60) * TILE + Math.floor(this.fxRand() * 60 * TILE), 1, 1);
      }
      this.dreamSky = sky;
      // 部屋より下（第2章の鼓室）も隠す（v0.4.2.7：レポート66 §3。v0.4.0 で地図を下に広げたとき、下側の覆いがなかった）。
      // 鼓室の物より手前に描く（下の行の物は奥行きの数が大きいため、空と同じ低い奥行きでは隠れない）
      this.dreamBelow = this.add.rectangle(0, (DREAM_REGION_Y1 + 1) * TILE, MAP_W * TILE, (MAP_H - DREAM_REGION_Y1 - 1) * TILE, 0x100c28)
        .setOrigin(0, 0).setDepth(8999).setVisible(false);
    }
    {
      // 依頼の掲示板（設計レビュー44 T2）
      const board = this.physics.add.staticImage(BOARD_POS.x, BOARD_POS.y, 'board');
      (board.body as Phaser.Physics.Arcade.StaticBody).setSize(12, 6).setOffset(2, 10);
      this.physics.add.collider(this.player, board);
      board.setDepth(BOARD_POS.y);
    }
    for (const t of TRADERS) {
      if (t.hidden) continue; // 地図に置かない交換（夢のかけら：v0.3.1）
      const x = t.tx * TILE + 8;
      const y = t.ty * TILE + 8;
      if (t.solid) {
        const img = this.physics.add.staticImage(x, y, t.texture);
        (img.body as Phaser.Physics.Arcade.StaticBody).setSize(10, 8).setOffset(3, 8);
        this.physics.add.collider(this.player, img);
        if (t.tint) img.setTint(t.tint);
        img.setDepth(y);
      } else {
        const img = this.add.image(x, y, t.texture).setDepth(y);
        if (t.tint) img.setTint(t.tint);
      }
    }

    // --- 耳垢の塊 ---
    this.cerumens = this.physics.add.staticGroup();
    this.mapData.cerumen.forEach((_c, idx) => {
      if (e.flags[`cerumen_${idx}`]) {
        // 除去済み：時間がたつと元に戻る（判断 M1）
        this.cerumenRegrow.set(idx, CERUMEN_REGROW_SEC);
        return;
      }
      this.makeCerumen(idx);
    });
    this.physics.add.collider(this.player, this.cerumens, () => this.onBumpCerumen());

    // --- 響きの民（集落の住人。歩き回るだけ・主人公とはぶつからない。設計レビュー15 W5） ---
    if (!this.anims.exists('hibiki_bob')) {
      this.anims.create({ key: 'hibiki_bob', frames: [{ key: 'hibiki0' }, { key: 'hibiki1' }], frameRate: 3, repeat: -1 });
    }
    this.npcs = this.physics.add.group();
    for (const [tx, ty] of NPC_SPOTS) {
      const n = this.npcs.create(tx * TILE + 8, ty * TILE + 8, 'hibiki0') as Sprite;
      (n.body as Body).setSize(8, 6).setOffset(4, 8);
      n.play({ key: 'hibiki_bob', startFrame: this.fxRand() < 0.5 ? 0 : 1 });
      n.setData('t', Math.random() * 2);
      n.setData('dir', new Phaser.Math.Vector2(0, 0));
    }
    this.physics.add.collider(this.npcs, this.layer);

    // --- 敵 ---
    this.enemies = this.physics.add.group();
    this.setupBoneWalls(); // 上鼓室の門・奥の骨の壁（敵の群れができてから。敵も通さないため：v0.4.3・v0.4.4）
    this.setupDeepAttic(); // 奥の上鼓室：白いはがれ・ご褒美の箱（v0.4.4）
    this.setupHill(); // 耳珠の丘：小道の目印・軟骨の結晶・見晴らし台の箱（v0.4.5）
    this.setupTube(); // 耳管の出口の扉（v0.5.0）
    this.setupNasopharynx(); // 上咽頭：箱・予告の門・詰所・耳の詰まりの演出（v0.5.1）
    this.setupNose(); // 鼻腔：腫れる鼻甲介・涙の泉・赤い網・扉（v0.6.0）
    this.setupSinus(); // 副鼻腔：崩せる仕切り・紙の板・壁のふくらみ・扉・箱（v0.6.2）
    this.setupThroat(); // 中咽頭：陰窩の穴・扉・箱（v0.7.0）
    this.setupLarynx(); // 下咽頭・喉頭：喉頭蓋の扉・声門の扉・箱（v0.7.2）
    this.setupNeck(); // 頭頸部：外への扉・顔面神経・箱（v0.8.0）
    this.setupInner(); // 内耳：前庭窓の扉・箱（v0.9.1）
    this.setupCochlea(); // 蝸牛：鈴・てっぺんの扉・波の模様（v0.9.2）
    this.setupPostgame(); // クリア後の門（v0.9.3）
    this.setupMastoid(); // クリア後の左耳（v0.10.0）
    if (ear().flags.part4Clear && !ear().flags.omenTold) this.time.delayedCall(2500, () => this.omen()); // すでに第4部をクリアしたセーブ（v0.9.0）
    const blocked = new Set(this.mapData.cerumen.map((c) => `${c.tx},${c.ty}`));
    const isFloor = (t: number) => t === T.SKIN_FLOOR || t === T.BONE_FLOOR;
    this.zoneCands = SPAWN_ZONES.map((z) => zoneCandidates(this.mapData.tiles, z, isFloor, blocked));
    this.mapData.spawns.forEach((sp, gi) => {
      // 真珠竜は一度倒すと戻らない（欠片が散らばった：設計レビュー82 RR3）
      if (ENEMIES[sp.kind].midBoss && ear().flags.pearlScattered) return;
      // 番人アデノイドも一度倒すと戻らない（v0.5.1）
      if (ENEMIES[sp.kind].guard === 'body' && ear().flags.adenoidDefeated) return;
      if (ENEMIES[sp.kind].polyp === 'root' && ear().flags.polypDefeated) return; // 鼻茸の房も（v0.6.1）
      this.groupSpawn.set(gi, sp);
      this.spawnGroup(gi, sp);
    });
    this.physics.add.collider(this.enemies, this.layer);
    this.physics.add.collider(this.enemies, this.cerumens);
    if (this.cartilageWall) this.physics.add.collider(this.enemies, this.cartilageWall); // 読み込んだときの軟骨の壁（v0.11.0）
    this.physics.add.overlap(this.player, this.enemies, (_p, en) => this.onTouchEnemy(en as Sprite));
    // 洞窟の主・夢回廊の幻の主は通り抜けられない（ぶつかるとダメージ）
    this.physics.add.collider(
      this.player,
      this.enemies,
      (_p, en) => this.onTouchEnemy(en as Sprite),
      (_p, en) => {
        const d = ((en as Sprite).getData('st') as EnemyState | undefined)?.def;
        return !!(d?.miniBoss || d?.dreamBoss || d?.midBoss || d?.guard || d?.polyp || d?.fungus === 'core' || d?.fishbone || d?.abscess || d?.nodule || d?.sialolith || d?.cyst || d?.adult || d?.otolith || d?.hydrops || d?.mastoiditis); // 真菌の塊（v0.6.3）・刺さった骨（v0.7.0）・膿の袋（v0.7.1）・真珠竜（v0.4.4）・番人アデノイドと張り出し（v0.5.1）も通り抜けられない
      },
    );

    // --- 腫れ・ドロップ ---
    this.swells = this.physics.add.group({ allowGravity: false });
    this.physics.add.overlap(this.player, this.swells, () => {
      this.slowUntil = Math.max(this.slowUntil, this.time.now + 250);
      this.slowMul = SWELL_SLOW;
    });
    // 膿の水たまり（ボス戦）。踏むと2秒間遅くなる
    this.puddles = this.physics.add.group({ allowGravity: false });
    this.physics.add.overlap(this.player, this.puddles, () => {
      this.slowUntil = Math.max(this.slowUntil, this.time.now + BULGE.slowSec * 1000);
      this.slowMul = BULGE.slowMul;
    });

    // --- 中ボス「膨隆の主」 ---
    this.spawnBoss();
    this.drops = this.physics.add.group({ allowGravity: false });
    this.physics.add.overlap(this.player, this.drops, (_p, it) => this.pickUp(it as Phaser.GameObjects.Image));

    // --- 上皮の小片（外向きに流れる床の演出） ---
    for (let i = 0; i < 26; i++) {
      const f = this.add.image(0, 0, 'fx_flake').setAlpha(0.55).setDepth(1);
      this.resetFlake(f, true);
      this.flakes.push(f);
    }

    // --- 響きの粒（音は奥へ。上皮の小片は外へ流れるので、その対比。設計レビュー15 W6） ---
    for (let i = 0; i < NOTE_COUNT; i++) {
      const n = this.add.image(0, 0, 'fx_note').setDepth(19001).setAlpha(0);
      n.setData('life', 0);
      this.notes.push(n);
    }

    // --- 暗さ（暗幕に明かりの穴をあける） ---
    this.darkTex = (this.textures.exists('darkness')
      ? this.textures.get('darkness')
      : this.textures.createCanvas('darkness', DARK_SIZE, DARK_SIZE)) as Phaser.Textures.CanvasTexture;
    this.darkness = this.add.image(0, 0, 'darkness').setDepth(19000);
    this.updateLight();

    // --- カメラ ---
    const cam = this.cameras.main;
    cam.setBounds(0, 0, MAP_W * TILE, MAP_H * TILE);
    cam.startFollow(this.player, true, 0.2, 0.2);
    cam.setRoundPixels(true);
    this.applyZoom();
    // 画面（エリア）の外を覆う幕（v0.4.3.1：設計レビュー79 QQ1）。暗さ・響きの粒より上
    this.areaCovers = [0, 1].map(() => this.add.rectangle(0, 0, 1, 1, AREA_COVER_COLOR).setOrigin(0, 0).setDepth(AREA_COVER_DEPTH));
    this.lastAreaCheckY = this.player.y;
    this.applyArea(areaAtRow(Math.floor(this.player.y / TILE)), false);
    this.scale.on('resize', () => {
      this.applyZoom();
      const a = areaAtRow(Math.floor(this.player.y / TILE));
      if (this.areaId && !this.areaFading) this.applyArea(a, false);
    });

    // --- 入力 ---
    const kb = this.input.keyboard!;
    this.keys = kb.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,J,K,L,I,ONE,TWO,THREE') as Record<string, Phaser.Input.Keyboard.Key>;
    this.keys.J.on('down', () => (this.attackHeld = true));
    this.keys.J.on('up', () => (this.attackHeld = false));
    this.keys.K.on('down', () => this.useSpecial());
    this.keys.L.on('down', () => this.swapWeapon());
    this.keys.I.on('down', () => this.useItem());
    // 魔法の枠1〜3（PC）
    this.keys.ONE.on('down', () => this.cast(0));
    this.keys.TWO.on('down', () => this.cast(1));
    this.keys.THREE.on('down', () => this.cast(2));
    this.markG = this.add.graphics().setDepth(19997);

    this.unsubs.push(
      bus.on('input', (v) => this.stick.set(v.stickX, v.stickY)),
      bus.on('action', (a) => {
        if (a === 'attack-down') this.attackHeld = true;
        else if (a === 'attack-up') this.attackHeld = false;
        else if (a === 'special') this.useSpecial();
        else if (a === 'swap') this.swapWeapon();
        else if (a === 'item') this.useItem();
        else if (a === 'incise') this.incise();
      }),
      bus.on('useItem', (u) => this.useItem(u.id)),
      bus.on('cast', (c) => this.cast(c.slot)),
      bus.on('classSkill', () => this.useClassSkill()),
      bus.on('petToggle', (p) => this.togglePet(p.kind as CompanionKind)),
      bus.on('questExp', (q) => this.gainPlayerExp(q.amount)),
      bus.on('rebirth', () => this.rebirthFx()),
      bus.on('classChange', (c) => this.classChangeFx(c.pop)),
      bus.on('respawn', () => this.respawn()),
      bus.on('dream', (d) => (d.action === 'enter' ? this.enterDream(d.floor ?? 1) : this.wakeUp(false))),
      bus.on('menuOpen', () => this.scene.pause()),
      bus.on('menuClose', () => this.scene.resume()),
      bus.on('replayEnding', () => this.replayEnding()), // v0.9.3
    );
    this.events.once('shutdown', () => this.unsubs.forEach((u) => u()));

    // iPhone でアプリを切り替えた時などに自動保存
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && !reloadGuard.on) void this.save(false); // 読み込み直す直前は保存しない（v0.11.0）
    });

    this.updateRegion(true);
    bus.emit('hud');

    // 初回の導入
    // v0.2.2：能力値を7種類にしたため、以前の振り分けをポイントに戻したことを知らせる
    if (e.flags.bulgePetNotice) {
      e.flags.bulgePetNotice = false;
      this.time.delayedCall(600, () =>
        bus.emit('toast', { text: `仲間の仕組みができました。${COMPANIONS.bulge.name}が仲間になっています（メニューの「仲間」）`, kind: 'good' }),
      );
    }
    if (e.flags.statsReset) {
      e.flags.statsReset = false;
      this.time.delayedCall(300, () =>
        bus.emit('dialog', {
          speaker: 'お知らせ',
          lines: [
            '能力値が7種類（体力・攻撃力・攻撃速度・処置力・防御・抵抗力・幸運）になりました。',
            'これまでの振り分けはポイントに戻しています。メニューの「ステータス」から振り直してください。',
          ],
        }),
      );
    }
    if (!e.flags.intro) {
      this.time.delayedCall(400, () => this.introDialog());
    }
  }

  // ---------------- 毎フレーム ----------------

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    if (!store.data || this.dead) return;
    const e = ear();
    e.playTimeSec += dt;

    this.attackCd = Math.max(0, this.attackCd - dt);
    this.specialCd = Math.max(0, this.specialCd - dt);
    this.invuln = Math.max(0, this.invuln - dt);
    this.updateMagic(dt);

    this.movePlayer(dt);
    this.updateRegion(false);
    this.updateArea();
    // 膨隆の主を倒したあと、鼓膜の目の前まで来たら（試遊版 v0.2.0 の終点）
    if (ear().flags.bulgeDefeated && this.player.y < 4 * TILE && !this.gateShown) {
      this.gateShown = true;
      this.reachGate();
    } else if (this.player.y > 7 * TILE) {
      this.gateShown = false;
    }
    tickBuffs(ear().buffs, dt);
    this.updateSkillTicks(dt);
    this.updateClassSkill(dt);
    this.updateCerumenRegrow(dt);
    this.handleAttack();
    this.updateEnemies(dt);
    this.updateBoss(dt);
    this.updateNpcs(dt);
    this.updateFlakes(dt);
    this.updateNotes(dt);
    this.updateLight();
    this.checkProximity();
    this.updateTube(dt); // 耳管（v0.5.0）
    this.updateNose(dt); // 鼻腔：鼻甲介の腫れ（v0.6.0）
    this.updateSinus(dt); // 副鼻腔：胞子の雲（v0.6.2）
    this.updateMaxilla(dt); // 上顎洞：液の満ち引き・真菌の塊（v0.6.3）
    this.updateThroat(dt); // 中咽頭：陰窩の穴・刺さった骨（v0.7.0）
    this.updateAbscess(dt); // 扁桃の裏：膿の袋（v0.7.1）
    this.updateLarynx(dt); // 下咽頭・喉頭：飲みこみの波・声門の扉（v0.7.2）
    this.updateFolds(dt); // 声帯の間：向かい合う二つのこぶ（v0.7.3）
    this.checkNeck(); // 頭頸部：扉の行き来・箱・医学メモ（v0.8.0）
    this.updateDuct(dt); // ワルトン管：食事の合図・唾石（v0.8.1）
    this.updateLat(dt); // 側頸：側頸嚢胞・かぜの粒（v0.8.2）
    this.updateThyroid(); // 甲状腺：副甲状腺を探す（v0.8.2）
    this.updateAdults(dt); // 真珠竜の成竜（v0.9.0）
    this.checkInner(); // 内耳：扉の行き来・箱（v0.9.1）
    this.updatePostCanal(dt); // 後半規管：迷い込んだ耳石・めまいの演出（v0.9.1）
    this.checkCochlea(); // 蝸牛：扉の行き来・鈴（v0.9.2）
    this.updateApex(dt); // 頂の部屋：内リンパ水腫（v0.9.2）
    this.checkPostgame(); // クリア後の門（v0.9.3）
    this.checkMastoid(); // クリア後の左耳（v0.10.0）
    this.updateMastoidDeep(dt); // 乳突の奥のボス（v0.10.1）
    this.handleRespawns();

    this.updatePets(dt);
    // 奥行き（下にあるものを手前に）
    this.player.setDepth(this.player.y);
    // 攻撃を受けたときの点滅はしない（v0.2.13 設計レビュー51 Z1。無敵時間は見た目なしで残す）

    this.hudT += dt;
    if (this.hudT > 0.1) {
      this.hudT = 0;
      bus.emit('cooldown', { special: this.specialCd, specialMax: this.weapon().special.cooldown });
      this.emitMagicUi();
      this.emitBossUi();
    }
    // 時間で切れる効果があるときは、残り時間の表示を1秒ごとに更新する
    const bf = ear().buffs;
    if (bf.exp > 0 || bf.speed > 0 || this.buffShown) {
      this.buffT += dt;
      if (this.buffT >= 1) {
        this.buffT = 0;
        this.buffShown = bf.exp > 0 || bf.speed > 0;
        bus.emit('hud');
      }
    }
    this.autosaveT += dt;
    if (this.autosaveT > 30) {
      this.autosaveT = 0;
      void this.save(false);
    }
  }

  private movePlayer(_dt: number): void {
    const k = this.keys;
    let vx = this.stick.x;
    let vy = this.stick.y;
    if (k.A.isDown || k.LEFT.isDown) vx = -1;
    if (k.D.isDown || k.RIGHT.isDown) vx = 1;
    if (k.W.isDown || k.UP.isDown) vy = -1;
    if (k.S.isDown || k.DOWN.isDown) vy = 1;
    const len = Math.hypot(vx, vy);
    this.inputLen = len; // 立ち止まっているか（耳管の扉のあくび：v0.5.0。床の流れで動いていても、操作していなければ立ち止まり）
    if (len > 1) {
      vx /= len;
      vy /= len;
    }
    const moving = len > 0.05;
    let speed = derived().speed;
    if (this.time.now < this.slowUntil) speed *= this.slowMul;

    const body = this.player.body as Body;
    // 被ダメージ時も押し戻さない（設計レビュー17 R1）。操作はそのまま効く
    // ボス戦の間は広間の床の流れを止める（膨らみの下で切開できる距離にとどまれるように。設計レビュー21 E2）
    const fighting = this.bossActive && !!this.boss?.active && this.inArena();
    // 画面（エリア）の境のそばでは流れを止める（立ち止まっても前の画面へ押し戻されないように。v0.4.3.2：レポート80 §4 案A）
    const atEdge = nearAreaEdge(this.player.y, TILE, AREA_EDGE_CALM_PX);
    const here = regionAtRow(Math.floor(this.player.y / TILE));
    const flow = here.canal && !fighting && !atEdge ? (here.flow ?? CONVEYOR_SPEED) : 0; // 鼻腔は弱め（v0.6.0）
    body.setVelocity(vx * speed + this.pushVX, vy * speed + flow + this.pushVY); // 押す速さ：飲みこみの波（v0.7.2）
    this.updatePopTrail(this.game.loop.delta / 1000, moving); // 開業医の紙吹雪（v0.3.0）

    if (moving) {
      this.facing.set(vx, vy).normalize();
      this.dir = facingFrom(vx, vy, this.dir);
    }
    this.applyDirSprite(moving);

    // 走りの煙（見た目のみ。速度・当たり判定には影響しない）
    this.dustT -= _dt;
    if (moving && Math.min(1, len) >= DUST_MIN_INPUT && this.dustT <= 0) {
      this.dustT = DUST_INTERVAL;
      this.spawnDust();
    }
  }

  /** 足元の進行方向と反対側に小さな煙を出す */
  private spawnDust(): void {
    const outdoor = !regionAtRow(Math.floor(this.player.y / TILE)).canal;
    const x = this.player.x - this.facing.x * 6 + (this.fxRand() - 0.5) * 3;
    const y = this.player.y + 6 - this.facing.y * 4;
    const d = this.add.image(x, y, 'fx_dust').setDepth(this.player.depth - 1).setScale(0.6).setAlpha(outdoor ? 0.95 : 0.8);
    this.tweens.add({
      targets: d,
      x: x - this.facing.x * 5,
      y: y - this.facing.y * 5 - 2,
      scale: 1.3,
      alpha: 0,
      duration: 350,
      ease: 'Quad.easeOut',
      onComplete: () => d.destroy(),
    });
  }

  /** 向き（this.dir）に合わせて主人公の絵を切り替える。止まっているときは1コマ目 */
  private applyDirSprite(moving: boolean): void {
    const group = this.dir === 'left' || this.dir === 'right' ? 'side' : this.dir;
    this.player.setFlipX(this.dir === 'left');
    const weaponId = ear().equipment.weapon; // 持っている武器の絵も切り替える
    const classId = curClass().id; // クラスごとの色（v0.3.0）
    const anim = `walk_${group}_${weaponId}_${classId}`;
    if (moving) {
      if (this.player.anims.currentAnim?.key !== anim || !this.player.anims.isPlaying) this.player.play(anim);
    } else {
      if (this.player.anims.isPlaying) this.player.stop();
      const idle = heroTextureKey(`${group}0` as HeroFrame, weaponId, classId);
      if (this.player.texture.key !== idle) this.player.setTexture(idle);
    }
  }

  private weapon() {
    return WEAPONS[ear().equipment.weapon] ?? WEAPONS.w_pick;
  }

  // ---------------- 攻撃 ----------------

  private aliveEnemies(): Sprite[] {
    return (this.enemies.getChildren() as Sprite[]).filter((s) => s.active);
  }

  /** いまの画面（エリア）にいる、生きている敵（攻撃・仲間との接触はこの中だけ。v0.4.3.1） */
  private hereEnemies(): Sprite[] {
    return this.aliveEnemies().filter((s) => (s.getData('st') as EnemyState).areaId === this.areaId);
  }

  /** 自動攻撃・三連突きで狙う候補：射程内に雑魚がいれば雑魚を先に（判断 E5） */
  private attackTargets(range: number): Sprite[] {
    const boss = this.boss?.active && this.bossActive ? this.boss : null;
    return attackCandidates(this.hereEnemies(), boss, this.player.x, this.player.y, range);
  }

  /** 攻撃の対象：生きている敵＋戦い中のボス */
  private targets(): Sprite[] {
    const list = this.hereEnemies();
    if (this.boss?.active && this.bossActive) list.push(this.boss);
    return list;
  }

  /** 敵の「はみ出し分」：大きい敵ほど、縁まで攻撃が届く（設計レビュー21 B3。16ドットの敵は0） */
  // 同じ攻撃の中で先に消えた敵（真珠竜が倒れると子も消える：v0.4.4）は、状態がないので0にする
  private enemyExtra = (s: Sprite): number => overhang((s.getData('st') as EnemyState | undefined)?.def.size);

  private handleAttack(): void {
    if (this.attackCd > 0) return;
    const mode = ear().settings.controlMode;
    if (mode === 'C' && !this.attackHeld) return;
    const w = this.weapon();
    const px = this.player.x;
    const py = this.player.y;
    let target: { x: number; y: number; kind: 'enemy' | 'cerumen'; obj: Sprite } | null = null;

    const en = nearestInRange(px, py, w.range, this.attackTargets(w.range), this.enemyExtra);
    if (en) target = { x: en.x, y: en.y, kind: 'enemy', obj: en };
    if (!target && w.type === 'suction') {
      const c = nearestInRange(px, py, w.range, this.cerumens.getChildren() as Sprite[]);
      if (c) target = { x: c.x, y: c.y, kind: 'cerumen', obj: c };
    }

    if (!target) {
      if (mode === 'C') {
        // 空振り（向いている方向）
        this.attackCd = attackInterval(w.cooldown, derived().aspdMul * partySpeedMul(this.partyT));
        this.showFx(px + this.facing.x * 14, py + this.facing.y * 14, w.type);
      }
      return;
    }
    this.attackCd = attackInterval(w.cooldown, derived().aspdMul * partySpeedMul(this.partyT)); // パーティータイム（v0.3.4）
    this.facing.set(target.x - px, target.y - py).normalize();
    // 攻撃した敵の方を向く
    this.dir = facingFrom(this.facing.x, this.facing.y, this.dir, 0);
    this.applyDirSprite(this.player.anims.isPlaying);
    this.showFx(target.x, target.y, w.type);
    if (target.kind === 'enemy') this.hitEnemy(target.obj, 1);
    else this.hitCerumen(target.obj, CERUMEN.suctionDamage);
  }

  private showFx(x: number, y: number, type: string): void {
    const key = type === 'suction' ? 'fx_suction' : 'fx_slash';
    const fx = this.add.image(x, y, key).setDepth(19999);
    fx.setRotation(Math.atan2(this.facing.y, this.facing.x) + Math.PI / 2);
    this.tweens.add({
      targets: fx,
      alpha: 0,
      scale: type === 'suction' ? 0.4 : 1.3,
      angle: type === 'suction' ? fx.angle - 180 : fx.angle,
      duration: 220,
      onComplete: () => fx.destroy(),
    });
  }

  private hitEnemy(s: Sprite, multScale: number): void {
    if (!s.active) return;
    const st = s.getData('st') as EnemyState;
    const w = this.weapon();
    const dv = derived();
    // 命中判定（吸引の杖は必中）
    if (!rollHit(hitChance(ear().stats.luk, st.def.evade, w.sureHit), Math.random)) {
      this.popNumber(s.x, s.y - 8 - this.lift(s), 'MISS', '#b8b0c0');
      return;
    }
    const isBoss = !!st.def.boss;
    const vuln = isBoss && this.vulnT > 0;
    const r = calcDamage({
      atk: dv.atk,
      // 「鼓膜切開刀のさや」を装備していると膨隆の主へのダメージが増える
      weaponMult:
        w.mult * multScale * (vuln ? BULGE.vulnMult : 1) * (isBoss ? 1 + curGearBonus().bossDmg : 1) *
        (st.incisedT > 0 ? INCISED_MULT : 1),
      typeMult: st.def.weak[w.type] ?? 1,
      critRate: dv.crit,
      // 膨隆の主の防御は膨隆ゲージで変わる（切開後に弱っている間は0）
      targetDef: isBoss ? bulgeDefense(this.gauge, vuln) : st.def.def,
      rng: Math.random,
    });
    // ノックバック（吸引は手前に引く）。ボスは動かない
    this.applyHit(s, r.amount, r.crit, '#ffffff', w.type === 'suction' ? -70 : 110, w.type === 'suction');
    // ホテリのスキル「攻撃が当たると、その10%の追加ダメージ」（v0.3.3）。小さな炎の演出
    const heat = petSkills().heatHitPct;
    if (heat > 0 && s.active) this.heatHit(s, Math.max(1, Math.round(r.amount * heat)));
  }

  /**
   * ダメージを与えたあとの共通の処理（数字・ノックバック・光る・倒れる）。
   * 通常の攻撃・特殊技・魔法で共通（v0.2.5 で hitEnemy から切り出した。動きは同じ）
   */
  private applyHit(s: Sprite, amount: number, crit: boolean, color: string, push: number, suction = false): void {
    const st = s.getData('st') as EnemyState;
    const isBoss = !!st.def.boss;
    const big = isBigDef(st.def);
    if ((st.def.midBoss || st.def.adult === 'shell') && st.plates) {
      // 真珠竜の殻の板（成竜「殻の固い竜」も同じ：v0.9.0）：残っているうちはダメージ3割（v0.4.4：設計レビュー82 RR2）
      const before = amount;
      amount = plateDamage(amount, st.plates);
      if (amount < before && !ear().flags.dragonPlateHint) {
        ear().flags.dragonPlateHint = true;
        bus.emit('toast', { text: '殻の板が硬くて効きにくい。鋭匙・ドリルで板を割ろう！', kind: 'warn' });
      }
    }
    if (st.def.miniBoss) {
      // 洞窟の主の硬い殻：体力が半分を切るまで、吸引の杖以外のダメージは3割（v0.2.11。v0.2.11.1 で半分から変更）
      const before = amount;
      amount = shellDamage(amount, st.hp, st.def.hp, suction);
      if (amount < before && !ear().flags.plugShellHint) {
        ear().flags.plugShellHint = true;
        bus.emit('toast', { text: '殻が硬くて効きにくい。吸引の杖なら削れる！', kind: 'warn' });
      }
    }
    if (st.def.guard === 'body') {
      // 番人アデノイド：ふさがりが強い間は硬い（v0.5.1：設計レビュー87 TT5）
      const before = amount;
      amount = adenoidBodyDamage(amount, this.adeno.block);
      if (amount < before && !ear().flags.adenoidHardHint) {
        ear().flags.adenoidHardHint = true;
        bus.emit('toast', { text: 'ふさがりが強くて本体が硬い。左右の張り出しを攻撃して、ふさがりを減らそう！', kind: 'warn' });
      }
    }
    // 内リンパ水腫：満ちている間は、ふくらんだ袋が硬い（v0.9.2）
    if (st.def.hydrops) {
      const before = amount;
      amount = hydropsDamage(amount, this.hydFx.phase);
      if (amount < before && !ear().flags.hydHardHint) {
        ear().flags.hydHardHint = true;
        bus.emit('toast', { text: 'ふくらんだ袋は硬い。水が引いて、しぼんだときが攻めどき！', kind: 'warn' });
      }
    }
    if (st.def.guard === 'lobe') this.adeno.block = blockAfterLobeHit(this.adeno.block, amount);
    // 鼻茸の房：房が残っている間は根元に効かない（v0.6.1）
    if (st.def.polyp === 'root') {
      const n = this.grapesAlive();
      amount = rootDamage(amount, n);
      if (amount === 0 && !ear().flags.polypRootHint) {
        ear().flags.polypRootHint = true;
        bus.emit('toast', { text: '房が残っていると、根元には効かない！ 先に房を取り除こう（房は吸引に弱い）', kind: 'warn' });
      }
    }
    // 真菌の塊：かけらが残っている間は殻にこもって効かない（v0.6.3）
    if (st.def.fungus === 'core') {
      amount = coreDamage(amount, this.shardsAlive());
      if (amount === 0 && !ear().flags.fungusShellHint) {
        ear().flags.fungusShellHint = true;
        bus.emit('toast', { text: '殻にこもって効かない！ 先に、液の中を動くかけらを倒そう（本体はその間に戻っていく）', kind: 'warn' });
      }
    }
    st.hp -= amount;
    if (st.def.fungus === 'core' && shouldSplit(st.hp, st.def.hp, this.fungusFx.split)) this.splitFungus(s);
    // ボスは数字を当たった場所（主人公に近い縁）に出す
    const nx = isBoss ? (s.x + this.player.x) / 2 : s.x;
    const ny = isBoss ? Math.max(s.y + 10, this.player.y - 18) : big ? s.y - 18 : s.y - 8 - this.lift(s);
    this.popNumber(nx, ny, crit ? `${fmtNum(amount)}!` : fmtNum(amount), crit ? '#ffe066' : color);
    if (!big && push !== 0) {
      const dir = new Phaser.Math.Vector2(s.x - this.player.x, s.y - this.player.y).normalize();
      (s.body as Body).setVelocity(dir.x * push, dir.y * push);
      st.stun = 0.18;
    }
    s.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.time.delayedCall(70, () => {
      if (s.active) {
        s.clearTint();
        if (st.enraged) s.setTint(0xff9090);
        if (isBoss && this.vulnT > 0) s.setTint(0xffd8c8);
      }
    });
    if (st.hp <= 0) {
      if (isBoss) this.defeatBoss();
      else this.killEnemy(s);
    }
  }

  private hitCerumen(s: Sprite, dmg: number): void {
    if (!s.active) return;
    const st = s.getData('st') as CerumenState;
    st.hp -= dmg;
    this.tweens.add({ targets: s, scaleX: 0.85, scaleY: 0.85, yoyo: true, duration: 60 });
    if (st.hp <= 0) {
      ear().flags[`cerumen_${st.idx}`] = true;
      this.cerumenRegrow.set(st.idx, CERUMEN_REGROW_SEC);
      this.puff(s.x, s.y, 0xd8a24a);
      // 「耳垢のかたまり」（設計レビュー31）
      if (Math.random() < CERUMEN_MAT_CHANCE * this.matMul()) this.gainMaterial('m_cerumen', s.x, s.y);
      s.destroy();
      this.questNotice(onCerumen(ear().questLog));
      if (!ear().flags.firstCerumen) {
        ear().flags.firstCerumen = true;
        bus.emit('toast', { text: '耳垢の塊を吸い取った！', kind: 'good' });
      }
      // 峡部の2列それぞれで1つ以上取り除けば通れる
      const removed = (row: number) =>
        this.mapData.cerumen.some((c, i) => c.ty === row && ear().flags[`cerumen_${i}`]);
      const open = ISTHMUS_CERUMEN_ROWS.every((r) => removed(r));
      if (open && !ear().flags.isthmusOpen) {
        ear().flags.isthmusOpen = true;
        bus.emit('toast', { text: '峡部が通れるようになった！', kind: 'good' });
        // 挑む前の目安（v0.2.12 設計レビュー49 X4）
        bus.emit('dialog', { speaker: '教授（伝声管）', lines: ['この先の膨隆の主は手ごわい。Lv7 くらいまで鍛えて、装備と魔法を整えてから挑みなさい。'] });
      }
    }
  }

  private onBumpCerumen(): void {
    if (this.weapon().type === 'suction') return;
    if (this.time.now - this.bladeHintAt < 6000) return;
    this.bladeHintAt = this.time.now;
    bus.emit('toast', { text: '耳垢は刃では取れない。「持替」で吸引の杖に！', kind: 'warn' });
  }

  private useSpecial(): void {
    if (this.dead || this.specialCd > 0) return;
    const w = this.weapon();
    this.specialCd = w.special.cooldown;
    if (w.type === 'blade') {
      const t = nearestInRange(this.player.x, this.player.y, w.range + 10, this.attackTargets(w.range + 10), this.enemyExtra);
      if (!t) {
        this.showFx(this.player.x + this.facing.x * 14, this.player.y + this.facing.y * 14, 'blade');
        return;
      }
      for (let i = 0; i < 3; i++) {
        this.time.delayedCall(i * 90, () => {
          if (!t.active) return;
          this.showFx(t.x, t.y, 'blade');
          this.hitEnemy(t, 0.8 * this.magMul());
        });
      }
    } else {
      const R = 72;
      const fx = this.add.image(this.player.x, this.player.y, 'fx_suction').setDepth(19999).setScale(5).setAlpha(0.8);
      this.tweens.add({ targets: fx, scale: 0.5, alpha: 0, angle: -360, duration: 380, onComplete: () => fx.destroy() });
      for (const s of this.targets()) {
        const dx = this.player.x - s.x;
        const dy = this.player.y - s.y;
        const d = Math.hypot(dx, dy);
        if (d - this.enemyExtra(s) > R || d < 1) continue;
        const st = s.getData('st') as EnemyState;
        if (!isBigDef(st.def)) {
          // ボス・洞窟の主・幻の主・真珠竜は引き寄せない
          st.stun = 0.5;
          (s.body as Body).setVelocity((dx / d) * 150, (dy / d) * 150);
        }
        this.hitEnemy(s, 0.5 * this.magMul());
      }
      for (const c of [...(this.cerumens.getChildren() as Sprite[])]) {
        if (Math.hypot(this.player.x - c.x, this.player.y - c.y) <= R) this.hitCerumen(c, 4);
      }
    }
  }

  private swapWeapon(): void {
    if (this.dead) return;
    const e = ear();
    const list = e.ownedWeapons;
    const i = list.indexOf(e.equipment.weapon);
    e.equipment.weapon = list[(i + 1) % list.length];
    this.attackCd = 0.2;
    this.specialCd = Math.min(this.specialCd, 1);
    bus.emit('toast', { text: `${this.weapon().name}に持ち替えた` });
    bus.emit('hud');
  }

  // ---------------- 依頼（v0.2.9：設計レビュー44） ----------------

  /** 依頼を達成したときのお知らせ */
  private questNotice(ids: string[]): void {
    for (const id of ids) bus.emit('toast', { text: `依頼「${questDef(id)!.name}」を達成！掲示板で報告`, kind: 'good' });
  }

  /** 素材（m_…）と道具（i_…）の数 */
  private haveThing(id: string): number {
    const e = ear();
    return id.startsWith('m_') ? e.materials[id] ?? 0 : itemCount(id);
  }

  private takeThing(id: string, n: number): void {
    const e = ear();
    if (id.startsWith('m_')) e.materials[id] = Math.max(0, (e.materials[id] ?? 0) - n);
    else addItem(id, -n);
  }

  /** 依頼の報酬の経験値（主人公だけ。レベルアップの処理は敵を倒したときと同じ） */
  private gainPlayerExp(amount: number): void {
    if (amount <= 0) return;
    const gained = addExp(progress(), amount, rebirths());
    if (gained > 0) {
      const e = ear();
      e.hp = derived().maxHp;
      e.sp = derived().maxSp;
      bus.emit('levelUp', { level: e.level });
      this.hintIncision();
    }
    bus.emit('hud');
  }

  // ---------------- 仲間（v0.2.6：設計レビュー39 第2部） ----------------

  /** 連れている仲間に経験値を渡す */
  private companionExp(amount: number): void {
    const e = ear();
    // 着けているアクセサリーも同じだけ経験値を得る（設計レビュー41 R6）
    for (const id of giveAccExp(e.accLv, [e.equipment.acc1, e.equipment.acc2], amount)) {
      bus.emit('toast', { text: `${GEARS[id].name}が Lv${e.accLv[id].level} になった`, kind: 'good' });
    }
    for (const kind of giveCompanionExp(e.companions, e.party, amount, e.petsOut, petStowedRate())) {
      const c = e.companions.find((v) => v.kind === kind)!;
      bus.emit('toast', { text: `${COMPANIONS[kind].name}が Lv${c.level} になった`, kind: 'good' });
    }
  }

  /**
   * 仲間に加える。同じ種類の2匹目からは研究数が増える（v0.3.2 設計レビュー61 GG1）。
   * 倒した場所に小さな光を出す
   */
  private joinCompanion(kind: CompanionKind, x: number, y: number): void {
    const e = ear();
    const r = recruitOrResearch(e.companions, e.party, kind, e.petsOut);
    if (r.kind === 'none') return;
    // 仲間になる光（絵が大きくなっても、今までと同じ約19ドットの大きさで光らせる：v0.4.2.4）
    const gs = 19 / petArtSize(kind);
    const glow = this.add.image(x, y, petTextureKey(kind)).setDepth(19999).setScale(gs * 0.125).setAlpha(0);
    this.tweens.add({ targets: glow, alpha: 1, scale: gs, duration: 450, yoyo: true, hold: 300, onComplete: () => glow.destroy() });
    this.puff(x, y, 0xfff2a0);
    const name = COMPANIONS[kind].name;
    if (r.kind === 'new') {
      const following = e.party.includes(kind);
      bus.emit('toast', {
        text: `${name}が仲間になった！${following ? '一緒に戦ってくれる（左下のアイコンで出す・しまう）' : '（メニューの「仲間」で連れて行けます）'}`,
        kind: 'good',
      });
    } else if (r.kind === 'research') {
      bus.emit('toast', {
        text: `${name}の研究が進んだ！ ${r.research}/${RESEARCH_MAX}${r.capUp ? `（レベルの上限 ${r.cap}）` : ''}`,
        kind: 'good',
      });
      this.giveNoteRewards(kind);
    } else {
      // 研究が終わっている：研究費に変わる
      e.money += RESEARCH_DONE_MONEY;
      bus.emit('toast', { text: `${name}の研究はもう十分だ。研究費 ＋${fmtNum(RESEARCH_DONE_MONEY)}`, kind: 'good' });
    }
    bus.emit('hud');
    void this.save(false);
  }

  /** 研究ノートの区切りのご褒美（v0.3.2 GG5） */
  private giveNoteRewards(kind: CompanionKind): void {
    const e = ear();
    const c = e.companions.find((v) => v.kind === kind);
    if (!c) return;
    for (const rw of takeNoteRewards(c)) {
      const got: string[] = [];
      if (rw.money > 0) {
        e.money += rw.money;
        got.push(`研究費 ${fmtNum(rw.money)}`);
      }
      if (rw.books > 0) {
        const id = `i_book_${COMPANIONS[kind].stat}`;
        const n = gainItem(id, rw.books);
        got.push(n > 0 ? `${ITEMS[id].name}×${n}` : `${ITEMS[id].name}（持ちきれない）`);
      }
      if (rw.title) {
        const t = researchTitle(kind);
        const titles = store.data!.series.titles; // 称号はシリーズ共通（v0.3.0 の「首席」と同じ）
        if (!titles.includes(t)) titles.push(t);
        got.push(`称号「${t}」`);
      }
      this.time.delayedCall(700, () =>
        bus.emit('dialog', {
          speaker: '研究ノート',
          lines: [`${COMPANIONS[kind].name}の研究が ${rw.at} に届いた。`, `ご褒美：${got.join('・')}`],
        }),
      );
    }
  }

  /** 左下のアイコンで出す・しまう（設計レビュー41 R3）。連打は1秒防ぐ */
  private togglePet(kind: CompanionKind): void {
    const now = performance.now();
    if (this.dead || now < this.petToggleAt) return;
    const e = ear();
    // 倒れた仲間は、集落に戻るか目覚めの鈴を使うまで呼び出せない（v0.2.14 BB1）
    if (this.compOf(kind)?.down && !e.petsOut.includes(kind)) {
      bus.emit('toast', { text: `${COMPANIONS[kind].name}は倒れている（集落に戻るか、目覚めの鈴で復活）`, kind: 'warn' });
      return;
    }
    const r = toggleOut(e.party, e.petsOut, kind);
    if (r === null) return;
    this.petToggleAt = now + TOGGLE_COOLDOWN * 1000; // 連打の防止は実時間で（端末が重くても1秒）
    bus.emit('toast', { text: `${COMPANIONS[kind].name}を${r ? '出した' : 'しまった'}` });
    bus.emit('hud');
  }

  /** 仲間の絵を出す。不動の仲間は主人公の足もとに置く */
  private spawnPet(kind: CompanionKind, i: number): Pet {
    const fixed = PET_BEHAVIOR[kind].style === 'fixed';
    const x = this.player.x + (fixed ? 0 : (i - 1) * 12);
    const y = this.player.y + (fixed ? 6 : 12);
    // 敵と同じ絵・同じ大きさ（v0.4.2.4）。当たり判定と足元は 12×12 のときと同じ場所に置く
    const art = petArtSize(kind);
    const L = petLayout(art);
    const sp = this.physics.add.sprite(x, y, petTextureKey(kind));
    sp.setDisplayOrigin(L.dispX, L.dispY);
    this.playEnemyAnim(sp, petTextureKey(kind));
    const body = sp.body as Body;
    body.setSize(8, 6).setOffset(L.offX, L.offY);
    if (fixed) body.setImmovable(true);
    this.physics.add.collider(sp, this.layer); // 壁は通り抜けない
    this.puff(x, y, 0xfff2a0);
    const bar = this.add.graphics().setDepth(19997);
    const ring = this.add.ellipse(x, y + 2, 16, 6).setStrokeStyle(1.5, 0x4ab0ff, 0.9).setFillStyle(0x4ab0ff, 0.25);
    return { kind, s: sp, cd: 0.5, ax: x, ay: y, inv: 0, bar, ring, art };
  }

  private removePet(p: Pet): void {
    this.puff(p.s.x, p.s.y, 0xdddddd);
    p.bar.destroy();
    p.ring.destroy();
    p.s.destroy();
    this.pets.delete(p.kind);
  }

  // ---------------- 仲間の体力（v0.2.13 Z2／v0.2.14 BB1：保存する。集落か目覚めの鈴でだけ復活） ----------------

  private compOf(kind: CompanionKind): Companion | undefined {
    return ear().companions.find((c) => c.kind === kind);
  }

  /** 仲間が攻撃を受ける（dmg は能力値で減らしたあとの値）。体力が0になったら倒れて、自動でしまう */
  private hurtPet(p: Pet, dmg: number): void {
    const c = this.compOf(p.kind);
    if (!c || p.inv > 0 || !p.s.active || c.down) return;
    const fell = hurtCompanion(c, dmg);
    p.inv = PET_HP.invuln;
    // 一瞬赤っぽくなる（主人公の表現とは別）
    p.s.setTint(0xff9090);
    this.time.delayedCall(70, () => p.s.active && p.s.clearTint());
    if (!fell) return;
    const e = ear();
    e.petsOut = e.petsOut.filter((k) => k !== p.kind);
    bus.emit('toast', { text: `${COMPANIONS[p.kind].name}が倒れた（集落に戻るか、目覚めの鈴で復活）`, kind: 'warn' });
    bus.emit('hud');
  }

  /** 集落に戻ったとき：仲間の体力を全部戻し、倒れた仲間も復活させる */
  private healAllPets(): void {
    if (restoreAll(ear().companions)) bus.emit('toast', { text: '集落で仲間が元気になった', kind: 'good' });
  }

  /** 集落に入ったか調べる・アイコンの体力の帯を送る */
  private updatePetLife(dt: number): void {
    const e = ear();
    const inVillage = regionAtRow(Math.floor(this.player.y / TILE)).id === 'village';
    if (inVillage && !this.wasInVillage) this.healAllPets();
    this.wasInVillage = inVillage;
    this.petHudT += dt;
    if (this.petHudT > 0.2) {
      this.petHudT = 0;
      const info: Record<string, { r: number; down: number }> = {};
      for (const kind of e.party) {
        const c = this.compOf(kind);
        if (!c) continue;
        info[kind] = { r: petHpOf(c) / petMaxHpOf(c), down: c.down ? 1 : 0 };
      }
      bus.emit('petHp', info);
    }
  }

  /** 仲間が敵（とボス）に触れているか調べて、触れていればダメージ */
  private petContacts(p: Pet): void {
    if (p.inv > 0) return;
    const pb = (p.s.body as Body);
    const hit = (b: Body) => pb.x < b.x + b.width && pb.x + pb.width > b.x && pb.y < b.y + b.height && pb.y + pb.height > b.y;
    for (const en of this.hereEnemies()) {
      if (hit(en.body as Body)) {
        const st = en.getData('st') as EnemyState;
        const c = this.compOf(p.kind);
        if (c) this.hurtPet(p, petContactDamage(c, st.def.atk * (st.enraged ? 1.3 : 1)));
        return;
      }
    }
    const c = this.compOf(p.kind);
    if (c && this.boss?.active && this.bossActive && hit(this.boss.body as Body)) this.hurtPet(p, petContactDamage(c, BULGE.contactAtk));
  }

  /** 頭の上の体力の帯（減っているときだけ） */
  private drawPetBar(p: Pet): void {
    const c = this.compOf(p.kind);
    p.bar.clear();
    if (!c) return;
    const max = petMaxHpOf(c);
    const hp = petHpOf(c);
    if (hp >= max) return;
    const x = p.s.x - 6;
    const y = p.s.y - (p.art - 3) - 5; // 絵の頭の上（v0.4.2.4）
    p.bar.fillStyle(0x000000, 0.6).fillRect(x - 1, y - 1, 14, 4);
    p.bar.fillStyle(hp / max > 0.3 ? 0x8fe08f : 0xff7070, 1).fillRect(x, y, Math.max(1, Math.round(12 * (hp / max))), 2);
  }

  /** 敵が追いかける相手：見える範囲で一番近い主人公または仲間（v0.2.13 Z2） */
  private chaseTarget(s: Sprite, sight: number): { x: number; y: number } | null {
    const cands: { x: number; y: number }[] = [];
    if (!this.dead) cands.push({ x: this.player.x, y: this.player.y });
    for (const p of this.pets.values()) cands.push({ x: p.s.x, y: p.s.y });
    const i = pickChaseTarget(s.x, s.y, sight, cands);
    return i >= 0 ? cands[i] : null;
  }

  /** 仲間の弾を動かす（狙った敵を追いかけて当たる） */
  private updatePetShots(dt: number): void {
    for (const sh of [...this.petShots]) {
      sh.life -= dt;
      const gone = () => {
        sh.dot.destroy();
        sh.glow.destroy();
        this.petShots.splice(this.petShots.indexOf(sh), 1);
      };
      if (!sh.t.active || !sh.t.scene || sh.life <= 0) {
        gone();
        continue;
      }
      const dx = sh.t.x - sh.dot.x;
      const dy = sh.t.y - 4 - sh.dot.y;
      const d = Math.hypot(dx, dy);
      if (d <= 6 + this.enemyExtra(sh.t)) {
        gone();
        this.petHit(sh.t, sh.pow, sh.mult, 30, sh.crit);
        continue;
      }
      const step = Math.min(d, PET_SHOT_SPEED * dt);
      sh.dot.setPosition(sh.dot.x + (dx / d) * step, sh.dot.y + (dy / d) * step);
      sh.glow.setPosition(sh.dot.x, sh.dot.y);
      // 短い尾
      sh.trailT -= dt;
      if (sh.trailT <= 0) {
        sh.trailT = 0.03;
        const tr = this.add.circle(sh.dot.x, sh.dot.y, 2, sh.color, 0.5).setDepth(19997);
        this.tweens.add({ targets: tr, alpha: 0, scale: 0.3, duration: 180, onComplete: () => tr.destroy() });
      }
    }
  }

  /**
   * 出している仲間を動かす（設計レビュー41 R1）。
   * 行動範囲の中のいちばん近い敵に向かって攻撃する。敵がいなければ主人公のそば（不動は置き場所）に戻る
   */
  private updatePets(dt: number): void {
    const e = ear();
    // 倒れている仲間は出さない（v0.2.14。読み込んだときなど）
    if (e.petsOut.some((k) => this.compOf(k)?.down)) e.petsOut = e.petsOut.filter((k) => !this.compOf(k)?.down);
    const outList = e.party.filter((k) => e.petsOut.includes(k));
    // しまった仲間の絵を消す・出した仲間の絵を出す
    for (const p of [...this.pets.values()]) if (!outList.includes(p.kind)) this.removePet(p);
    this.updatePetLife(dt);
    this.updatePetShots(dt);
    if (this.dead) return;
    outList.forEach((kind, i) => {
      // 前の仲間がこの frame で倒した敵を狙わないよう、仲間ごとに数え直す
      const targets = this.targets();
      const tlist = targets.map((t) => ({ x: t.x, y: t.y, extra: this.enemyExtra(t) }));
      let p = this.pets.get(kind);
      if (!p) {
        p = this.spawnPet(kind, i);
        this.pets.set(kind, p);
      }
      const b = PET_BEHAVIOR[kind];
      const body = p.s.body as Body;
      const fixed = b.style === 'fixed';
      p.cd = Math.max(0, p.cd - dt);
      p.inv = Math.max(0, p.inv - dt);
      this.petContacts(p);
      if (!p.s.active || !this.pets.has(kind)) return; // 倒れてしまった
      // 不動の仲間は、主人公が離れても置いた場所に残る（勝手にしまわない：2026-12-03 ユーザー）
      // 行動範囲の中心：不動は置き場所、それ以外は主人公
      const cx = fixed ? p.ax : this.player.x;
      const cy = fixed ? p.ay : this.player.y;
      const ti = pickPetTarget(cx, cy, b.range, tlist);
      const t = ti >= 0 ? targets[ti] : null;
      if (fixed) {
        body.setVelocity(0, 0);
        if (t && p.cd <= 0) this.petAttack(p, t);
      } else if (t) {
        const dx = t.x - p.s.x;
        const dy = t.y - p.s.y;
        const d = Math.hypot(dx, dy) - tlist[ti].extra;
        if (d > b.reach) {
          // 射撃の仲間はあまり近づかない（射程まで寄る）
          body.setVelocity((dx / Math.hypot(dx, dy)) * b.speed, (dy / Math.hypot(dx, dy)) * b.speed);
        } else {
          body.setVelocity(0, 0);
          if (p.cd <= 0) this.petAttack(p, t);
        }
      } else {
        // 主人公のそば（後ろに横並び）へ戻る
        const hx = this.player.x + (i - 1) * 12;
        const hy = this.player.y + 12;
        const dx = hx - p.s.x;
        const dy = hy - p.s.y;
        const d = Math.hypot(dx, dy);
        if (d > 4) {
          const v = Math.max(b.speed, Math.min(d * 4, 110)); // 遠いときは急いで戻る
          body.setVelocity((dx / d) * v, (dy / d) * v);
        } else {
          body.setVelocity(0, 0);
        }
      }
      // 離れすぎて戻れないとき（壁の向こう・倒れて戻ったときなど）は、主人公のそばに移る
      if (!fixed && Math.hypot(this.player.x - p.s.x, this.player.y - p.s.y) > RETURN_DIST) {
        p.s.setPosition(this.player.x + (i - 1) * 12, this.player.y + 12);
        body.setVelocity(0, 0);
      }
      // ふわふわ上下に揺れる（仲間ごとに少しずらす）
      const bob = Math.sin(this.time.now / 260 + i * 1.7) * 1;
      const L = petLayout(p.art);
      p.s.setDisplayOrigin(L.dispX, L.dispY + bob);
      p.s.setDepth(p.s.y - BEHIND_HERO); // 主人公より奥に描く（v0.4.2.5）
      if (body.velocity.x !== 0) p.s.setFlipX(body.velocity.x < 0); // 歩く向きを向く（敵と同じ。v0.4.2.4）
      p.ring.setPosition(p.s.x, p.s.y + 2).setDepth(p.s.y - BEHIND_HERO - 1); // 足元の青い輪
      this.drawPetBar(p);
    });
  }

  /**
   * 仲間の攻撃。必ず当たる。
   * 攻撃力は能力値から（近距離・まわり全体は力、遠距離は魔力。v0.2.14 BB2）。間隔は攻撃の速さで短くなる
   */
  private petAttack(p: Pet, t: Sprite): void {
    const b = PET_BEHAVIOR[p.kind];
    const c = this.compOf(p.kind);
    const d = c ? petDerivedOf(c) : null;
    p.cd = attackInterval(b.interval, (d?.aspdMul ?? 1) * partySpeedMul(this.partyT)); // パーティータイム（v0.3.4）
    const pow = d?.atk ?? petPower(1);
    const crit = d?.crit ?? 0;
    if (b.aoe) {
      // 不動：圧の波（範囲の全員）
      const g = this.add.graphics().setDepth(19998).setPosition(p.ax, p.ay);
      g.lineStyle(2, 0xf0c0c8, 0.9);
      g.strokeCircle(0, 0, 6);
      this.tweens.add({ targets: g, scale: b.range / 6, alpha: 0, duration: 380, onComplete: () => g.destroy() });
      for (const s of this.targets()) {
        if (Math.hypot(s.x - p.ax, s.y - p.ay) - this.enemyExtra(s) <= b.range) this.petHit(s, pow, b.mult, 0, crit);
      }
      return;
    }
    if (b.shot) {
      // 射撃：仲間ごとの色の光る玉を飛ばす。狙った敵を追いかけて当たる（v0.2.13 Z3）
      const color = PET_SHOT_COLOR[p.kind] ?? 0xf19aae;
      const glow = this.add.circle(p.s.x, p.s.y - 4, 5, color === 0x2a2a34 ? 0xffffff : color, 0.3).setDepth(19998);
      const dot = this.add.circle(p.s.x, p.s.y - 4, 3, color).setDepth(19999);
      if (color === 0x2a2a34) dot.setStrokeStyle(1, 0xffffff);
      this.petShots.push({ dot, glow, t, pow, mult: b.mult, crit, life: 1.5, trailT: 0, color });
      return;
    }
    // 体当たり：小さく跳ねて当たる
    this.tweens.add({ targets: p.s, scaleX: 1.25, scaleY: 0.8, duration: 70, yoyo: true });
    this.petHit(t, pow, b.mult, 50, crit);
  }

  private petHit(s: Sprite, pow: number, mult: number, push: number, critRate = 0): void {
    // 粒が届く前に倒れた敵（消えた敵）には当たらない
    if (!s.active || !s.scene) return;
    const st = s.getData('st') as EnemyState | undefined;
    if (!st || st.hp <= 0) return;
    const isBoss = !!st.def.boss;
    const vuln = isBoss && this.vulnT > 0;
    const r = calcDamage({
      atk: pow,
      weaponMult: mult * (vuln ? BULGE.vulnMult : 1) * (st.incisedT > 0 ? INCISED_MULT : 1),
      typeMult: 1,
      critRate, // 運で会心（v0.2.14 BB2）
      targetDef: isBoss ? bulgeDefense(this.gauge, vuln) : st.def.def,
      rng: Math.random,
    });
    this.applyHit(s, r.amount, r.crit, '#8fe08f', push);
  }

  // ---------------- 魔法（v0.2.5：設計レビュー37） ----------------

  /** 処置ポイントの回復・待ち時間・切開の状態・焼灼の円を進める */
  private updateMagic(dt: number): void {
    const e = ear();
    const dv = derived();
    e.sp = Math.min(dv.maxSp, e.sp + spRegen(dv.mag) * (1 + petSkills().spRegenPct) * dt); // ニゲルのスキル（v0.3.3）
    for (const k of Object.keys(this.spellCd) as SpellId[]) this.spellCd[k] = Math.max(0, this.spellCd[k] - dt);
    // 「切開」の状態の残り時間と印
    this.markG.clear();
    for (const t of this.targets()) {
      const st = t.getData('st') as EnemyState;
      st.regenBlockT = Math.max(0, st.regenBlockT - dt);
      if (st.incisedT <= 0) continue;
      st.incisedT = Math.max(0, st.incisedT - dt);
      // 印：敵の上（ボスは主人公に近い下の縁）に赤い短い線
      const big = (st.def.size ?? 16) > 16;
      const mx = big ? Phaser.Math.Clamp(this.player.x, t.x - 30, t.x + 30) : t.x;
      const my = big ? t.y + 18 : t.y - 11 - this.lift(t);
      this.markG.lineStyle(1.5, 0xff4a5a, 0.9);
      this.markG.lineBetween(mx - 4, my + 1, mx + 4, my - 1);
    }
    this.updateBurns(dt);
    this.updateDrill(dt);
  }

  /** 枠 slot の魔法を使う */
  private cast(slot: number): void {
    if (this.dead) return;
    const e = ear();
    const id = e.magicSlots[slot];
    if (!id) return;
    const def = SPELLS[id];
    const block = castBlock(e.sp, this.spellCd[id], def);
    if (block) {
      if (block !== 'まだ使えない') bus.emit('toast', { text: block, kind: 'warn' });
      return;
    }
    // 蝶形骨洞の壁のふくらみ（視神経・内頸動脈）の近くでは、削る処置を使わない（v0.6.2：MED-SIN-07 の演出）
    if (id !== 'cautery') {
      const z = inNoCarveZone(this.player.x, this.player.y);
      if (z) {
        if (this.time.now >= this.sinusHintAt) {
          this.sinusHintAt = this.time.now + 2500;
          const what = z === 'optic' ? '視神経のふくらみ' : z === 'facial' ? '顔面神経' : z === 'lingual' ? '舌神経' : z === 'rln' ? '反回神経' : '内頸動脈のふくらみ'; // 顔面神経（v0.8.0）・舌神経（v0.8.1）・反回神経（v0.8.2）
        bus.emit('toast', { text: `すぐそばに${what}。ここでは削る処置を使わない`, kind: 'warn' });
        }
        return;
      }
    }
    if (id === 'incision' && !this.castIncision()) return;
    if (id === 'cautery' && !this.castCautery()) return;
    if (id === 'curette' && !this.castCurette()) return;
    if (id === 'drill' && !this.castDrill()) return;
    e.sp -= def.cost;
    this.spellCd[id] = def.cooldown;
    this.emitMagicUi();
  }

  /** 魔法の当たり：必中。魔法の強さ×倍率で、敵の防御は割合で効く（攻撃と同じ計算） */
  private spellHit(s: Sprite, mult: number, push: number, defIgnore = 0): void {
    if (!s.active) return;
    const st = s.getData('st') as EnemyState;
    if (st.hp <= 0) return;
    const e = ear();
    const isBoss = !!st.def.boss;
    const vuln = isBoss && this.vulnT > 0;
    const pow = spellPower(e.level, derived().mag);
    const r = calcDamage({
      atk: pow,
      weaponMult:
        mult * (vuln ? BULGE.vulnMult : 1) * (isBoss ? 1 + curGearBonus().bossDmg : 1) *
        (st.incisedT > 0 ? INCISED_MULT : 1) * (1 + petSkills().magicPct), // ニゲルのスキル（v0.3.3）
      typeMult: 1,
      critRate: derived().crit,
      // 鋭匙は防御の一部を無視する（v0.4.3）
      targetDef: pierceDef(isBoss ? bulgeDefense(this.gauge, vuln) : st.def.def, defIgnore),
      rng: Math.random,
    });
    this.applyHit(s, r.amount, r.crit, '#9ad8ff', push);
  }

  /** 切開線：向いている方向の扇形。近くに敵がいれば、その方を向いてから切る。何も使わなかったら false */
  private castIncision(): boolean {
    const px = this.player.x;
    const py = this.player.y;
    const near = nearestInRange(px, py, INCISION_RADIUS, this.attackTargets(INCISION_RADIUS), this.enemyExtra);
    if (near) {
      this.facing.set(near.x - px, near.y - py).normalize();
      this.dir = facingFrom(this.facing.x, this.facing.y, this.dir, 0);
      this.applyDirSprite(this.player.anims.isPlaying);
    }
    // 見た目：扇形の弧を2本、外へ広がりながら消える
    const ang = Math.atan2(this.facing.y, this.facing.x);
    const g = this.add.graphics().setDepth(19999).setPosition(px, py);
    g.lineStyle(2, 0xe8f4ff, 0.95);
    g.beginPath();
    g.arc(0, 0, INCISION_RADIUS * 0.75, ang - INCISION_HALF_ANGLE, ang + INCISION_HALF_ANGLE);
    g.strokePath();
    g.lineStyle(1, 0x9ad8ff, 0.8);
    g.beginPath();
    g.arc(0, 0, INCISION_RADIUS, ang - INCISION_HALF_ANGLE, ang + INCISION_HALF_ANGLE);
    g.strokePath();
    this.tweens.add({ targets: g, alpha: 0, scale: 1.15, duration: 260, onComplete: () => g.destroy() });
    for (const t of this.targets()) {
      if (!t.active) continue; // 同じ攻撃で先に消えた敵
      if (!inCone(px, py, this.facing.x, this.facing.y, t.x, t.y, INCISION_RADIUS, INCISION_HALF_ANGLE, this.enemyExtra(t))) continue;
      const st = t.getData('st') as EnemyState;
      this.spellHit(t, SPELLS.incision.mult, 80);
      if (t.active) st.incisedT = INCISED_SEC + petSkills().incisedSec; // 膨隆の主のスキル（v0.3.3）
    }
    const cr = this.crystal;
    if (cr && inCone(px, py, this.facing.x, this.facing.y, cr.body.x, cr.body.y, INCISION_RADIUS, INCISION_HALF_ANGLE, 10)) this.cutCrystal('incision');
    return true;
  }

  /** 近くの敵の方を向く（魔法を使う前） */
  private faceNearest(r: number): void {
    const px = this.player.x;
    const py = this.player.y;
    const near = nearestInRange(px, py, r, this.attackTargets(r), this.enemyExtra);
    if (!near) return;
    this.facing.set(near.x - px, near.y - py).normalize();
    this.dir = facingFrom(this.facing.x, this.facing.y, this.dir, 0);
    this.applyDirSprite(this.player.anims.isPlaying);
  }

  /** 鋭匙：向いている方向の近くを1回えぐる。防御の半分を無視。骨の壁が範囲にあれば削る（v0.4.3：設計レビュー77 PP3） */
  private castCurette(): boolean {
    const px = this.player.x;
    const py = this.player.y;
    this.faceNearest(CURETTE_RADIUS + 12);
    // 見た目：小さなさじで、えぐるような太い弧
    const ang = Math.atan2(this.facing.y, this.facing.x);
    const g = this.add.graphics().setDepth(19999).setPosition(px, py);
    g.lineStyle(3, 0xf4ecd8, 0.95);
    g.beginPath();
    g.arc(0, 0, CURETTE_RADIUS * 0.7, ang - CURETTE_HALF_ANGLE, ang + CURETTE_HALF_ANGLE);
    g.strokePath();
    this.tweens.add({ targets: g, alpha: 0, angle: 25, duration: 240, onComplete: () => g.destroy() });
    for (const t of this.targets()) {
      if (!t.active) continue; // 同じ攻撃で先に消えた敵（真珠竜が倒れると子も消える）
      if (!inCone(px, py, this.facing.x, this.facing.y, t.x, t.y, CURETTE_RADIUS, CURETTE_HALF_ANGLE, this.enemyExtra(t))) continue;
      this.chipPlate(t, 'curette'); // 真珠竜の殻の板（v0.4.4）
      this.spellHit(t, SPELLS.curette.mult, 60, CURETTE_DEF_IGNORE);
    }
    for (const w of [...this.boneWalls]) {
      if (inCone(px, py, this.facing.x, this.facing.y, w.body.x, w.body.y, CURETTE_RADIUS + 8, CURETTE_HALF_ANGLE, 10)) this.carveBoneWall(w, 'curette');
    }
    this.paperPlateCheck(px + this.facing.x * CURETTE_RADIUS, py + this.facing.y * CURETTE_RADIUS);
    const cr = this.crystal;
    if (cr && inCone(px, py, this.facing.x, this.facing.y, cr.body.x, cr.body.y, CURETTE_RADIUS + 8, CURETTE_HALF_ANGLE, 10)) this.cutCrystal('curette');
    return true;
  }

  /** ドリル：向いている方向へまっすぐ、1.2秒の間に6回削る（v0.4.3：設計レビュー77 PP3） */
  private castDrill(): boolean {
    if (this.drillRun) return false;
    this.faceNearest(DRILL_LENGTH);
    const g = this.add.graphics().setDepth(19999);
    this.drillRun = { t: DRILL_SEC, tick: 0, n: 0, fx: this.facing.x, fy: this.facing.y, g };
    return true;
  }

  private updateDrill(dt: number): void {
    const d = this.drillRun;
    if (!d) return;
    d.t -= dt;
    d.tick -= dt;
    const px = this.player.x;
    const py = this.player.y;
    // 見た目：回るドリルの線と、骨の粉
    d.g.clear();
    d.g.lineStyle(DRILL_WIDTH * 0.5, 0xd8dce8, 0.35);
    d.g.lineBetween(px, py, px + d.fx * DRILL_LENGTH, py + d.fy * DRILL_LENGTH);
    d.g.lineStyle(2, 0xffffff, 0.8);
    const k = (this.time.now / 40) % 1;
    for (let i = 0; i < 4; i++) {
      const a = ((i + k) / 4) * DRILL_LENGTH;
      const sx = -d.fy * 4 * Math.sin((i + k) * 3);
      const sy = d.fx * 4 * Math.sin((i + k) * 3);
      d.g.lineBetween(px + d.fx * a + sx, py + d.fy * a + sy, px + d.fx * (a + 6) - sx, py + d.fy * (a + 6) - sy);
    }
    if (d.tick <= 0 && d.n < DRILL_TICKS) {
      d.tick = DRILL_SEC / DRILL_TICKS;
      d.n++;
      for (const t of this.targets()) {
        if (!t.active) continue; // 同じ攻撃で先に消えた敵（真珠竜が倒れると子も消える）
        if (!inLine(px, py, d.fx, d.fy, t.x, t.y, DRILL_LENGTH, DRILL_WIDTH, this.enemyExtra(t))) continue;
        this.chipPlate(t, 'drill'); // 真珠竜の殻の板（v0.4.4）
        this.spellHit(t, SPELLS.drill.mult, 20);
      }
      for (const w of [...this.boneWalls]) {
        if (inLine(px, py, d.fx, d.fy, w.body.x, w.body.y, DRILL_LENGTH, DRILL_WIDTH, 12)) this.carveBoneWall(w, 'drill');
      }
      this.paperPlateCheck(px + d.fx * DRILL_LENGTH, py + d.fy * DRILL_LENGTH);
      this.puff(px + d.fx * DRILL_LENGTH * this.fxRand(), py + d.fy * DRILL_LENGTH * this.fxRand(), 0xf0ead8);
    }
    if (d.t <= 0) {
      d.g.destroy();
      this.drillRun = null;
    }
  }

  /** 崩せる骨の壁を置く（崩していなければ）。上鼓室の門（v0.4.3：設計レビュー77 PP1・PP2）と奥の骨の壁（v0.4.4：設計レビュー82 RR1） */
  private setupBoneWalls(): void {
    const e = ear();
    if (!e.flags.atticGateBroken) this.addBoneWall('gate', ATTIC.gate.xs[0], ATTIC.gate.row, GATE_WALL_HP);
    if (!e.flags.atticInnerBroken) this.addBoneWall('inner', ATTIC.inner.xs[0], ATTIC.inner.row, DEEP.innerHp);
  }

  private addBoneWall(id: BoneWall['id'], tx0: number, row: number, hp: number, vertical = false): BoneWall {
    // 縦向き（v0.10.1）は、マス (tx0, row)〜(tx0, row+1) をふさぐ
    const cx = vertical ? tx0 * TILE + 8 : (tx0 + 1) * TILE;
    const cy = vertical ? (row + 1) * TILE : row * TILE + 8;
    const img = this.add.container(cx, cy, vertical
      ? [this.add.image(0, -8, 'bone_wall'), this.add.image(0, 8, 'bone_wall')]
      : [this.add.image(-8, 0, 'bone_wall'), this.add.image(8, 0, 'bone_wall')]).setDepth(cy + 8);
    const cracks = this.add.graphics().setDepth(cy + 9);
    const body = this.add.rectangle(cx, cy, vertical ? TILE : 2 * TILE, vertical ? 2 * TILE : TILE);
    this.physics.add.existing(body, true);
    const w: BoneWall = { id, hp, max: hp, img, body, cracks, vertical };
    const c1 = this.physics.add.collider(this.player, body, () => this.bumpWall(w));
    const c2 = this.physics.add.collider(this.enemies, body); // 敵も通さない（真珠竜の子が上鼓室から出ないように）
    if (id.startsWith('arena_')) w.colliders = [c1, c2];
    this.boneWalls.push(w);
    return w;
  }

  /** 骨の壁を消す（ボス部屋の仕切り：v0.10.1） */
  private removeBoneWall(w: BoneWall, puff: boolean): void {
    if (puff) for (let i = 0; i < 6; i++) this.puff(w.body.x + (this.fxRand() - 0.5) * 20, w.body.y + (this.fxRand() - 0.5) * 20, 0xf0a080);
    w.colliders?.forEach((c) => c.destroy());
    w.img.destroy();
    w.cracks.destroy();
    w.body.destroy();
    this.boneWalls = this.boneWalls.filter((v) => v !== w);
  }

  /** 骨の壁にぶつかったとき：器具がないと崩せないことを知らせる。教授の話のきっかけにもなる */
  private bumpWall(_w: BoneWall): void {
    const e = ear();
    if (_w.id.startsWith('eth') || _w.id.startsWith('mas_') || _w.id.startsWith('arena_')) {
      // 篩骨洞・乳突の薄い仕切り（v0.6.2・v0.10.0）
      if (this.time.now < this.wallHintAt) return;
      this.wallHintAt = this.time.now + 4000;
      bus.emit('toast', { text: '薄い骨の仕切り。鋭匙・ドリルで崩すと近道になる', kind: 'info' });
      return;
    }
    if (!e.flags.atticSeen) {
      e.flags.atticSeen = true;
      bus.emit('toast', { text: '骨の壁は、骨を削る器具でないと崩せない。集落の教授に相談しよう', kind: 'warn' });
      this.wallHintAt = this.time.now + 4000;
      return;
    }
    if (this.time.now < this.wallHintAt) return;
    this.wallHintAt = this.time.now + 4000;
    const has = e.magicSlots.some((id) => id && canCarve(id));
    bus.emit('toast', { text: has ? '鋭匙・ドリルの魔法で、骨の壁を削ろう' : '骨の壁は、骨を削る器具（鋭匙・ドリル）でないと崩せない', kind: 'warn' });
  }

  /** 骨の壁を削る。崩れたら通れるようにして、セーブに残す */
  private carveBoneWall(w: BoneWall, id: SpellId): void {
    w.hp = carveWall(w.hp, id);
    const stage = wallStage(w.hp, w.max);
    this.puff(w.body.x + (this.fxRand() - 0.5) * 24, w.body.y, 0xf0ead8);
    this.cameras.main.shake(60, 0.002);
    // ひびの見た目（段階ごとに増える）
    w.cracks.clear();
    w.cracks.lineStyle(1, 0x3a2c1c, 0.9);
    const x0 = w.body.x - (w.vertical ? 8 : TILE);
    const y0 = w.body.y - (w.vertical ? TILE : 8);
    const lines: [number, number, number, number][] = [[6, 2, 12, 9], [12, 9, 9, 15], [20, 1, 24, 7], [24, 7, 30, 10], [3, 12, 10, 14], [16, 4, 19, 13]];
    // 縦向きの壁は、ひびの x と y を入れ替える（v0.10.1）
    for (const [a, b, c, d] of lines.slice(0, stage * 2)) {
      if (w.vertical) w.cracks.lineBetween(x0 + b, y0 + a, x0 + d, y0 + c);
      else w.cracks.lineBetween(x0 + a, y0 + b, x0 + c, y0 + d);
    }
    if (stage < 3) return;
    if (w.id.startsWith('arena_')) {
      // ボス部屋の仕切り（v0.10.1）：保存しない
      this.removeBoneWall(w, true);
      bus.emit('toast', { text: '部屋の仕切りが崩れた', kind: 'info' });
      return;
    }
    // 崩れた
    for (let i = 0; i < 6; i++) this.puff(w.body.x + (this.fxRand() - 0.5) * 30, w.body.y + (this.fxRand() - 0.5) * 12, 0xf0ead8);
    w.img.destroy();
    w.cracks.destroy();
    w.body.destroy();
    this.boneWalls = this.boneWalls.filter((v) => v !== w);
    if (w.id.startsWith('mas_')) {
      this.mastoidSeptumBroken(w.id); // 乳突の仕切り（v0.10.0）
    } else if (w.id.startsWith('eth')) {
      ear().flags[w.id] = true;
      bus.emit('toast', { text: '薄い仕切りが崩れて、となりの部屋へ抜けられるようになった', kind: 'good' });
    } else if (w.id === 'gate') {
      ear().flags.atticGateBroken = true;
      bus.emit('toast', { text: '骨の壁が崩れた！ 上鼓室へ進める', kind: 'good' });
    } else {
      ear().flags.atticInnerBroken = true;
      bus.emit('toast', { text: '奥の骨の壁が崩れた！ 奥に骨のすき間が見える', kind: 'good' });
    }
    void this.save(false);
  }

  // ---------------- 奥の上鼓室と真珠竜（v0.4.4：設計レビュー82） ----------------

  /** 白いはがれの入れ物と、ご褒美の箱 */
  private setupDeepAttic(): void {
    this.pearlFlakes = this.physics.add.group({ allowGravity: false });
    this.physics.add.overlap(this.player, this.pearlFlakes, () => {
      this.slowUntil = Math.max(this.slowUntil, this.time.now + DRAGON.flakeSlowSec * 1000);
      this.slowMul = SWELL_SLOW;
    });
    const opened = !!ear().flags.nookChest;
    this.chestImg = this.add.image(DEEP.chest.tx * TILE + 8, DEEP.chest.ty * TILE + 8, opened ? 'nook_chest1' : 'nook_chest0').setDepth(DEEP.chest.ty * TILE + 8);
  }

  /** 生きている真珠竜 */
  private dragonSprite(): Sprite | null {
    return this.aliveEnemies().find((s) => (s.getData('st') as EnemyState).def.midBoss) ?? null;
  }

  /** 真珠竜が出るたびに：殻の板・骨の柱・動きを最初から（主人公が倒れて戻ったときも） */
  private resetDragonRoom(s: Sprite, st: EnemyState): void {
    st.plates = freshPlates();
    this.dragonAi = newDragonAi();
    for (const im of this.plateImgs) im.destroy();
    this.plateImgs = [0, 1, 2].map((i) => this.add.image(s.x, s.y, 'pearl_plate').setFlipX(i === 1));
    for (const p of this.pillars) {
      p.img.destroy();
      p.body.destroy();
    }
    this.pillars = DEEP.pillars.map((t) => {
      const x = t.tx * TILE + 8;
      const y = t.ty * TILE + 12;
      const img = this.add.image(x, y, 'bone_pillar0').setOrigin(0.5, 0.86).setDepth(y);
      const body = this.add.rectangle(x, y - 2, 12, 10);
      this.physics.add.existing(body, true);
      this.physics.add.collider(this.player, body);
      this.physics.add.collider(this.enemies, body);
      return { hp: DRAGON.pillarHp, img, body };
    });
    this.clearFlakes();
  }

  /** 殻の板の絵を真珠竜の胸に重ねる（割れた板は消す） */
  private placePlates(s: Sprite, st: EnemyState): void {
    const off: [number, number][] = [[-8, 6], [8, 6], [0, 16]];
    this.plateImgs.forEach((im, i) => {
      if (!im.active) return;
      const alive = (st.plates?.[i] ?? 0) > 0;
      im.setVisible(alive && s.visible).setPosition(s.x + off[i][0] * s.scaleX, s.y + off[i][1] * s.scaleY).setDepth(s.depth + 1);
    });
  }

  /** 鋭匙・ドリルが真珠竜に当たったら、殻の板を削る */
  private chipPlate(t: Sprite, spell: SpellId): void {
    if (!t.active) return; // 同じ攻撃で先に消えた敵（真珠竜が倒れると子も消える）
    const st = t.getData('st') as EnemyState | undefined;
    if (!(st?.def.midBoss || st?.def.adult === 'shell') || !st.plates) return;
    const r = carvePlate(st.plates, spell);
    st.plates = r.plates;
    if (!r.broke) return;
    this.puff(t.x + (this.fxRand() - 0.5) * 20, t.y + 8, 0xf4eefa);
    this.cameras.main.shake(120, 0.004);
    const left = platesLeft(st.plates);
    this.popNumber(t.x, t.y - 30, left > 0 ? '殻の板が割れた！' : '殻の板が全部割れた！', '#ffe9a0');
    if (left === 0) bus.emit('toast', { text: `${st.def.name}の殻の板が全部割れた！ どの攻撃でも効く！`, kind: 'good' });
  }

  /** 真珠竜の動き：歩いて近づく → 体を低くする（前触れ）→ 突進 → 止まる。時間で、はがれ・柱を削る・子を呼ぶ */
  private updateDragon(s: Sprite, st: EnemyState, dt: number): void {
    const b = s.body as Body;
    const ai = this.dragonAi;
    this.placePlates(s, st);
    if (this.dead || this.areaId !== 'pearl_lair') {
      b.setVelocity(0, 0);
      return;
    }
    const e = ear();
    if (!e.flags.dragonSeen) {
      e.flags.dragonSeen = true;
      bus.emit('toast', { text: '白く光る殻をまとった竜……真珠竜だ！', kind: 'warn' });
      this.time.delayedCall(600, () => this.dragonMemo());
    }
    ai.flakeCd -= dt;
    ai.erodeCd -= dt;
    ai.summonCd -= dt;
    if (ai.flakeCd <= 0) {
      ai.flakeCd = DRAGON.flakeEvery;
      this.dragonFlakes(s);
    }
    if (ai.erodeCd <= 0) {
      ai.erodeCd = DRAGON.erodeEvery;
      this.dragonErode(s);
    }
    if (ai.summonCd <= 0) {
      ai.summonCd = DRAGON.summonEvery;
      this.dragonSummon();
    }
    // 部屋の広い所から出ない（入口の狭い通路へ入らない）
    const top = DEEP.arenaTop * TILE + 14;
    if (s.y < top) {
      s.y = top;
      if (b.velocity.y < 0) b.velocity.y = 0;
    }
    const dx = this.player.x - s.x;
    const dy = this.player.y - s.y;
    const d = Math.hypot(dx, dy) || 1;
    ai.t -= dt;
    if (ai.mode === 'walk') {
      b.setVelocity((dx / d) * DRAGON.walkSpeed, (dy / d) * DRAGON.walkSpeed);
      if (ai.t <= 0 && d < DRAGON.chargeRange) {
        ai.mode = 'windup';
        ai.t = DRAGON.windupSec;
        ai.dx = dx / d;
        ai.dy = dy / d;
        b.setVelocity(0, 0);
        // 前触れ：体を低くして、赤く光る
        s.setTint(0xff9090);
        this.tweens.add({ targets: s, scaleY: 0.86, scaleX: 1.08, yoyo: true, duration: DRAGON.windupSec * 500 });
      }
    } else if (ai.mode === 'windup') {
      b.setVelocity(0, 0);
      if (ai.t <= 0) {
        ai.mode = 'charge';
        ai.t = DRAGON.chargeSec;
        s.clearTint();
      }
    } else if (ai.mode === 'charge') {
      b.setVelocity(ai.dx * DRAGON.chargeSpeed, ai.dy * DRAGON.chargeSpeed);
      const hitWall = b.blocked.left || b.blocked.right || b.blocked.up || b.blocked.down;
      if (ai.t <= 0 || hitWall) {
        if (hitWall) this.cameras.main.shake(120, 0.004);
        ai.mode = 'rest';
        ai.t = DRAGON.restSec;
        b.setVelocity(0, 0);
      }
    } else {
      b.setVelocity(0, 0);
      if (ai.t <= 0) {
        ai.mode = 'walk';
        ai.t = DRAGON.chargeEvery;
      }
    }
  }

  /** 白いはがれ（角化物の演出）を、主人公のまわりの床に散らす。踏むと少し遅くなる */
  private dragonFlakes(s: Sprite): void {
    this.puff(s.x, s.y + 10, 0xf4eefa);
    for (let i = 0; i < DRAGON.flakeCount; i++) {
      const x = this.player.x + (Math.random() - 0.5) * 2 * DRAGON.flakeSpread;
      const y = this.player.y + (Math.random() - 0.5) * 2 * DRAGON.flakeSpread;
      const row = Math.floor(y / TILE);
      if (!WALKABLE.has(this.mapData.tiles[row]?.[Math.floor(x / TILE)] ?? -1)) continue;
      if (areaAtRow(row).id !== 'pearl_lair') continue;
      const f = this.pearlFlakes.create(x, y, 'pearl_flake') as Phaser.Physics.Arcade.Image;
      f.setDepth(2).setAlpha(0).setAngle(this.fxRand() * 360);
      (f.body as Body).setSize(8, 6);
      this.tweens.add({ targets: f, alpha: 0.95, duration: 200 });
      this.time.delayedCall(DRAGON.flakeSec * 1000, () => {
        if (!f.active) return;
        this.tweens.add({ targets: f, alpha: 0, duration: 300, onComplete: () => f.destroy() });
      });
    }
  }

  private clearFlakes(): void {
    this.pearlFlakes?.clear(true, true);
  }

  /** 骨をむしばむ：真珠竜に一番近い、残っている骨の柱を1段削る（3回で崩れる。台帳 MED-CHO-02 の演出） */
  private dragonErode(s: Sprite): void {
    const left = this.pillars.filter((p) => p.hp > 0);
    if (!left.length) return;
    const p = left.reduce((a, c) => (Math.hypot(c.img.x - s.x, c.img.y - s.y) < Math.hypot(a.img.x - s.x, a.img.y - s.y) ? c : a));
    // 見た目：竜から柱へ、紫の筋
    const g = this.add.graphics().setDepth(19998);
    g.lineStyle(2, 0xc8a0ff, 0.8);
    g.lineBetween(s.x, s.y, p.img.x, p.img.y - 10);
    this.tweens.add({ targets: g, alpha: 0, duration: 500, onComplete: () => g.destroy() });
    p.hp -= 1;
    this.puff(p.img.x, p.img.y - 10, 0xf0ead8);
    if (p.hp > 0) {
      p.img.setTexture(`bone_pillar${pillarStage(p.hp)}`);
      return;
    }
    for (let i = 0; i < 4; i++) this.puff(p.img.x + (this.fxRand() - 0.5) * 14, p.img.y - this.fxRand() * 20, 0xf0ead8);
    p.img.destroy();
    p.body.destroy();
    if (!ear().flags.pillarHint) {
      ear().flags.pillarHint = true;
      bus.emit('toast', { text: '真珠竜が骨の柱をむしばんで崩した！ 隠れる場所が減っていく', kind: 'warn' });
    }
  }

  /** 真珠竜の子を呼ぶ（部屋の上の方、主人公から離れた所に2匹） */
  private dragonSummon(): void {
    let n = 0;
    for (let i = 0; i < 30 && n < DRAGON.summonCount; i++) {
      if (!canSummonPearl(this.dragonSummonsAlive())) return;
      const tx = 3 + Math.floor(Math.random() * 14);
      const ty = DEEP.arenaTop + 1 + Math.floor(Math.random() * 4);
      if (!WALKABLE.has(this.mapData.tiles[ty]?.[tx] ?? -1)) continue;
      const x = tx * TILE + 8;
      const y = ty * TILE + 8;
      if (Math.hypot(x - this.player.x, y - this.player.y) < 48) continue;
      this.spawnGroup(this.nextDragonGi++, { kind: 'pearl', tx, ty, zone: -1 }, 1);
      this.puff(x, y, 0xf4eefa);
      n++;
    }
  }

  private dragonSummonsAlive(): number {
    return this.aliveEnemies().filter((s) => {
      const g = (s.getData('st') as EnemyState).group;
      return g >= DRAGON_GI0 && g < HILL_GI0;
    }).length;
  }

  /** 真珠竜を倒したとき：欠片が3つ逃げる（決まった流れ。プレイヤーの失敗にしない：設計レビュー82 RR3） */
  private defeatDragon(s: Sprite, st: EnemyState): void {
    // 呼び出した子・白いはがれ・殻の板を消す
    for (const c of this.aliveEnemies()) {
      if ((c.getData('st') as EnemyState).group >= DRAGON_GI0) {
        this.tweens.killTweensOf(c);
        this.puff(c.x, c.y, 0xffffff);
        c.destroy();
      }
    }
    this.clearFlakes();
    for (const im of this.plateImgs) im.destroy();
    this.plateImgs = [];
    // もう戻らない
    this.groupSpawn.delete(st.group);
    this.groupsDead.delete(st.group);
    const e = ear();
    e.flags.dragonDefeated = true;
    e.flags.pearlScattered = true;
    // 光る小さな欠片が、骨のすき間の奥へ逃げる（画面の外へ）
    this.cameras.main.shake(300, 0.006);
    const targets: [number, number][] = [[-40, DEEP.arenaTop * TILE], [MAP_W * TILE + 40, (DEEP.arenaTop + 6) * TILE], [MAP_W * TILE / 2, (DEEP.arenaBottom + 4) * TILE]];
    for (let i = 0; i < DRAGON.fragments; i++) {
      const g = this.add.circle(s.x, s.y, 5, 0xfff8ff).setDepth(19999).setStrokeStyle(2, 0xc8a0ff);
      this.tweens.add({ targets: g, scale: 1.6, yoyo: true, repeat: 4, duration: 160 }); // 光って逃げる
      this.tweens.add({
        targets: g,
        x: targets[i][0],
        y: targets[i][1],
        alpha: 0.2,
        delay: 300 + i * 180,
        duration: 1300,
        ease: 'Quad.easeIn',
        onComplete: () => g.destroy(),
      });
    }
    // 称号（シリーズ共通）
    const titles = store.data!.series.titles;
    const title = '真珠竜を鎮めた者';
    if (!titles.includes(title)) titles.push(title);
    this.time.delayedCall(1900, () => {
      bus.emit('dialog', { speaker: 'ヒビキ', lines: ['倒した……！　でも、光る小さな欠片が、すき間の奥へ逃げていった。'] });
      bus.emit('dialog', {
        speaker: '教授（伝声管）',
        lines: ['よくやった。……ただ、見えにくい奥に、小さな欠片が残ったようだ。', 'いつか、どこかで育って現れるかもしれない。覚えておくといい。'],
      });
      bus.emit('dialog', {
        speaker: '医学メモ',
        lines: [
          // 設計レビュー82 RR4（2026-12-10 ユーザーの承認）：台帳 MED-CHO-05 は等級A（出典 S55〜S57）
          '真珠腫が手術で取り切れずに残り、そこから育ったものを「遺残性真珠腫」、取り切った後に新しい陥凹から生じるものを「再発性真珠腫」と呼び、区別されます。',
          '※欠片が逃げて別の場所で育つのは、ゲームの演出です。このゲームは医師の監修を受けていません。医学的な説明は公開されている資料の要約で、正確さを保証するものではありません。診察や治療の判断には使わないでください。出典：Renner ほか 2023（Eur Arch Otorhinolaryngol）、James 2024（J Clin Med）',
        ],
      });
      bus.emit('toast', { text: `称号「${title}」を手に入れた`, kind: 'good' });
      this.reconstructTalk(); // 再建の依頼（v0.4.5：設計レビュー84 SS1）
      void this.save(false);
    });
  }

  /** 真珠竜に初めて会ったときの医学メモ（等級Aだけ：台帳 MED-CHO-02） */
  private dragonMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '真珠腫は、押しつぶすことによる骨の吸収と、炎症にかかわる物質を介した骨の溶解で、まわりの骨を壊していきます。',
        '耳小骨、顔面神経の通り道（顔面神経管）、鼓室の天井（鼓室天蓋）、外側半規管、S状静脈洞を覆う骨の板などを侵食することがあります。',
        '※真珠竜の姿・殻の板・柱をむしばむ技は演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Middle Ear Cholesteatoma」、Medscape「Cholesteatoma」',
      ],
    });
  }

  // ---------------- 耳珠の丘（v0.4.5：設計レビュー84 SS2） ----------------

  /** 小道の目印・軟骨の結晶・見晴らし台の箱 */
  private setupHill(): void {
    const e = ear();
    this.add.image(HILL.path.tx * TILE + 8, HILL.path.ty * TILE + 8, 'hill_path').setDepth(HILL.path.ty * TILE + 2);
    if (!e.flags.tragusCartilage) {
      const x = HILL.crystal.tx * TILE + 8;
      const y = HILL.crystal.ty * TILE + 12;
      const img = this.add.image(x, y, 'tragus_crystal0').setOrigin(0.5, 0.9).setDepth(y);
      const body = this.add.rectangle(x, y - 4, 12, 10);
      this.physics.add.existing(body, true);
      this.physics.add.collider(this.player, body);
      this.physics.add.collider(this.enemies, body);
      this.crystal = { hp: CRYSTAL.hp, img, body };
    }
    this.hillChestImg = this.add.image(HILL.chest.tx * TILE + 8, HILL.chest.ty * TILE + 8, e.flags.hillChest ? 'nook_chest1' : 'nook_chest0').setDepth(HILL.chest.ty * TILE + 8);
  }

  /** 軟骨の結晶を切り出す（切開線・鋭匙）。切り始めると守りの敵が出る。切り出せたら「耳珠の軟骨」を手に入れる */
  private cutCrystal(spell: SpellId): void {
    const cr = this.crystal;
    if (!cr) return;
    const e = ear();
    if (!e.flags.hillAmbush) {
      e.flags.hillAmbush = true;
      bus.emit('toast', { text: '結晶を守る菌が集まってきた！', kind: 'warn' });
      const at: [EnemyKind, number, number][] = [['hill_aeru', 5, 303], ['hill_staph', 15, 307]];
      for (const [kind, tx, ty] of at.slice(0, CRYSTAL.ambushGroups)) {
        this.spawnGroup(this.nextHillGi++, { kind, tx, ty, zone: -1 });
        this.puff(tx * TILE + 8, ty * TILE + 8, 0xffffff);
      }
    }
    cr.hp = carveCrystal(cr.hp, spell);
    this.puff(cr.img.x + (this.fxRand() - 0.5) * 10, cr.img.y - 10, 0xe8f4ff);
    const stage = crystalStage(cr.hp);
    if (stage < 3) {
      cr.img.setTexture(`tragus_crystal${stage}`);
      return;
    }
    for (let i = 0; i < 5; i++) this.puff(cr.img.x + (this.fxRand() - 0.5) * 16, cr.img.y - this.fxRand() * 18, 0xe8f4ff);
    cr.img.destroy();
    cr.body.destroy();
    this.crystal = null;
    e.flags.tragusCartilage = true;
    bus.emit('toast', { text: '耳珠の軟骨を切り出した！', kind: 'good' });
    bus.emit('dialog', {
      speaker: 'ヒビキ',
      lines: ['耳珠の軟骨を手に入れた。これで上鼓室の壁を作り直せる。'],
    });
    void this.save(false);
  }

  /** 教授の再建の依頼（真珠竜を倒したあと。v0.4.4 で倒していたセーブでも、集落に来たときに1回） */
  private reconstructTalk(): void {
    const e = ear();
    if (e.flags.reconstructTold) return;
    e.flags.reconstructTold = true;
    bus.emit('dialog', {
      speaker: '教授',
      lines: [
        '真珠竜を鎮めたな。だが手術はまだ終わりではない。再建が要る。',
        '耳小骨の橋と、上鼓室の壁を作り直そう。壁には耳珠の軟骨を使う。',
        '集落の右上の小道から、耳珠の丘へ登れるようにしておいた。頂上の軟骨を切り出してきなさい。',
      ],
    });
    void this.save(false);
  }

  /** 丘の行き来（小道・小さな穴）、見晴らし台の箱、初めての医学メモ */
  private checkHill(): void {
    const p = this.player;
    if (!p.active) return;
    const e = ear();
    const near = (t: { tx: number; ty: number }, r: number) => Phaser.Math.Distance.Between(p.x, p.y, t.tx * TILE + 8, t.ty * TILE + 8) < r;
    const go = (t: { tx: number; ty: number }, toast?: string) => {
      this.teleport(t.tx, t.ty);
      this.cameras.main.flash(200, 255, 240, 210);
      if (toast) bus.emit('toast', { text: toast, kind: 'info' });
    };
    if (this.areaId === 'village' && e.flags.dragonDefeated && !e.flags.reconstructTold) this.reconstructTalk();
    if (near(HILL.path, 10)) {
      if (!e.flags.dragonDefeated) {
        if (this.time.now > this.hillHintAt) {
          this.hillHintAt = this.time.now + 4000;
          bus.emit('toast', { text: '耳珠の丘への小道。今はまだ準備中（教授の許しが要る）', kind: 'info' });
        }
        return;
      }
      if (!e.flags.reconstructTold) this.reconstructTalk();
      return go(HILL.baseArrive, '小道を登って、耳珠の丘へ');
    }
    if (p.y < 300 * TILE) return;
    if (near(HILL.baseExit, 9)) return go(HILL.villageReturn);
    if (near(HILL.hole, 10)) return go(HILL.viewArrive, '茂みの奥の穴をくぐって、見晴らし台へ');
    if (near(HILL.viewExit, 9)) return go(HILL.holeReturn);
    if (!e.flags.hillMemo && this.areaId === 'hill_base') {
      e.flags.hillMemo = true;
      this.time.delayedCall(500, () =>
        bus.emit('dialog', {
          speaker: '医学メモ',
          lines: [
            // 台帳 MED-AUR-01（等級A）
            '外耳道の入口は、耳甲介（耳のくぼみ）のいちばん前の部分から始まります。耳珠は、その入口の前にあります。',
            '※丘として登る形・場所は演出です。このゲームは医師の監修を受けていません。出典：StatPearls（外耳の章）、Osmosis、Elsevier',
          ],
        }),
      );
    }
    if (!e.flags.hillChest && near(HILL.chest, 20)) {
      e.flags.hillChest = true;
      this.hillChestImg?.setTexture('nook_chest1');
      e.money += 300;
      const got = gainItem('i_onigiri', 3);
      this.popNumber(HILL.chest.tx * TILE + 8, HILL.chest.ty * TILE - 6, '研究費+300', '#ffd76a');
      bus.emit('toast', { text: `見晴らし台の箱を開けた！ 研究費300${got > 0 ? `・おにぎり×${got}` : ''}`, kind: 'good' });
      bus.emit('hud');
      void this.save(false);
    }
  }

  // ---------------- 耳管（v0.5.0：設計レビュー87 TT1〜TT3） ----------------

  /** 耳管の出口の扉（ふだんは閉じている） */
  private setupTube(): void {
    const cx = (TUBE.door.xs[0] + 1) * TILE;
    const cy = TUBE.door.row * TILE + 8;
    const img = this.add.graphics().setDepth(cy + 8);
    const body = this.add.rectangle(cx, cy, 2 * TILE, TILE);
    this.physics.add.existing(body, true);
    this.physics.add.collider(this.player, body, () => {
      if (this.time.now < this.hillHintAt) return;
      this.hillHintAt = this.time.now + 4000;
      bus.emit('toast', { text: '扉は閉じている。飲み込む（道具の「水筒」）か、近くで立ち止まってあくびをすると開く', kind: 'info' });
    });
    this.physics.add.collider(this.enemies, body);
    this.tubeDoor = { img, body, openUntil: 0 };
    this.drawTubeDoor(false);
  }

  /** 扉の絵：閉じているときは柔らかい壁がぴったり合わさり、開くと左右に分かれる（演出） */
  private drawTubeDoor(open: boolean): void {
    const d = this.tubeDoor;
    if (!d) return;
    const g = d.img;
    g.clear();
    const x0 = TUBE.door.xs[0] * TILE;
    const y0 = TUBE.door.row * TILE;
    const gap = open ? 12 : 0;
    g.fillStyle(0x4a1c28, 1);
    g.fillRect(x0 - gap, y0, TILE, TILE);
    g.fillRect(x0 + TILE + gap, y0, TILE, TILE);
    g.fillStyle(0xc87888, 1);
    g.fillRect(x0 - gap + 1, y0 + 1, TILE - 2, TILE - 3);
    g.fillRect(x0 + TILE + gap + 1, y0 + 1, TILE - 2, TILE - 3);
    g.fillStyle(0xf0c0c8, 1);
    g.fillRect(x0 - gap + 2, y0 + 2, 5, 2);
    g.fillRect(x0 + TILE + gap + 2, y0 + 2, 5, 2);
  }

  /** 扉を開ける（秒） */
  private openTubeDoor(sec: number, why: string): void {
    const d = this.tubeDoor;
    if (!d || sec <= 0) return;
    const was = this.time.now < d.openUntil;
    d.openUntil = Math.max(d.openUntil, this.time.now + sec * 1000);
    (d.body.body as Phaser.Physics.Arcade.StaticBody).enable = false;
    this.drawTubeDoor(true);
    if (!was) bus.emit('toast', { text: `${why}耳管の出口が開いた！`, kind: 'good' });
    const e = ear();
    if (!e.flags.tubeDoorMemo) {
      e.flags.tubeDoorMemo = true;
      this.time.delayedCall(400, () =>
        bus.emit('dialog', {
          speaker: '医学メモ',
          lines: [
            // 台帳 MED-ET-02（等級A）
            '耳管は、あくび・くしゃみ・飲み込み・バルサルバ法のときに、口蓋の筋肉（口蓋帆挙筋・口蓋帆張筋）の働きで開きます。',
            '働きは3つ：中耳の圧を上咽頭とそろえる、中耳の分泌物を上咽頭へ運ぶ、中耳を大きな音や病原体などから守る。',
            '※扉・水筒・開いている秒数は演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Eustachian Tube Dysfunction」',
          ],
        }),
      );
    }
  }

  /** 水筒を飲む（「ごくん」）。扉が近ければ開く */
  private drinkWater(): void {
    addItem('i_water', -1);
    this.popNumber(this.player.x, this.player.y - 14, 'ごくん', '#bfe6ff');
    bus.emit('hud');
    const d = this.tubeDoor;
    const dist = d ? Phaser.Math.Distance.Between(this.player.x, this.player.y, d.body.x, d.body.y) : Infinity;
    const sec = doorOpenSec('water', dist);
    if (sec > 0) this.openTubeDoor(sec, '飲み込んだら、');
    else bus.emit('toast', { text: 'ごくん。……ここでは何も起きない', kind: 'info' });
  }

  /** 教授の依頼・耳管の口の行き来・扉（閉まる・あくび）・初めての医学メモ */
  private updateTube(dt: number): void {
    const p = this.player;
    if (!p.active || this.dead) return;
    const e = ear();
    // 第2章クリアのあと、集落で教授の依頼（設計レビュー87 TT1）
    if (this.areaId === 'village' && e.flags.chapter2Clear && !e.flags.tubeOpen) {
      e.flags.tubeOpen = true;
      bus.emit('dialog', {
        speaker: '教授',
        lines: [
          '右耳の手術、ご苦労だった。次の仕事だ。',
          '耳管を下って、上咽頭を見てきてほしい。鼓室の左の壁の「耳管の口」を通れるようにしておいた。',
          '耳管の出口は、ふだんは閉じている。医療材料室で「水筒」を買っていきなさい。',
        ],
      });
      void this.save(false);
    }
    const near = (t: { tx: number; ty: number }, r: number) => Phaser.Math.Distance.Between(p.x, p.y, t.tx * TILE + 8, t.ty * TILE + 8) < r;
    const go = (t: { tx: number; ty: number }, toast?: string) => {
      this.teleport(t.tx, t.ty);
      this.cameras.main.flash(200, 230, 200, 220);
      if (toast) bus.emit('toast', { text: toast, kind: 'info' });
    };
    if (e.flags.tubeOpen && near(TUBE.mouth, 10)) return go(TUBE.arrive, '耳管の口から、耳管へ下りる');
    if (p.y < TUBE.back.ty * TILE) return;
    if (near(TUBE.back, 9)) return go(TUBE.tympReturn);
    // 初めて耳管に来たとき（台帳 MED-ET-01）
    if (!e.flags.tubeMemo && this.areaId === 'tube_bony') {
      e.flags.tubeMemo = true;
      this.time.delayedCall(500, () =>
        bus.emit('dialog', {
          speaker: '医学メモ',
          lines: [
            '耳管は中耳から内側へ走り、上咽頭に開きます。外側の3分の1は骨、内側の3分の2は線維軟骨でできています。',
            '※画面の分け方・長さの比は演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Eustachian Tube Dysfunction」',
          ],
        }),
      );
    }
    // 扉：時間が来たら閉まる
    const d = this.tubeDoor;
    if (!d) return;
    if (d.openUntil > 0 && this.time.now >= d.openUntil) {
      d.openUntil = 0;
      // 扉の上に主人公がいるときは、離れるまで閉めない（閉じ込めない）
      if (Math.abs(p.y - d.body.y) < 14 && Math.abs(p.x - d.body.x) < 20) d.openUntil = this.time.now + 300;
      else {
        (d.body.body as Phaser.Physics.Arcade.StaticBody).enable = true;
        this.drawTubeDoor(false);
      }
    }
    // あくび：扉の近くで立ち止まっていると出る
    const still = this.inputLen < 0.05;
    const dist = Phaser.Math.Distance.Between(p.x, p.y, d.body.x, d.body.y);
    if (still && dist <= TUBE_DOOR.yawnRange && this.time.now >= d.openUntil) {
      this.tubeIdle += dt;
      if (shouldYawn(this.tubeIdle)) {
        this.tubeIdle = 0;
        this.popNumber(p.x, p.y - 14, 'ふあぁ……', '#ffe9a0');
        this.openTubeDoor(doorOpenSec('yawn', dist), 'あくびをしたら、');
      }
    } else this.tubeIdle = 0;
  }

  // ---------------- 上咽頭（v0.5.1：設計レビュー87 TT2・TT5〜TT7） ----------------

  /** 陰のくぼみの箱・予告の門・詰所（番人を倒したあと）・集落の伝声管・耳の詰まりの演出 */
  private setupNasopharynx(): void {
    const e = ear();
    const at = (t: { tx: number; ty: number }) => [t.tx * TILE + 8, t.ty * TILE + 8] as const;
    this.npChestImg = this.add.image(...at(NP.chest), e.flags.npChest ? 'nook_chest1' : 'nook_chest0').setDepth(NP.chest.ty * TILE + 8);
    // 予告の門（閉じている。脳神経外科の紺の扉と同じ絵を、行き先ごとの色で）
    for (const g of NP.gates) this.npGateImgs.push(this.add.image(...at(g), 'nsg_door').setTint(g.tint).setDepth(g.ty * TILE + 8));
    // 広場の入口（耳管の出口の側）をふさいでいく組織。ふさがりに合わせて濃くなる
    const pg = this.add.graphics().setDepth(NP.plazaTop * TILE + 40).setAlpha(0);
    const x0 = (NP.plazaDoor.tx - 0.5) * TILE;
    const y0 = (NP.plazaDoor.ty - 1) * TILE;
    pg.fillStyle(0xb85868, 1).fillEllipse(x0 + TILE, y0 + TILE * 1.4, TILE * 2.6, TILE * 1.8);
    pg.fillStyle(0xe8949a, 1).fillEllipse(x0 + TILE * 0.8, y0 + TILE * 1.2, TILE * 1.4, TILE * 0.9);
    this.plazaPlug = pg;
    // 耳の詰まり：画面の端がにじむ（画面に固定。演出）。画面の大きさが変わったら描き直す（drawClogFx）
    this.clogFx = this.add.graphics().setScrollFactor(0).setDepth(19500).setAlpha(0);
    this.drawClogFx();
    // 集落の伝声管（第3章クリアのあと）
    this.villagePipeImg = this.add.image(NP.villagePipe.tx * TILE + 8, NP.villagePipe.ty * TILE + 4, 'np_pipe').setDepth(NP.villagePipe.ty * TILE + 8).setVisible(!!e.flags.chapter3Clear);
    if (e.flags.adenoidDefeated) this.showNpHub();
  }

  private clogFxSize = '';
  /** 耳の詰まりの、画面の端のにじみを描く（画面の大きさに合わせる） */
  private drawClogFx(): void {
    const g = this.clogFx;
    if (!g) return;
    const cam = this.cameras.main;
    const key = `${cam.width}x${cam.height}x${cam.zoom}`;
    if (key === this.clogFxSize) return;
    this.clogFxSize = key;
    g.clear();
    // 画面に固定した物にもカメラの拡大がかかる（画面の真ん中を中心に）。見えている範囲に合わせて描く
    const w = cam.width / cam.zoom;
    const h = cam.height / cam.zoom;
    const x0 = (cam.width - w) / 2;
    const y0 = (cam.height - h) / 2;
    for (let i = 0; i < 10; i++) {
      const k = (10 - i) / 10;
      g.fillStyle(0x50101e, 0.09 * k);
      const m = i * Math.min(w, h) * 0.018;
      g.fillRect(x0, y0, w, m + 2);
      g.fillRect(x0, y0 + h - m - 2, w, m + 2);
      g.fillRect(x0, y0, m + 2, h);
      g.fillRect(x0 + w - m - 2, y0, m + 2, h);
    }
  }

  /** 詰所（拠点）：セーブの机・医療材料室の出張所・集落へ戻る伝声管 */
  private showNpHub(): void {
    if (this.npHub.length) return;
    const at = (t: { tx: number; ty: number }) => [t.tx * TILE + 8, t.ty * TILE + 8] as const;
    this.npHub.push(this.add.image(...at(NP.desk), 'desk').setDepth(NP.desk.ty * TILE + 8));
    this.npHub.push(this.add.image(NP.outpost.tx * TILE + 8, NP.outpost.ty * TILE + 2, 'np_outpost').setDepth(NP.outpost.ty * TILE + 8));
    this.npHub.push(this.add.image(NP.pipe.tx * TILE + 8, NP.pipe.ty * TILE + 4, 'np_pipe').setDepth(NP.pipe.ty * TILE + 8));
  }

  /** 生きている番人アデノイド */
  private adenoidSprite(): Sprite | null {
    return this.aliveEnemies().find((s) => (s.getData('st') as EnemyState).def.guard === 'body') ?? null;
  }

  private lobeSprite(i: number): Sprite | null {
    return this.aliveEnemies().find((s) => (s.getData('st') as EnemyState).group === ADENO_GI0 + i) ?? null;
  }

  private lobesAlive(): number {
    return [0, 1].filter((i) => this.lobeSprite(i)).length;
  }

  /** 番人が出るたびに：ふさがり・動き・張り出しを最初から（主人公が倒れて戻ったときも） */
  private resetAdenoid(s: Sprite): void {
    this.adeno.block = ADENOID.blockStart;
    this.adeno.pulseCd = ADENOID.pulseEvery;
    this.adeno.summonCd = ADENOID.summonEvery * 0.5;
    this.adeno.windup = 0;
    this.adeno.regrow = [-1, -1];
    this.adeno.pulseG?.destroy();
    this.adeno.pulseG = null;
    s.setScale(adenoidScale(this.adeno.block));
    for (const i of [0, 1]) {
      this.lobeSprite(i)?.destroy();
      this.spawnLobe(s, i);
    }
    this.clearClog();
  }

  /** 張り出しを出す（i=0：左、1：右） */
  private spawnLobe(s: Sprite, i: number): void {
    const x = s.x + (i === 0 ? -1 : 1) * ADENOID.lobeOffset;
    const y = s.y + 10;
    this.spawnGroup(ADENO_GI0 + i, { kind: 'adeno_lobe', tx: Math.floor(x / TILE), ty: Math.floor(y / TILE), zone: -1 }, 1);
    const l = this.lobeSprite(i);
    if (l) {
      l.setPosition(x, y);
      l.setFlipX(i === 1);
    }
  }

  /** 張り出しが崩れた：ふさがりが大きく減る。しばらくすると、また張り出す */
  private breakLobe(s: Sprite, st: EnemyState): void {
    const i = st.group - ADENO_GI0;
    for (let k = 0; k < 3; k++) this.puff(s.x + (this.fxRand() - 0.5) * 16, s.y + (this.fxRand() - 0.5) * 12, 0xf0b0b8);
    this.tweens.killTweensOf(s);
    s.disableBody(true, true);
    s.destroy();
    this.adeno.block = blockAfterLobeBreak(this.adeno.block);
    if (i === 0 || i === 1) this.adeno.regrow[i] = ADENOID.lobeRegrowSec;
    this.popNumber(s.x, s.y - 18, 'ふさがりが減った！', '#bfffd0');
    this.cameras.main.shake(100, 0.003);
    if (!ear().flags.lobeHint) {
      ear().flags.lobeHint = true;
      bus.emit('toast', { text: '張り出しが崩れて、ふさがりが減った！ しばらくすると、また張り出す', kind: 'good' });
    }
    bus.emit('hud');
  }

  /** 番人の動き：ふさがりがたまる・張り出しが戻る・ふくらむ波・菌を呼ぶ・耳の詰まり */
  private updateAdenoid(s: Sprite, dt: number): void {
    const a = this.adeno;
    if (this.dead || this.areaId !== 'np_plaza') {
      this.clogFx?.setAlpha(0);
      return;
    }
    const e = ear();
    if (!e.flags.adenoidSeen) {
      e.flags.adenoidSeen = true;
      bus.emit('toast', { text: '天井から垂れ下がる大きな塊……上咽頭の番人だ！', kind: 'warn' });
      this.time.delayedCall(600, () => this.adenoidMemo());
    }
    a.block = stepBlock(a.block, dt, this.lobesAlive());
    s.setScale(adenoidScale(a.block));
    this.plazaPlug?.setAlpha(Math.min(1, a.block / 100));
    // 崩した張り出しが、また張り出す
    for (const i of [0, 1]) {
      if (a.regrow[i] < 0) continue;
      a.regrow[i] -= dt;
      if (a.regrow[i] <= 0) {
        a.regrow[i] = -1;
        this.spawnLobe(s, i);
        const l = this.lobeSprite(i);
        if (l) this.puff(l.x, l.y, 0xf0b0b8);
        bus.emit('toast', { text: '張り出しが、また広がってきた', kind: 'warn' });
      }
    }
    // ふくらむ波：前触れ（口を開いて赤く光る・輪が見える）→ まわりに当たる
    if (a.windup > 0) {
      a.windup -= dt;
      if (a.windup <= 0) this.adenoidPulse(s);
    } else {
      a.pulseCd -= dt;
      if (a.pulseCd <= 0) {
        a.pulseCd = ADENOID.pulseEvery;
        a.windup = ADENOID.pulseWindup;
        s.setTexture('adenoid_f1').setTint(0xff9090);
        a.pulseG?.destroy();
        const g = this.add.graphics().setDepth(2);
        g.fillStyle(0xff6070, 0.16).fillCircle(s.x, s.y + 8, ADENOID.pulseRadius);
        g.lineStyle(2, 0xff8090, 0.7).strokeCircle(s.x, s.y + 8, ADENOID.pulseRadius);
        a.pulseG = g;
      }
    }
    a.summonCd -= dt;
    if (a.summonCd <= 0) {
      a.summonCd = ADENOID.summonEvery;
      this.adenoidSummon();
    }
    // 耳の詰まり（耳管の出口がふさがる：台帳 MED-NP-04・MED-ET-03 の演出）
    const lvl = clogLevel(a.block);
    if (lvl > 0) this.drawClogFx();
    this.clogFx?.setAlpha(lvl);
    if (lvl > 0) {
      this.slowUntil = Math.max(this.slowUntil, this.time.now + 150);
      this.slowMul = clogSpeedMul(a.block);
      if (!e.flags.clogHint) {
        e.flags.clogHint = true;
        bus.emit('toast', { text: '耳管の出口がふさがれて、耳が詰まってきた……（動きが遅い）。張り出しを攻撃しよう', kind: 'warn' });
        this.time.delayedCall(500, () => this.clogMemo());
      }
    }
  }

  /** ふくらむ波が当たる */
  private adenoidPulse(s: Sprite): void {
    const a = this.adeno;
    s.setTexture('adenoid').clearTint();
    if (a.pulseG) {
      const g = a.pulseG;
      a.pulseG = null;
      this.tweens.add({ targets: g, alpha: 0, duration: 260, onComplete: () => g.destroy() });
    }
    this.cameras.main.shake(140, 0.004);
    this.puff(s.x, s.y + 16, 0xf0b0b8);
    const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, s.x, s.y + 8);
    if (d <= ADENOID.pulseRadius && this.invuln <= 0 && !this.dead) {
      this.hurtPlayer(contactDamage(ADENOID.pulseAtk, derived().res));
      if (!ear().flags.pulseHint) {
        ear().flags.pulseHint = true;
        bus.emit('toast', { text: '番人がふくらむ前は、赤い輪が出る。輪の外へ離れよう', kind: 'warn' });
      }
    }
  }

  /** 上咽頭の菌を呼ぶ（広場の下の方、主人公から離れた所に） */
  private adenoidSummon(): void {
    let n = 0;
    for (let i = 0; i < 30 && n < ADENOID.summonCount; i++) {
      if (!canSummonNp(this.adenoidSummonsAlive())) return;
      const tx = 3 + Math.floor(Math.random() * 14);
      const ty = NP.plazaTop + 8 + Math.floor(Math.random() * 10);
      if (!WALKABLE.has(this.mapData.tiles[ty]?.[tx] ?? -1)) continue;
      const x = tx * TILE + 8;
      const y = ty * TILE + 8;
      if (Math.hypot(x - this.player.x, y - this.player.y) < 56) continue;
      const kind = NP_SUMMON_KINDS[Math.floor(Math.random() * NP_SUMMON_KINDS.length)];
      this.spawnGroup(this.nextAdenoGi++, { kind, tx, ty, zone: -1 }, 1);
      this.puff(x, y, 0xffc8d8);
      n++;
    }
  }

  private adenoidSummonsAlive(): number {
    // 番人が呼んだ菌の組番号は 9810〜19999。それより大きい番号（鼻腔のダニ 20000〜・鼻茸の房 30000〜・上顎洞 40000〜）は数えない
    // （v0.6.3.1：鼻茸の房の粒が数に入り、番人が菌を呼べなくなっていた。レポート101 §6）
    return this.aliveEnemies().filter((s) => {
      const g = (s.getData('st') as EnemyState).group;
      return g >= ADENO_SUMMON_GI0 && g < NOSE_GI0;
    }).length;
  }

  /** 耳の詰まりの演出を消す */
  private clearClog(): void {
    this.clogFx?.setAlpha(0);
    this.plazaPlug?.setAlpha(0);
    this.adeno.pulseG?.destroy();
    this.adeno.pulseG = null;
  }

  /** 番人を倒したとき：張り出し・呼んだ菌を消し、耳管の出口と鼻の奥が開く → 第3章クリア */
  private defeatAdenoid(st: EnemyState): void {
    for (const c of this.aliveEnemies()) {
      if ((c.getData('st') as EnemyState).group >= ADENO_GI0) {
        this.tweens.killTweensOf(c);
        this.puff(c.x, c.y, 0xffffff);
        c.destroy();
      }
    }
    this.clearClog();
    this.groupSpawn.delete(st.group);
    this.groupsDead.delete(st.group);
    const e = ear();
    e.flags.adenoidDefeated = true;
    this.cameras.main.shake(300, 0.006);
    this.time.delayedCall(900, () => {
      bus.emit('dialog', { speaker: 'ヒビキ', lines: ['番人が小さくなって、天井の奥へ引っ込んだ。耳管の出口と、鼻の奥が開いた！', '耳の詰まりも、すっと抜けた。'] });
      if (!e.flags.clogMemo) {
        e.flags.clogMemo = true;
        this.clogMemo();
      }
      this.clearChapter3();
    });
  }

  /** 第3章クリア：称号・ご褒美、教授の話（耳管の不調と真珠竜のつながりは演出：設計レビュー87 TT6）、詰所ができる */
  private clearChapter3(): void {
    const e = ear();
    if (e.flags.chapter3Clear) return;
    e.flags.chapter3Clear = true;
    this.cameras.main.flash(500, 255, 236, 236);
    const titles = store.data!.series.titles;
    if (!titles.includes(CH3_CLEAR_REWARD.title)) titles.push(CH3_CLEAR_REWARD.title);
    e.money += CH3_CLEAR_REWARD.money;
    bus.emit('questExp', { amount: CH3_CLEAR_REWARD.exp });
    this.showNpHub();
    this.villagePipeImg?.setVisible(true);
    this.openNoseGate();
    bus.emit('dialog', {
      speaker: '教授（伝声管）',
      lines: [
        'よくやった。上咽頭の番人を退けたな。',
        'ひとつ、話しておこう。耳管の働きが悪いと、中耳の圧が下がり、鼓膜がへこむことがある。',
        'そして、鼓膜のへこんだポケットから、真珠腫が生じうる。……あの真珠竜の巣も、耳管の不調から始まったのかもしれんな。',
        'この広場に詰所を作った。セーブの机と、医療材料室の出張所。それに、集落へ戻る「伝声管の道」もつないでおいた。',
      ],
    });
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        // 台帳 MED-ET-03（等級A）
        '耳管機能障害：耳管が中耳の圧をそろえられない、または分泌物を運べない状態。続くと、中耳の陰圧・滲出性中耳炎・鼓膜の陥凹・伝音難聴につながりうるとされます。',
        // 台帳 MED-CHO-03（等級A）
        '後天性の真珠腫の一つは、鼓膜のへこんだポケットに角化物がたまって生じます。',
        '※この2つは別々の説明です。2つをつなげて「真珠竜の巣は耳管の不調から始まった」とするのは物語の演出で、資料どうしのつながりは確かめていません。このゲームは医師の監修を受けていません。出典：StatPearls「Eustachian Tube Dysfunction」「Eustachian Tube Physiology and Dysfunction」、後天性真珠腫の総説（PMC4381684）',
      ],
    });
    bus.emit('dialog', {
      speaker: 'ヒビキ',
      lines: ['広場の3つの門……前は鼻の奥、下は中咽頭、上は頭蓋底へ続いているみたい。どれも、今は固く閉じている。'],
      onClose: () => {
        bus.emit('toast', { text: `第3章 クリア！ 称号「${CH3_CLEAR_REWARD.title}」・研究費${CH3_CLEAR_REWARD.money}`, kind: 'good' });
        bus.emit('hud');
        void this.save(false);
      },
    });
  }

  /** 番人に初めて会ったときの医学メモ（等級Aだけ：台帳 MED-NP-03） */
  private adenoidMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        'アデノイドは、上咽頭の天井と後ろの壁にあるリンパ組織です。耳管の開口部の近くまで広がることがあります。',
        '※番人の姿・顔・大きくなる速さは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Anatomy, Head and Neck: Adenoids」「Adenoid Hypertrophy」',
      ],
    });
  }

  /** 耳の詰まりの医学メモ（等級Aだけ：台帳 MED-NP-04） */
  private clogMemo(): void {
    ear().flags.clogMemo = true;
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '肥大したアデノイドは耳管をふさぎ、耳管機能障害の症状や、中耳炎のくり返しにつながりうるとされます。鼻づまり・いびき・口呼吸の原因にもなります。',
        '※「耳の詰まり」で動きが遅くなる・画面の端がにじむのは演出で、実際の症状の強さを表すものではありません。このゲームは医師の監修を受けていません。出典：StatPearls「Adenoid Hypertrophy」「Adenoiditis」',
      ],
    });
  }

  /** 上咽頭の行き来（陰のくぼみ・伝声管の道）、くぼみの箱、詰所、初めての医学メモ */
  private checkNasopharynx(): void {
    const p = this.player;
    if (!p.active || this.dead) return;
    const e = ear();
    const near = (t: { tx: number; ty: number }, r: number) => Phaser.Math.Distance.Between(p.x, p.y, t.tx * TILE + 8, t.ty * TILE + 8) < r;
    const go = (t: { tx: number; ty: number }, toast?: string) => {
      this.teleport(t.tx, t.ty);
      this.cameras.main.flash(200, 240, 210, 220);
      if (toast) bus.emit('toast', { text: toast, kind: 'info' });
    };
    // 集落の伝声管（第3章クリアのあと）
    if (this.areaId === 'village') {
      if (e.flags.chapter3Clear && near(NP.villagePipe, 10)) go(NP.pipeArrive, '伝声管の道を通って、上咽頭の詰所へ');
      return;
    }
    if (p.y < NP.ridgeTop * TILE) return;
    // 初めて上咽頭に来たとき（台帳 MED-NP-01・MED-NP-02）
    if (!e.flags.npMemo && this.areaId === 'np_ridge') {
      e.flags.npMemo = true;
      this.time.delayedCall(500, () =>
        bus.emit('dialog', {
          speaker: '医学メモ',
          lines: [
            '上咽頭は咽頭のいちばん上の部分です。上は頭蓋底、下は軟口蓋、前は鼻腔。鼻腔と中咽頭をつなぎ、耳管の開口部とアデノイドがあります。',
            '耳管の開口部のすぐ後ろには、耳管の軟骨部の端の盛り上がり（耳管隆起）があり、その上後方にローゼンミュラー窩があります。',
            '※尾根・広場・門の形と向き、「陰のくぼみ」という名前は演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Anatomy, Head and Neck, Nasopharynx」、Radiopaedia「Nasopharynx」「Fossa of Rosenmüller」',
          ],
        }),
      );
    }
    if (near(NP.hole, 10)) return go(NP.recessArrive, '尾根の裏の陰へ、もぐりこんだ');
    if (near(NP.recessExit, 9)) return go(NP.holeReturn);
    if (!e.flags.npChest && near(NP.chest, 20)) {
      e.flags.npChest = true;
      this.npChestImg?.setTexture('nook_chest1');
      for (let i = 0; i < 3; i++) this.gainMaterial('m_drop', NP.chest.tx * TILE + 8 + (i - 1) * 10, NP.chest.ty * TILE + 14);
      e.money += 500;
      this.popNumber(NP.chest.tx * TILE + 8, NP.chest.ty * TILE - 6, '研究費+500', '#ffd76a');
      bus.emit('toast', { text: '陰の箱を開けた！ しずく×3・研究費500', kind: 'good' });
      bus.emit('hud');
      void this.save(false);
    }
    if (!e.flags.adenoidDefeated) return;
    // 詰所（拠点）
    if (near(NP.pipe, 10)) return go(NP.villageReturn, '伝声管の道を通って、コンカの集落へ');
    if (near(NP.desk, 20)) {
      if (!this.atNpDesk) {
        this.atNpDesk = true;
        e.hp = derived().maxHp;
        e.sp = derived().maxSp;
        void this.save(true);
        bus.emit('hud');
      }
    } else if (!near(NP.desk, 36)) this.atNpDesk = false;
    if (near(NP.outpost, 20)) {
      if (!this.atNpOutpost) {
        this.atNpOutpost = true;
        bus.emit('shop', { kind: 'shop' });
      }
    } else if (!near(NP.outpost, 36)) this.atNpOutpost = false;
  }

  // ---------------- 鼻腔（v0.6.0：設計レビュー94 §3） ----------------

  /** 腫れる鼻甲介・涙の泉・赤い網・閉じた扉・鼻の穴の明かり・集落の「鼻の入口への道」 */
  private setupNose(): void {
    const e = ear();
    // 腫れる鼻甲介（段ごと・左右ごと）。通り道をふさぐ見えない壁と、腫れた粘膜の絵
    NOSE.tiers.forEach((t, ti) => {
      for (const sd of NOSE.sides) {
        const row = swellRow(t);
        const x0 = sd.pass[0] * TILE;
        const w = (sd.pass[1] - sd.pass[0] + 1) * TILE;
        const cy = row * TILE + 8;
        const zone = this.add.zone(x0 + w / 2, cy, w, TILE - 2);
        this.physics.add.existing(zone, true);
        (zone.body as Phaser.Physics.Arcade.StaticBody).enable = false;
        this.physics.add.collider(this.player, zone);
        const g = this.add.graphics().setDepth(cy + 6).setAlpha(0);
        // 腫れた粘膜：外側の壁（鼻甲介の側）から伸びるふくらみ
        for (let k = 0; k < sd.pass[1] - sd.pass[0] + 1; k++) {
          const x = x0 + k * TILE + 8;
          g.fillStyle(0xb85060, 1).fillEllipse(x, cy + 2, TILE + 6, TILE + 2);
          g.fillStyle(0xe88890, 1).fillEllipse(x - 1, cy, TILE - 2, TILE - 6);
          g.fillStyle(0xffc8cc, 0.8).fillEllipse(x - 3, cy - 3, 5, 3);
        }
        this.turbSwells.push({ tier: ti, side: sd.id, level: 0, zone, g });
      }
    });
    // 涙の泉（下鼻道の奥：鼻涙管の出口。MED-NOSE-02 の演出）
    const inf = NOSE.tiers[0];
    for (const sd of NOSE.sides) {
      const x = sd.meatus * TILE + 8;
      const y = (inf.y0 + 2) * TILE + 8;
      const g = this.add.graphics().setDepth(y - 6);
      g.fillStyle(0x3a8ad0, 0.9).fillEllipse(x, y, 14, 10);
      g.fillStyle(0x9ad8ff, 0.9).fillEllipse(x - 1, y - 1, 9, 5);
      g.fillStyle(0xffffff, 0.9).fillRect(x - 3, y - 3, 2, 1);
    }
    // 中鼻道・上鼻道の奥の閉じた扉（第5章で開く）
    for (const t of [NOSE.tiers[1], NOSE.tiers[2]]) {
      for (const sd of NOSE.sides) this.add.image(sd.meatus * TILE + 8, (t.y0 + 1) * TILE + 8, 'nsg_door').setTint(0xf0b8c8).setDepth((t.y0 + 1) * TILE + 8);
    }
    // 鼻中隔の前の赤い網（キーゼルバッハ部位：MED-NOSE-04。触れても何も起きない。静かに見せるだけ）
    const net = this.add.graphics().setDepth(NOSE.redNet.y0 * TILE);
    net.lineStyle(1, 0xd83040, 0.85);
    const nx0 = NOSE.redNet.x[0] * TILE;
    const nx1 = (NOSE.redNet.x[1] + 1) * TILE;
    for (let y = NOSE.redNet.y0 * TILE + 3; y < (NOSE.redNet.y1 + 1) * TILE; y += 6) {
      net.beginPath();
      for (let x = nx0 + 2; x <= nx1 - 2; x += 4) {
        const yy = y + ((x / 4) % 2 === 0 ? 0 : 3);
        if (x === nx0 + 2) net.moveTo(x, yy);
        else net.lineTo(x, yy);
      }
      net.strokePath();
    }
    // 鼻の穴の明かり（外の光）
    for (const n of NOSE.nostrils) {
      const g = this.add.graphics().setDepth(n.ty * TILE - 2);
      g.fillStyle(0xfff4d0, 0.85).fillEllipse(n.tx * TILE + 8, (n.ty - 1) * TILE + 10, 30, 14);
      g.fillStyle(0xffffff, 0.9).fillEllipse(n.tx * TILE + 8, (n.ty - 1) * TILE + 10, 16, 7);
    }
    // 集落の「鼻の入口への道」（鼻の穴から一度出たあと）
    this.noseRoadImg = this.add
      .image(NOSE.villageRoad.tx * TILE + 8, NOSE.villageRoad.ty * TILE + 4, 'np_pipe')
      .setTint(0xffb8c8)
      .setDepth(NOSE.villageRoad.ty * TILE + 8)
      .setVisible(!!e.flags.noseExit);
    if (e.flags.adenoidDefeated) this.openNoseGate();
    // 共通の出口の前：上の出口（副鼻腔へ。第5章）。鼻茸の房を倒すと開いた見た目（v0.6.1）
    this.omcExitImg = this.add
      .image(OMC.exit.tx * TILE + 8, OMC.exit.ty * TILE + 8, 'nsg_door')
      .setTint(0xf0b8c8)
      .setDepth(OMC.exit.ty * TILE + 8)
      .setAlpha(e.flags.polypDefeated ? 0.35 : 1);
  }

  /** 広場の前の門（後鼻孔）が開いた見た目にする */
  private openNoseGate(): void {
    const i = NP.gates.findIndex((g) => g.id === 'nose');
    this.npGateImgs[i]?.setAlpha(0.35);
  }

  /** 鼻甲介の腫れ：その段・その側にアレルゲンが残っていると腫れ、いなくなると縮む */
  private updateNose(dt: number): void {
    if (!this.turbSwells.length) return;
    const counts = new Map<string, number>();
    for (const s of this.aliveEnemies()) {
      const st = s.getData('st') as EnemyState;
      if (!ALLERGEN_KINDS.has(st.def.kind)) continue;
      const ti = noseTierAt(Math.floor(s.y / TILE), NOSE.tiers);
      if (ti < 0) continue;
      const k = `${ti}${noseSideAt(s.x, TILE)}`;
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    const e = ear();
    const p = this.player;
    for (const w of this.turbSwells) {
      const before = isSwollen(w.level);
      w.level = stepSwell(w.level, dt, counts.get(`${w.tier}${w.side}`) ?? 0);
      let solid = isSwollen(w.level);
      const body = w.zone.body as Phaser.Physics.Arcade.StaticBody;
      // 主人公が腫れる場所に重なっているときは、ふさがない（閉じ込めない）
      if (solid && !body.enable) {
        const pb = p.body as Body;
        const zx = w.zone.x - w.zone.width / 2;
        const zy = w.zone.y - w.zone.height / 2;
        const over = pb.right > zx && pb.left < zx + w.zone.width && pb.bottom > zy && pb.top < zy + w.zone.height;
        if (over) solid = false;
      }
      body.enable = solid;
      w.g.setAlpha(Math.min(1, w.level * 1.4));
      const here = this.areaId === `nose_${NOSE.tiers[w.tier].id}`;
      // 初めて「腫れてふさがった鼻甲介」を見たとき（腫れたのが来る前でも）
      if (solid && here && !e.flags.swellMemo) {
        e.flags.swellMemo = true;
        bus.emit('toast', { text: '鼻甲介が腫れて、道がふさがった！ 近くの花粉・ダニのかけらを倒そう', kind: 'warn' });
        this.time.delayedCall(500, () => this.swellMemo());
      }
      if (!solid && before && here && !e.flags.shrinkHint) {
        e.flags.shrinkHint = true;
        bus.emit('toast', { text: '鼻甲介が縮んで、通れるようになった', kind: 'good' });
      }
    }
  }

  /** ダニのかけらが、小さな2つに分かれる */
  private splitMite(x: number, y: number): void {
    for (const dx of [-10, 10]) {
      const gi = this.nextNoseGi++;
      this.spawnGroup(gi, { kind: 'mite_s', tx: Math.floor((x + dx) / TILE), ty: Math.floor(y / TILE), zone: -1 }, 1);
      const m = this.aliveEnemies().find((s) => (s.getData('st') as EnemyState).group === gi);
      if (m) m.setPosition(x + dx, y);
    }
  }

  /** 鼻腔の行き来（広場の前の門・後鼻孔・鼻の穴・集落の道）、涙の泉、初めての医学メモ */
  private checkNose(): void {
    const p = this.player;
    if (!p.active || this.dead) return;
    const e = ear();
    const near = (t: { tx: number; ty: number }, r: number) => Phaser.Math.Distance.Between(p.x, p.y, t.tx * TILE + 8, t.ty * TILE + 8) < r;
    const go = (t: { tx: number; ty: number }, toast?: string) => {
      this.teleport(t.tx, t.ty);
      this.cameras.main.flash(200, 250, 225, 225);
      if (toast) bus.emit('toast', { text: toast, kind: 'info' });
    };
    // 広場の前の門（後鼻孔）：番人を倒したあと
    if (this.areaId === 'np_plaza') {
      if (this.askedAt === 'noseGate' && !near(NOSE.plazaGate, 28)) this.askedAt = null;
      if (e.flags.adenoidDefeated && near(NOSE.plazaGate, 14)) {
        this.ask('noseGate', '鼻の奥（後鼻孔）へ進む？ ── 第2部 鼻', ['はい', 'まだ'], (i) => {
          if (i !== 0) return;
          go(NOSE.arrive, '後鼻孔をくぐって、鼻の奥へ');
          if (!e.flags.noseMemo) {
            e.flags.noseMemo = true;
            this.time.delayedCall(600, () => this.noseMemo());
          }
        });
      }
      return;
    }
    // 集落の「鼻の入口への道」
    if (this.areaId === 'village') {
      if (e.flags.noseExit && near(NOSE.villageRoad, 10)) go(NOSE.frontArrive, '鼻の入口への道を通って、鼻の穴から中へ');
      return;
    }
    if (p.y < NOSE.top * TILE) return;
    if (this.checkOmc(near, go)) return; // 中鼻道の奥の扉・共通の出口の前（v0.6.1）
    if (this.areaId === 'nose_omc') return;
    if (near(NOSE.back, 9)) return go(NOSE.plazaReturn, '上咽頭の広場へ戻った');
    for (const n of NOSE.nostrils) {
      if (!near(n, 9)) continue;
      const first = !e.flags.noseExit;
      e.flags.noseExit = true;
      this.noseRoadImg?.setVisible(true);
      go(NOSE.villageArrive, first ? '鼻の穴から外へ出たら……コンカの集落に着いた！（集落の右上に「鼻の入口への道」ができた）' : '鼻の穴から外へ。コンカの集落に着いた');
      return;
    }
    // 涙の泉（下鼻道の奥）：HP・処置ポイントが回復する（セーブはしない）
    for (const sd of NOSE.sides) {
      const spring = { tx: sd.meatus, ty: NOSE.tiers[0].y0 + 2 };
      if (near(spring, 20) && this.time.now >= this.springReadyAt) {
        this.springReadyAt = this.time.now + NOSE_FX.springCooldownSec * 1000;
        const d = derived();
        if (e.hp < d.maxHp || e.sp < d.maxSp) {
          e.hp = d.maxHp;
          e.sp = d.maxSp;
          this.puff(spring.tx * TILE + 8, spring.ty * TILE + 8, 0x9ad8ff);
          bus.emit('toast', { text: '涙の泉で、ひと息ついた（HP・処置ポイントが回復）', kind: 'good' });
          bus.emit('hud');
        }
      }
    }
    // 鼻甲介の段に初めて来たとき（MED-NOSE-02）
    if (this.areaId.startsWith('nose_') && this.areaId !== 'nose_choana' && !e.flags.turbinateMemo) {
      e.flags.turbinateMemo = true;
      this.time.delayedCall(400, () => this.turbinateMemo());
    }
    // 赤い網（MED-NOSE-04）・副鼻腔の扉（MED-SIN-01〜03）の医学メモ
    const red = TYMP_SIGNS.filter((v) => v.id.startsWith('nose_red'));
    if (!e.flags.redNetMemo && red.some((v) => near(v, 22))) {
      e.flags.redNetMemo = true;
      this.time.delayedCall(300, () => this.redNetMemo());
    }
    const omc = TYMP_SIGNS.filter((v) => v.id.startsWith('nose_omc'));
    if (!e.flags.sinusDoorMemo && omc.some((v) => near(v, 22))) {
      e.flags.sinusDoorMemo = true;
      this.time.delayedCall(300, () => this.sinusDoorMemo());
    }
  }

  /** 鼻腔に初めて入ったとき（台帳 MED-NOSE-01） */
  private noseMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '鼻腔は、前は外鼻孔、後ろは後鼻孔で上咽頭とつながっています。鼻中隔で左右2つに分かれています。',
        '※地図の上を前（鼻の穴）、下を後ろ（後鼻孔）にしたのは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Anatomy, Head and Neck, Nasal Cavity」',
      ],
    });
  }

  /** 鼻甲介の段（台帳 MED-NOSE-02） */
  private turbinateMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '鼻腔の外側の壁には、上・中・下の3対の鼻甲介があります。それぞれの下に鼻道があり、副鼻腔などの出口が開きます。下鼻道には鼻涙管（涙の通り道）が開きます。',
        '※本当の鼻甲介は上・中・下に重なっています。奥から順に並べたのと、「涙の泉」で回復するのは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Anatomy, Head and Neck, Nasal Concha」「Nose Paranasal Sinuses」',
      ],
    });
  }

  /** 鼻甲介が初めて腫れたとき（台帳 MED-NOSE-03・MED-RHI-01・MED-RHI-02） */
  private swellMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '鼻は吸った空気を温め、湿らせ、細かいちりを取り除きます。線毛は、とらえたちりを上咽頭の方へ運びます。鼻甲介は腫れたり縮んだりして空気の流れを調節し、アレルギーやかぜで腫れると鼻づまりになります。',
        'アレルギー性鼻炎は、吸い込んだアレルゲン（花粉・ダニなど）に対する、IgE がかかわる反応です。くしゃみ・水っぽい鼻水・鼻づまり・かゆみが出ます。',
        '※腫れる速さ・道がふさがる形・くしゃみで動けないのは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Anatomy, Head and Neck, Nasal Cavity」「Nasal Concha」「Allergic Rhinitis」「Type I Hypersensitivity Reaction」',
      ],
    });
  }

  /** 赤い網（台帳 MED-NOSE-04） */
  private redNetMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        'キーゼルバッハ部位：鼻中隔の前下部の、いくつかの動脈の枝が集まる所です。前からの鼻出血の約9割がここから起こります。粘膜が薄く、乾燥や刺激に弱い所です。',
        '※赤い網の見た目は演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Epistaxis」',
      ],
    });
  }

  /** 副鼻腔の扉（台帳 MED-SIN-01〜03） */
  private sinusDoorMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '副鼻腔は、上顎洞・篩骨洞・前頭洞・蝶形骨洞の4対です。いちばん大きいのは上顎洞です。',
        '中鼻道には前頭洞・前篩骨洞・上顎洞が、上鼻道には後篩骨洞が開きます。蝶形骨洞は上鼻甲介の上後方（蝶篩陥凹）に開きます。中鼻甲介の外側の、流れが集まる通り道を ostiomeatal complex と呼びます。',
        '※扉は演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Nose Paranasal Sinuses」「Nose Sinuses」「Nasal Cavity」、Radiopaedia「Ostiomeatal complex」',
      ],
    });
  }

  /** ライノを初めて倒したとき（台帳 MED-RHI-03） */
  private rhinoMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '急性副鼻腔炎の原因でいちばん多いのはウイルス（ライノウイルスなど）です。細菌では、肺炎球菌・インフルエンザ菌・モラクセラが多いとされます。',
        '※敵の姿・強さは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Acute Sinusitis」',
      ],
    });
  }

  // ---------------- 鼻茸の房（v0.6.1：設計レビュー96） ----------------

  private polypRoot(): Sprite | null {
    return this.aliveEnemies().find((s) => (s.getData('st') as EnemyState).def.polyp === 'root') ?? null;
  }

  private grapeSprite(i: number): Sprite | null {
    return this.aliveEnemies().find((s) => (s.getData('st') as EnemyState).group === POLYP_GI0 + i) ?? null;
  }

  private grapesAlive(): number {
    let n = 0;
    for (let i = 0; i < POLYP.grapes; i++) if (this.grapeSprite(i)) n++;
    return n;
  }

  /** 根元が出るたびに：房を5つ全部つけ直し、しずくを消す（倒れて戻ったときも） */
  private resetPolyp(root: Sprite): void {
    for (let i = 0; i < POLYP.grapes; i++) {
      this.grapeSprite(i)?.destroy();
      this.spawnGrape(root, i);
    }
    this.polypFx.regrowT = POLYP.regrowSec;
    this.polypFx.dripT = POLYP.dripEvery;
    this.clearPolypFx();
  }

  private spawnGrape(root: Sprite, i: number): void {
    const [dx, dy] = POLYP.slots[i];
    const x = root.x + dx;
    const y = root.y + dy;
    this.spawnGroup(POLYP_GI0 + i, { kind: 'polyp', tx: Math.floor(x / TILE), ty: Math.floor(y / TILE), zone: -1 }, 1);
    this.grapeSprite(i)?.setPosition(x, y);
  }

  /** 房が戻る・しずくが落ちる・ぬれた所で遅くなる */
  private updatePolyp(root: Sprite, dt: number): void {
    if (this.dead || this.areaId !== 'nose_omc') return;
    const e = ear();
    const fx = this.polypFx;
    if (!e.flags.polypSeen) {
      e.flags.polypSeen = true;
      bus.emit('toast', { text: '出口をふさぐ、垂れ下がった房……鼻茸の房だ！', kind: 'warn' });
      this.time.delayedCall(600, () => this.polypMemo());
    }
    // 房が1つずつ戻る
    const alive = Array.from({ length: POLYP.grapes }, (_, i) => !!this.grapeSprite(i));
    const r = stepRegrow(fx.regrowT, dt, alive.filter(Boolean).length);
    fx.regrowT = r.t;
    if (r.grow) {
      const i = firstEmptySlot(alive);
      if (i >= 0) {
        this.spawnGrape(root, i);
        const g = this.grapeSprite(i);
        if (g) this.puff(g.x, g.y, 0xf0e0d0);
      }
    }
    // しずく：前触れの輪 → 落ちる → ぬれた所
    fx.dripT -= dt;
    if (fx.dripT <= 0) {
      fx.dripT = POLYP.dripEvery;
      for (let k = 0; k < POLYP.dripCount; k++) {
        const x = Phaser.Math.Clamp(this.player.x + (Math.random() - 0.5) * 2 * POLYP.dripSpread, 3 * TILE, 17 * TILE);
        const y = Phaser.Math.Clamp(this.player.y + (Math.random() - 0.5) * 2 * POLYP.dripSpread, (OMC.top + 4) * TILE, (OMC.bottom - 2) * TILE);
        const g = this.add.graphics().setDepth(3);
        g.lineStyle(2, 0xff7080, 0.8).strokeCircle(x, y, POLYP.dripRadius);
        g.fillStyle(0xff7080, 0.15).fillCircle(x, y, POLYP.dripRadius);
        fx.drips.push({ x, y, t: POLYP.dripWindup, g });
      }
    }
    for (const d of [...fx.drips]) {
      d.t -= dt;
      if (d.t > 0) continue;
      d.g.destroy();
      fx.drips.splice(fx.drips.indexOf(d), 1);
      this.puff(d.x, d.y - 4, 0xe8f0ff);
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, d.x, d.y) <= POLYP.dripRadius && this.invuln <= 0) {
        this.hurtPlayer(contactDamage(POLYP.dripAtk, derived().res));
      }
      const w = this.add.graphics().setDepth(2);
      w.fillStyle(0xd0e8f8, 0.45).fillEllipse(d.x, d.y, POLYP.dripRadius * 2.2, POLYP.dripRadius * 1.4);
      fx.wets.push({ x: d.x, y: d.y, t: POLYP.wetSec, g: w });
    }
    for (const w of [...fx.wets]) {
      w.t -= dt;
      if (w.t <= 0) {
        w.g.destroy();
        fx.wets.splice(fx.wets.indexOf(w), 1);
        continue;
      }
      w.g.setAlpha(Math.min(1, w.t));
      if (Math.abs(this.player.x - w.x) < POLYP.dripRadius * 1.1 && Math.abs(this.player.y - w.y) < POLYP.dripRadius * 0.7) {
        this.slowUntil = Math.max(this.slowUntil, this.time.now + 120);
        this.slowMul = POLYP.wetSlowMul;
      }
    }
  }

  private clearPolypFx(): void {
    for (const d of this.polypFx.drips) d.g.destroy();
    for (const w of this.polypFx.wets) w.g.destroy();
    this.polypFx.drips = [];
    this.polypFx.wets = [];
  }

  /** 根元を倒したとき：房が消え、副鼻腔への出口が見える → 第4章クリア */
  private defeatPolyp(st: EnemyState): void {
    for (let i = 0; i < POLYP.grapes; i++) {
      const g = this.grapeSprite(i);
      if (g) {
        this.puff(g.x, g.y, 0xffffff);
        g.destroy();
      }
    }
    this.clearPolypFx();
    this.groupSpawn.delete(st.group);
    this.groupsDead.delete(st.group);
    const e = ear();
    e.flags.polypDefeated = true;
    this.omcExitImg?.setAlpha(0.35);
    this.cameras.main.shake(260, 0.005);
    this.time.delayedCall(900, () => this.clearChapter4());
  }

  /** 第4章クリア：称号・ご褒美、教授の話（台帳のまま。治療は書かない） */
  private clearChapter4(): void {
    const e = ear();
    if (e.flags.chapter4Clear) return;
    e.flags.chapter4Clear = true;
    this.cameras.main.flash(500, 255, 240, 236);
    const titles = store.data!.series.titles;
    if (!titles.includes(CH4_CLEAR_REWARD.title)) titles.push(CH4_CLEAR_REWARD.title);
    e.money += CH4_CLEAR_REWARD.money;
    bus.emit('questExp', { amount: CH4_CLEAR_REWARD.exp });
    bus.emit('dialog', { speaker: 'ヒビキ', lines: ['房が取れて、根元も引っ込んだ。上の出口の奥から、ひんやりした空気が流れてくる……副鼻腔だ。'] });
    bus.emit('dialog', {
      speaker: '教授（伝声管）',
      lines: ['見事だ。中鼻道の奥、副鼻腔の流れが集まる通り道を開いたな。', 'この先は副鼻腔。上顎洞・篩骨洞・前頭洞・蝶形骨洞……入り組んだ洞窟だ。準備ができたら、また伝えよう。'],
    });
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        // 台帳 MED-SIN-03（等級A）
        '中鼻甲介の外側には、上顎洞・前篩骨洞・前頭洞の流れが集まる通り道（ostiomeatal complex）があります。',
        '※房が出口をふさぐ形・部屋の形は演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Nose Paranasal Sinuses」、Radiopaedia「Ostiomeatal complex」',
      ],
      onClose: () => {
        bus.emit('toast', { text: `第4章 クリア！ 称号「${CH4_CLEAR_REWARD.title}」・研究費${CH4_CLEAR_REWARD.money}`, kind: 'good' });
        bus.emit('hud');
        void this.save(false);
      },
    });
  }

  /** 鼻茸の房に初めて会ったとき（台帳 MED-RHI-04） */
  private polypMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '鼻茸は、鼻・副鼻腔の粘膜の、良性の炎症性の増殖です。慢性副鼻腔炎に多く、鼻づまり・においの低下などが起こります。',
        '※房が伸びる速さ・しずく・吸引に弱いのは演出で、実際の育ち方や治療を表すものではありません。このゲームは医師の監修を受けていません。出典：StatPearls「Nasal Polyps」',
      ],
    });
  }

  /** 中鼻道の奥の扉 ⇔ 共通の出口の前 */
  private checkOmc(near: (t: { tx: number; ty: number }, r: number) => boolean, go: (t: { tx: number; ty: number }, toast?: string) => void): boolean {
    for (let i = 0; i < OMC.doors.length; i++) {
      if (!near(OMC.doors[i], 9)) continue;
      this.omcFrom = i;
      go(OMC.arrive, ear().flags.polypDefeated ? '共通の出口の前へ' : '中鼻道の奥の扉を押し開けた……');
      return true;
    }
    if (this.areaId === 'nose_omc' && near(OMC.back, 9)) {
      go(OMC.returns[this.omcFrom], '中鼻道へ戻った');
      return true;
    }
    return false;
  }

  // ---------------- 副鼻腔（v0.6.2：設計レビュー98） ----------------

  /** 崩せる仕切り・紙の板・壁のふくらみ・閉じた扉・前頭洞の箱 */
  private setupSinus(): void {
    const e = ear();
    const at = (t: { tx: number; ty: number }) => [t.tx * TILE + 8, t.ty * TILE + 8] as const;
    for (const sp of SINUS.septa) if (!e.flags[sp.id]) this.addBoneWall(sp.id, sp.tx, sp.ty, SINUS.septumHp);
    // 紙の板（眼窩との境の薄い骨の板）：迷路の左の外壁に、淡い色の薄い板の模様
    const paper = this.add.graphics().setDepth(SINUS.mazeTop * TILE);
    const x0 = SINUS.paperX * TILE;
    paper.fillStyle(0xf4ead0, 0.55).fillRect(x0 + 9, (SINUS.mazeTop + 1) * TILE, 5, 18 * TILE);
    paper.lineStyle(1, 0xc8b890, 0.8);
    for (let y = (SINUS.mazeTop + 1) * TILE + 6; y < (SINUS.mazeTop + 19) * TILE; y += 12) paper.lineBetween(x0 + 9, y, x0 + 14, y + 3);
    // 蝶形骨洞の壁のふくらみ：視神経（黄）・内頸動脈（赤く脈打つ）
    const [opt, ica] = SINUS.noCarve;
    const og = this.add.graphics().setDepth(opt.y + 4);
    og.fillStyle(0xe8d070, 0.95).fillEllipse(opt.x, opt.y + 4, 56, 14);
    og.fillStyle(0xfff0b0, 0.9).fillEllipse(opt.x - 6, opt.y + 2, 30, 5);
    const ig = this.add.graphics().setDepth(ica.y + 4);
    ig.fillStyle(0xc83040, 0.95).fillEllipse(ica.x + 2, ica.y, 14, 60);
    ig.fillStyle(0xf07080, 0.9).fillEllipse(ica.x, ica.y - 4, 5, 34);
    this.tweens.add({ targets: ig, alpha: 0.6, duration: 450, yoyo: true, repeat: -1 });
    // 削る処置が使えない範囲のうっすらした輪
    for (const z of SINUS.noCarve) this.noCarveRings.push(this.add.graphics().setDepth(2).lineStyle(1, z.id === 'optic' ? 0xe8d070 : 0xf07080, 0.35).strokeCircle(z.x, z.y, z.r).setVisible(false));
    // 上顎洞への扉（v0.6.3 で開いた：少し透ける）・下垂体への閉じた扉（脳神経外科の予告）
    this.add.image(...at(SINUS.maxDoor), 'nsg_door').setTint(0xf0c8b8).setAlpha(0.55).setDepth(SINUS.maxDoor.ty * TILE + 8);
    this.maxLiquid = this.add.graphics().setDepth(2); // 上顎洞の液（毎フレーム描き直す）
    this.add.image(...at(SINUS.pituitaryDoor), 'nsg_door').setDepth(SINUS.pituitaryDoor.ty * TILE + 8);
    this.frontalChestImg = this.add.image(...at(SINUS.frontalChest), e.flags.frontalChest ? 'nook_chest1' : 'nook_chest0').setDepth(SINUS.frontalChest.ty * TILE + 8);
  }

  /** 迷路の左の外壁（紙の板）を削ろうとしたら知らせる（何も起きない） */
  private paperPlateCheck(x: number, y: number): void {
    if (this.areaId !== 'ethmoid') return;
    if (x > (SINUS.paperX + 1) * TILE + 4) return;
    if (y < (SINUS.mazeTop + 1) * TILE || y > (SINUS.mazeTop + 19) * TILE) return;
    if (this.time.now < this.sinusHintAt) return;
    this.sinusHintAt = this.time.now + 2500;
    bus.emit('toast', { text: '左の壁は眼窩との境の薄い骨の板（紙様板）。ここは削らない', kind: 'warn' });
  }

  /** カビの胞子が倒れたあとの胞子の雲（入ると遅くなる。演出） */
  private sporeCloud(x: number, y: number): void {
    const g = this.add.graphics().setDepth(y + 10);
    g.fillStyle(0xb8d090, 0.35).fillCircle(x, y, 22);
    g.fillStyle(0xe0f0c0, 0.35).fillCircle(x - 6, y - 4, 10);
    this.sporeClouds.push({ x, y, t: 4, g });
    if (!ear().flags.sporeMemo) {
      ear().flags.sporeMemo = true;
      this.time.delayedCall(400, () => this.sporeMemo());
    }
  }

  private updateSinus(dt: number): void {
    for (const r of this.noCarveRings) r.setVisible(this.areaId === 'sphenoid');
    for (const c of [...this.sporeClouds]) {
      c.t -= dt;
      if (c.t <= 0) {
        c.g.destroy();
        this.sporeClouds.splice(this.sporeClouds.indexOf(c), 1);
        continue;
      }
      c.g.setAlpha(Math.min(1, c.t));
      if (Math.hypot(this.player.x - c.x, this.player.y - c.y) < 22) {
        this.slowUntil = Math.max(this.slowUntil, this.time.now + 120);
        this.slowMul = 0.7;
      }
    }
  }

  /** 副鼻腔の行き来（共通の出口の前 ⇔ 分かれ道、迷路 ⇔ 前頭洞・蝶形骨洞）、前頭洞の箱、初めての医学メモ */
  private checkSinus(): void {
    const p = this.player;
    if (!p.active || this.dead) return;
    const e = ear();
    const near = (t: { tx: number; ty: number }, r: number) => Phaser.Math.Distance.Between(p.x, p.y, t.tx * TILE + 8, t.ty * TILE + 8) < r;
    const go = (t: { tx: number; ty: number }, toast?: string) => {
      this.teleport(t.tx, t.ty);
      this.cameras.main.flash(200, 240, 228, 220);
      if (toast) bus.emit('toast', { text: toast, kind: 'info' });
    };
    const memoOnce = (flag: string, fn: () => void) => {
      if (e.flags[flag]) return;
      e.flags[flag] = true;
      this.time.delayedCall(500, fn);
    };
    // 共通の出口の前の上の出口（第4章クリアのあと）
    if (this.areaId === 'nose_omc') {
      if (e.flags.polypDefeated && near({ tx: OMC.exit.tx, ty: OMC.exit.ty + 1 }, 10)) {
        go(SINUS.hubArrive, '上の出口をくぐって、副鼻腔へ');
        memoOnce('sinusHubMemo', () => this.sinusHubMemo());
      }
      return;
    }
    if (p.y < SINUS.hubTop * TILE) return;
    if (near(SINUS.hubBack, 9)) return go(SINUS.omcArrive, '共通の出口の前へ戻った');
    if (near(SINUS.frontalDoor, 9)) {
      go(SINUS.frontalArrive, '細い道（前頭陥凹）を上って、前頭洞へ');
      memoOnce('frontalMemo', () => this.frontalMemo());
      return;
    }
    if (near(SINUS.frontalBack, 9)) return go(SINUS.frontalReturn, '篩骨洞の迷路へ戻った');
    if (near(SINUS.sphenoDoor, 9)) {
      go(SINUS.sphenoArrive, 'いちばん奥の蝶形骨洞へ');
      memoOnce('sphenoMemo', () => this.sphenoMemo());
      return;
    }
    if (near(SINUS.sphenoBack, 9)) return go(SINUS.sphenoReturn, '篩骨洞の迷路へ戻った');
    // 上顎洞の扉 ⇔ 出口の段（v0.6.3）
    if (near(SINUS.maxDoor, 9)) {
      go(MAXILLA.arrive, e.flags.fungusDefeated ? '上顎洞へ' : '上顎洞へ。底に液がたまっている……');
      memoOnce('maxMemo', () => this.maxMemo());
      return;
    }
    if (near(MAXILLA.back, 9)) return go(MAXILLA.hubReturn, '分かれ道へ戻った');
    if (this.areaId === 'ethmoid') memoOnce('ethmoidMemo', () => this.ethmoidMemo());
    if (!e.flags.frontalChest && near(SINUS.frontalChest, 20)) {
      e.flags.frontalChest = true;
      this.frontalChestImg?.setTexture('nook_chest1');
      for (let i = 0; i < 3; i++) this.gainMaterial('m_drop', SINUS.frontalChest.tx * TILE + 8 + (i - 1) * 10, SINUS.frontalChest.ty * TILE + 14);
      e.money += 800;
      this.popNumber(SINUS.frontalChest.tx * TILE + 8, SINUS.frontalChest.ty * TILE - 6, '研究費+800', '#ffd76a');
      bus.emit('toast', { text: '前頭洞の箱を開けた！ しずく×3・研究費800', kind: 'good' });
      bus.emit('hud');
      void this.save(false);
    }
  }

  private sinusHubMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '副鼻腔には、頭を軽くする、吸った空気を温め湿らせる、声を響かせる、衝撃をやわらげて大事な構造を守る、などの働きがあるとされます。',
        '※部屋の形・つながり方は演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Sinus Function and Development」',
      ],
    });
  }

  private ethmoidMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '篩骨洞は、鼻と眼窩の間にある 3〜18個の小さな空気の部屋の集まりです。眼窩とは薄い骨の板（紙様板）で隔てられています。副鼻腔の流れの多くが篩骨洞を通るか、その外側の壁に沿うため、「要（かなめ）」とされます。',
        '※迷路の形と、仕切りを崩せる仕掛けは演出で、手術の説明ではありません。このゲームは医師の監修を受けていません。出典：StatPearls「Sinus Function and Development」、Radiopaedia「Ethmoidal air cells」',
      ],
    });
  }

  private frontalMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '前頭洞は眼窩の上の前頭骨の中にあり、仕切りで左右2つに分かれています。前頭陥凹を通って中鼻道へ流れます。',
        '※細い道の形・流れの速さは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Nose Paranasal Sinuses」「Sinus Function and Development」',
      ],
    });
  }

  private sphenoMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '蝶形骨洞は蝶形骨の体の中にある、いちばん後ろの副鼻腔です。蝶篩陥凹に開きます。近くには下垂体・視神経・内頸動脈・海綿静脈洞があります。',
        '※壁のふくらみの見た目と、近くで削る処置が使えない仕掛けは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Nose Sinuses」、Radiopaedia「Sphenoid sinus」',
      ],
    });
  }

  private sporeMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '副鼻腔の真菌の塊（fungal ball）は、粘膜の外で真菌の菌糸が密に固まったものです。いちばん多いのは上顎洞（約94%）で、原因はアスペルギルス属が多く、免疫が正常な人に起こることが多いとされます。',
        '※敵の姿・胞子の雲は演出です。このゲームは医師の監修を受けていません。出典：Medicina 2019「Invasive and Non-Invasive Fungal Rhinosinusitis」、J Clin Imaging Sci 2016「Sinonasal Fungal Infections and Complications」',
      ],
    });
  }

  // ---------------- 第3部 第6章 中咽頭（v0.7.0：設計レビュー103） ----------------

  private leftChestImg: Phaser.GameObjects.Image | null = null;
  private tonsilBackDoorImg: Phaser.GameObjects.Image | null = null;
  private hypoDoorImg: Phaser.GameObjects.Image | null = null; // 口峡の広間の下の扉（v0.7.2）

  /** 陰窩の穴・扉・箱の見た目 */
  private setupThroat(): void {
    const e = ear();
    const at = (t: { tx: number; ty: number }) => [t.tx * TILE + 8, t.ty * TILE + 8] as const;
    // 陰窩の穴（壁ぎわの暗いくぼみ。演出）
    for (const f of [THROAT.left, THROAT.right]) {
      for (const [x, y] of f.crypts) {
        const g = this.add.graphics().setDepth(2);
        g.fillStyle(0x3a1018, 0.85).fillEllipse(x * TILE + 8, y * TILE + 9, 13, 9);
        g.fillStyle(0xe8e0c8, 0.5).fillCircle(x * TILE + 6, y * TILE + 9, 1.5);
      }
    }
    // 扉：森の入口（開いている：少し透ける）・下咽頭への扉と扁桃の裏への扉（閉じている）
    for (const d of [THROAT.doorL, THROAT.doorR]) this.add.image(...at(d), 'nsg_door').setTint(0xf0a0a0).setAlpha(0.55).setDepth(d.ty * TILE + 8);
    this.hypoDoorImg = this.add.image(...at(THROAT.hypoDoor), 'nsg_door').setTint(0xe08888).setDepth(THROAT.hypoDoor.ty * TILE + 8);
    if (e.flags.ch6Clear) this.hypoDoorImg.setAlpha(0.55); // 第6章クリアで開く（v0.7.2）
    // 扁桃の裏への扉：刺さった骨を倒すと開く（少し透ける：v0.7.1）
    this.tonsilBackDoorImg = this.add.image(...at(THROAT.right.backDoor), 'nsg_door').setTint(0xe08888).setDepth(THROAT.right.backDoor.ty * TILE + 8);
    if (e.flags.boneDefeated) this.tonsilBackDoorImg.setAlpha(0.55);
    this.leftChestImg = this.add.image(...at(THROAT.left.chest), e.flags.tonsilChest ? 'nook_chest1' : 'nook_chest0').setDepth(THROAT.left.chest.ty * TILE + 8);
    if (e.flags.part2Clear) this.openThroatGate();
    this.boneFx.ring = this.add.graphics().setDepth(3);
  }

  /** 広場の下の門が開いた見た目にする */
  private openThroatGate(): void {
    const i = NP.gates.findIndex((g) => g.id === 'throat');
    this.npGateImgs[i]?.setAlpha(0.35);
  }

  private resetThroatFx(): void {
    this.cryptT.clear();
    this.cryptGrains.clear();
    this.boneFx.t = 4;
    this.boneFx.ring?.clear();
  }

  private boneSprite(): Sprite | null {
    return this.aliveEnemies().find((s) => !!(s.getData('st') as EnemyState).def.fishbone) ?? null;
  }

  private memoOnceThroat(flag: string, fn: () => void): void {
    const e = ear();
    if (e.flags[flag]) return;
    e.flags[flag] = true;
    this.time.delayedCall(500, fn);
  }

  /** 広場の下の門・広間・左右の森の行き来、箱、初めての医学メモ */
  private checkThroat(): void {
    const p = this.player;
    if (!p.active || this.dead) return;
    const e = ear();
    const near = (t: { tx: number; ty: number }, r: number) => Phaser.Math.Distance.Between(p.x, p.y, t.tx * TILE + 8, t.ty * TILE + 8) < r;
    const go = (t: { tx: number; ty: number }, toast?: string) => {
      this.teleport(t.tx, t.ty);
      this.cameras.main.flash(200, 250, 220, 220);
      if (toast) bus.emit('toast', { text: toast, kind: 'info' });
    };
    // 広場の下の門：第2部クリアのあと
    if (this.areaId === 'np_plaza') {
      if (this.askedAt === 'throatGate' && !near(THROAT.plazaGate, 28)) this.askedAt = null;
      if (e.flags.part2Clear && near(THROAT.plazaGate, 14)) {
        this.openThroatGate();
        this.ask('throatGate', 'のどの下（中咽頭）へ進む？ ── 第3部 咽喉', ['はい', 'まだ'], (i) => {
          if (i !== 0) return;
          go(THROAT.arrive, '下の門をくぐって、中咽頭へ');
          this.memoOnceThroat('pharynxMemo', () => this.pharynxMemo());
        });
      }
      return;
    }
    if (p.y < THROAT.top * TILE) return;
    if (near(THROAT.back, 9)) return go(THROAT.plazaReturn, '上咽頭の広場へ戻った');
    if (near(THROAT.doorL, 9)) {
      go(THROAT.left.arrive, '左の扁桃の森へ');
      this.memoOnceThroat('tonsilMemo', () => this.tonsilMemo());
      return;
    }
    if (near(THROAT.doorR, 9)) {
      go(THROAT.right.arrive, e.flags.boneDefeated ? '右の扁桃の森へ' : '右の扁桃の森へ。奥に何かが光っている……');
      this.memoOnceThroat('tonsilMemo', () => this.tonsilMemo());
      return;
    }
    // 口峡の広間の下の扉 → 下咽頭の広間（v0.7.2：第6章クリアで開く）
    if (e.flags.ch6Clear && near(THROAT.hypoDoor, 9)) {
      go(LARYNX.hall.arrive, '下の扉をくぐって、下咽頭へ');
      return;
    }
    // 扁桃の裏への扉 ⇔ 部屋（v0.7.1：刺さった骨を倒すと開く）
    if (e.flags.boneDefeated && near(THROAT.right.backDoor, 9)) return go(TONSIL_BACK.arrive, e.flags.ch6Clear ? '扁桃の裏へ' : '扁桃の裏へ。むっとする熱気……');
    if (near(TONSIL_BACK.back, 9)) return go(TONSIL_BACK.forestReturn, '右の扁桃の森へ戻った');
    if (near(THROAT.left.back, 9)) return go(THROAT.hubFromL, '口峡の広間へ戻った');
    if (near(THROAT.right.back, 9)) return go(THROAT.hubFromR, '口峡の広間へ戻った');
    if (!e.flags.tonsilChest && near(THROAT.left.chest, 20)) {
      e.flags.tonsilChest = true;
      this.leftChestImg?.setTexture('nook_chest1');
      const cx = THROAT.left.chest.tx * TILE + 8;
      const cy = THROAT.left.chest.ty * TILE;
      for (let i = 0; i < 4; i++) this.gainMaterial('m_drop', cx + (i - 1.5) * 10, cy + 14);
      e.money += 1200;
      this.popNumber(cx, cy - 6, '研究費+1200', '#ffd76a');
      bus.emit('toast', { text: '左の扁桃の森の箱を開けた！ しずく×4・研究費1200', kind: 'good' });
      bus.emit('hud');
      void this.save(false);
    }
  }

  /** 陰窩の穴から白い粒を出す・刺さった骨を出す・骨の揺れ */
  private updateThroat(dt: number): void {
    const forest = this.areaId === 'tonsil_l' ? THROAT.left : this.areaId === 'tonsil_r' ? THROAT.right : null;
    if (!forest || this.dead) {
      this.boneFx.ring?.clear();
      return;
    }
    const e = ear();
    const alive = new Set(this.aliveEnemies().map((x) => (x.getData('st') as EnemyState).group));
    // 陰窩の穴：近づくと白い粒が出てくる（1つの穴から同時に2つまで。出したあと4秒待つ）
    for (const [x, y] of forest.crypts) {
      const key = `${x},${y}`;
      const left = (this.cryptT.get(key) ?? 0) - dt;
      this.cryptT.set(key, left);
      const mine = (this.cryptGrains.get(key) ?? []).filter((g) => alive.has(g));
      this.cryptGrains.set(key, mine);
      if (left > 0 || mine.length >= 2) continue;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, x * TILE + 8, y * TILE + 8) > 90) continue;
      const gi = this.nextThroatGi++;
      this.spawnGroup(gi, { kind: 'grain', tx: x, ty: y, zone: -1 }, 1);
      mine.push(gi);
      this.cryptT.set(key, 4);
      this.puff(x * TILE + 8, y * TILE + 8, 0xf0ead0);
      this.memoOnceThroat('grainMemo', () => this.grainMemo());
    }
    if (forest !== THROAT.right) return;
    // 刺さった骨：右の森に入ったときに出す（地図の配置には入れない）
    if (!e.flags.boneDefeated && !this.boneSprite()) {
      this.spawnGroup(FISHBONE_GI, { kind: 'fishbone', tx: THROAT.right.bone.tx, ty: THROAT.right.bone.ty, zone: -1 }, 1);
      this.boneFx.t = 4;
    }
    const bone = this.boneSprite();
    const ring = this.boneFx.ring;
    ring?.clear();
    if (!bone) return;
    // 4秒ごとに大きく揺れて、まわり（半径40px）を打つ。前触れ0.8秒の赤い輪
    this.boneFx.t -= dt;
    const R = 40;
    if (this.boneFx.t <= 0.8 && ring) {
      const k = 1 - Math.max(0, this.boneFx.t) / 0.8;
      ring.lineStyle(2, 0xff5040, 0.5 + 0.4 * k).strokeCircle(bone.x, bone.y + 6, R);
      ring.fillStyle(0xff5040, 0.12 * k).fillCircle(bone.x, bone.y + 6, R);
    }
    if (this.boneFx.t <= 0) {
      this.boneFx.t = 4;
      this.cameras.main.shake(120, 0.004);
      this.puff(bone.x, bone.y, 0xfff0d8);
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, bone.x, bone.y + 6) <= R + 6) {
        const st = bone.getData('st') as EnemyState;
        this.hurtPlayer(contactDamage(st.def.atk, derived().res));
      }
    }
  }

  /** 白い粒を倒したあとの、においの雲（入ると遅くなる。胞子の雲と同じ仕組み。演出） */
  private smellCloud(x: number, y: number): void {
    const g = this.add.graphics().setDepth(y + 10);
    g.fillStyle(0xc8c890, 0.3).fillCircle(x, y, 22);
    g.fillStyle(0xe8e8b8, 0.3).fillCircle(x + 5, y - 5, 10);
    this.sporeClouds.push({ x, y, t: 3, g });
  }

  /** 鎖の球菌が、2つの短い鎖に分かれる（演出） */
  private splitChain(x: number, y: number, parentGroup: number): void {
    // 膿の袋が呼んだ鎖から分かれた短い鎖は、呼んだ菌と同じ番号の範囲に入れて「同時に3つまで」に数える（v0.7.1：レポート106）
    const fromAbscess = parentGroup >= ABSCESS_SUMMON_GI0 && parentGroup < ABSCESS_SUMMON_GI0 + 900;
    for (const dx of [-12, 12]) {
      const gi = fromAbscess ? this.nextAbscessGi++ : this.nextThroatGi++;
      this.spawnGroup(gi, { kind: 'chain_s', tx: Math.floor((x + dx) / TILE), ty: Math.floor(y / TILE), zone: -1 }, 1);
      const m = this.aliveEnemies().find((q) => (q.getData('st') as EnemyState).group === gi);
      if (m) m.setPosition(x + dx, y);
    }
  }

  /** 刺さった骨を倒したとき */
  private defeatBone(): void {
    ear().flags.boneDefeated = true;
    this.tonsilBackDoorImg?.setAlpha(0.55); // 扁桃の裏への扉が開く（v0.7.1）
    this.boneFx.ring?.clear();
    this.cameras.main.shake(260, 0.006);
    bus.emit('toast', { text: '刺さった骨が抜け落ちた！ 奥の扁桃の裏への扉が開いた', kind: 'good' });
    this.time.delayedCall(700, () => this.boneMemo());
  }

  private pharynxMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '咽頭は首の中央の、漏斗の形の通り道です。上から上咽頭（後鼻孔の後ろ）・中咽頭（口の奥の後ろ）・下咽頭（喉頭の入口の後ろ）に分かれ、下の端は第6頸椎の高さで、後ろは食道、前は喉頭につながります。食べ物の通り道と空気の通り道を兼ねています。',
        '※地図の形・広さは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Anatomy, Head and Neck, Pharynx」',
      ],
    });
  }

  private tonsilMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '口蓋扁桃・咽頭扁桃（アデノイド）・舌扁桃・耳管扁桃は、のどの入口を輪のように囲むリンパの組織で、ワルダイエル輪と呼ばれます。吸いこんだり飲みこんだりした病原体に最初に応える、守りの最前線です。口蓋扁桃は、のどの奥の左右の、前と後ろの2本の柱（口蓋弓）の間のくぼみにあります。',
        '※森・柱の形・左右の森を上下に並べたのは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Anatomy, Head and Neck, Tonsils」',
      ],
    });
  }

  private grainMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '扁桃結石（tonsillolith）は、扁桃の陰窩（くぼみ）にできる、白っぽく、においのある塊です。細菌と、はがれた細胞などのかすがたまってできます。多くは症状がありませんが、口臭・耳の痛み・何かがつかえた感じの原因になることがあります。',
        '※動く・攻撃する・においの雲で遅くなるのは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Anatomy, Head and Neck, Tonsils」',
      ],
    });
  }

  private chainMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '急性扁桃炎の原因はウイルスが70〜95%で、細菌では化膿レンサ球菌（A群レンサ球菌）が多く、大人の5〜15%、子ども（とくに5〜15歳）の15〜30%とされます。レンサ球菌は、球がつながった鎖のように並んで見える菌です。',
        '※鎖が2つに分かれるのは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Tonsillitis」',
      ],
    });
  }

  private boneMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        'のどの異物でいちばん多いのは魚の骨です。刺さる場所は口蓋扁桃がいちばん多く、舌の付け根・喉頭蓋谷・梨状陥凹などにも刺さります。',
        '※骨が揺れて打つのは演出です。取り方は書きません。このゲームは医師の監修を受けていません。出典：Shishido ほか（PLoS ONE 2021）、日本気管食道科学会会報 72(1)',
      ],
    });
  }

  // ---------------- 第4部 第8章 唾液腺の前半（v0.8.0：設計レビュー111） ----------------

  private neckOutDoorImg: Phaser.GameObjects.Image | null = null;
  private parotidChestImg: Phaser.GameObjects.Image | null = null;

  /** 外への扉・顔面神経の絵・箱 */
  private setupNeck(): void {
    const e = ear();
    const at = (t: { tx: number; ty: number }) => [t.tx * TILE + 8, t.ty * TILE + 8] as const;
    this.neckOutDoorImg = this.add.image(NECK.outDoor.tx * TILE + 8, NECK.outDoor.ty * TILE + 16, 'nsg_door').setTint(0xe0b080).setDepth(NECK.outDoor.ty * TILE + 16);
    if (e.flags.part3Clear) this.neckOutDoorImg.setAlpha(0.55);
    // 顔面神経（黄色い太い幹と、前へ広がる枝：演出。MED-PAR-01）
    const pa = NECK.parotid;
    const g = this.add.graphics().setDepth(pa.top * TILE);
    const cx = (pa.nerveX0 + pa.nerveX1 + 1) * 8;
    g.lineStyle(7, 0xc8a020, 1).lineBetween(cx, pa.top * TILE - 4, cx, (pa.nerveBottom + 1) * TILE - 2);
    g.lineStyle(4, 0xf0d060, 1).lineBetween(cx, pa.top * TILE - 4, cx, (pa.nerveBottom + 1) * TILE - 2);
    for (const [y, dx] of [[pa.top + 3, 1], [pa.top + 7, 1], [pa.top + 10, 1]] as const) {
      g.lineStyle(2, 0xf0d060, 0.9).lineBetween(cx + 6, y * TILE, cx + 6 + dx * 26, y * TILE - 10);
    }
    this.parotidChestImg = this.add.image(...at(pa.chest), e.flags.parotidChest ? 'nook_chest1' : 'nook_chest0').setDepth(pa.chest.ty * TILE + 8);
    // 顎舌骨筋（赤い筋の帯：演出。MED-SMG-03）と舌神経（床の黄色い線：演出。MED-SMG-02）（v0.8.1）
    const sm = NECK.smg;
    const mg = this.add.graphics().setDepth(sm.myloRow0 * TILE - 1);
    mg.fillStyle(0xb05050, 0.9).fillRoundedRect(TILE + 2, sm.myloRow0 * TILE + 3, sm.myloX1 * TILE - 4, 2 * TILE - 6, 5);
    for (let x = 2; x <= sm.myloX1; x += 2) mg.lineStyle(1, 0xe08080, 0.7).lineBetween(x * TILE, sm.myloRow0 * TILE + 6, x * TILE + 10, (sm.myloRow1 + 1) * TILE - 6);
    // 深葉の東の扉（第8章クリアで開く）・胸鎖乳突筋・後ろの三角の箱・気管の輪・反回神経（v0.8.2：演出）
    this.smgEastDoorImg = this.add.image(sm.eastDoor.tx * TILE + 8, sm.eastDoor.ty * TILE + 16, 'nsg_door').setTint(0xe0a090).setDepth(sm.eastDoor.ty * TILE + 16);
    if (e.flags.ch8Clear) this.smgEastDoorImg.setAlpha(0.55);
    const la = NECK.lat;
    const sg = this.add.graphics().setDepth(la.scmTop * TILE - 1);
    sg.lineStyle(26, 0xa04848, 0.9).lineBetween(scmX(la.scmTop) * TILE + 16, la.scmTop * TILE, scmX(la.bottom) * TILE + 16, (la.bottom + 1) * TILE);
    sg.lineStyle(2, 0xd87878, 0.7).lineBetween(scmX(la.scmTop) * TILE + 10, la.scmTop * TILE, scmX(la.bottom) * TILE + 10, (la.bottom + 1) * TILE);
    sg.lineStyle(2, 0xd87878, 0.7).lineBetween(scmX(la.scmTop) * TILE + 22, la.scmTop * TILE, scmX(la.bottom) * TILE + 22, (la.bottom + 1) * TILE);
    this.latChestImg = this.add.image(...at(la.chest), e.flags.latChest ? 'nook_chest1' : 'nook_chest0').setDepth(la.chest.ty * TILE + 8);
    const th = NECK.thyroid;
    const tg = this.add.graphics().setDepth(1);
    for (let y = th.top; y <= th.bottom; y++) {
      if (y >= th.isthmusRow0 && y <= th.isthmusRow1) continue;
      tg.fillStyle(0xe8e0e8, 0.85).fillRoundedRect(th.tracheaX0 * TILE + 2, y * TILE + 4, 2 * TILE - 4, 8, 3);
    }
    tg.fillStyle(0xd08080, 0.9).fillRect(th.tracheaX0 * TILE, th.isthmusRow0 * TILE, 2 * TILE, 2 * TILE);
    for (const x of [th.tracheaX0 * TILE - 2, (th.tracheaX1 + 1) * TILE + 2]) {
      tg.lineStyle(3, 0xc8a020, 0.9).lineBetween(x, (th.bottom + 1) * TILE, x, th.top * TILE);
      tg.lineStyle(1, 0xf0d060, 1).lineBetween(x, (th.bottom + 1) * TILE, x, th.top * TILE);
    }
    const nv = NECK.duct.nerve;
    const ng = this.add.graphics().setDepth(1);
    ng.lineStyle(5, 0xc8a020, 0.9).lineBetween(nv.x0 * TILE, nv.y0 * TILE, (nv.x1 + 1) * TILE, (nv.y1 + 1) * TILE);
    ng.lineStyle(2, 0xf0d060, 1).lineBetween(nv.x0 * TILE, nv.y0 * TILE, (nv.x1 + 1) * TILE, (nv.y1 + 1) * TILE);
  }

  /** 扁桃の裏の外への扉・副咽頭間隙・耳下腺の行き来、箱、初めての医学メモ */
  private checkNeck(): void {
    const p = this.player;
    if (!p.active || this.dead) return;
    const e = ear();
    const near = (t: { tx: number; ty: number }, r: number) => Phaser.Math.Distance.Between(p.x, p.y, t.tx * TILE + 8, t.ty * TILE + 8) < r;
    const go = (t: { tx: number; ty: number }, toast?: string) => {
      this.teleport(t.tx, t.ty);
      this.cameras.main.flash(200, 250, 230, 200);
      if (toast) bus.emit('toast', { text: toast, kind: 'info' });
    };
    if (this.areaId === 'tonsil_back') {
      if (e.flags.part3Clear && (near(NECK.outDoor, 10) || near({ tx: NECK.outDoor.tx, ty: NECK.outDoor.ty + 1 }, 10))) {
        this.neckOutDoorImg?.setAlpha(0.55);
        go(NECK.pps.arrive, '外への扉をくぐって、咽頭の外側へ ── 第4部 頭頸部');
        this.memoOnceThroat('ppsMemo', () => this.ppsMemo());
      }
      return;
    }
    if (this.areaId === 'pps_room') {
      if (near(NECK.pps.back, 9)) return go(NECK.tbReturn, '扁桃の裏へ戻った');
      if (near(NECK.pps.down, 9)) {
        go(NECK.parotid.arrive, '耳下腺の深葉へ');
        this.memoOnceThroat('parotidMemo', () => this.parotidMemo());
      }
      return;
    }
    if (this.areaId === 'parotid_room') {
      if (near(NECK.parotid.back, 9)) return go(NECK.pps.fromParotid, '副咽頭間隙へ戻った');
      // 下のしっぽの扉：顎下腺へ（v0.8.1）
      if (near(NECK.parotid.down, 10) || near({ tx: NECK.parotid.down.tx, ty: NECK.parotid.down.ty + 1 }, 10)) {
        go(NECK.smg.arrive, '顎下腺へ');
        this.memoOnceThroat('smgMemo', () => this.smgMemo());
        return;
      }
      const c = NECK.parotid.chest;
      if (!e.flags.parotidChest && near(c, 18)) {
        e.flags.parotidChest = true;
        this.parotidChestImg?.setTexture('nook_chest1');
        const cx = c.tx * TILE + 8;
        const cy = c.ty * TILE;
        for (let k = 0; k < 6; k++) this.gainMaterial('m_drop', cx + (k - 2.5) * 9, cy + 14);
        e.money += 3000;
        this.popNumber(cx, cy - 6, '研究費+3000', '#ffd76a');
        bus.emit('toast', { text: '浅葉の前の箱を開けた！ しずく×6・研究費3000', kind: 'good' });
        bus.emit('hud');
        void this.save(false);
      }
      return;
    }
    // 顎下腺・ワルトン管（v0.8.1：設計レビュー117）
    if (this.areaId === 'smg_room') {
      if (near(NECK.smg.back, 9)) return go(NECK.parotid.fromSmg, '耳下腺へ戻った');
      // 深葉の東の扉：首の横へ（第8章クリアで開く。v0.8.2）
      if (e.flags.ch8Clear && (near(NECK.smg.eastDoor, 10) || near({ tx: NECK.smg.eastDoor.tx, ty: NECK.smg.eastDoor.ty + 1 }, 10))) {
        go(NECK.lat.arrive, e.flags.cystDefeated ? '側頸へ' : '東の扉をくぐって、首の横へ ── 第9章');
        this.memoOnceThroat('latMemo', () => this.latMemo());
        return;
      }
      if (near(NECK.smg.ductDoor, 10) || near({ tx: NECK.smg.ductDoor.tx, ty: NECK.smg.ductDoor.ty + 1 }, 10)) {
        go(NECK.duct.arrive, e.flags.ch8Clear ? 'ワルトン管へ' : 'ワルトン管へ。上の方から、ごろりと重い音がする……');
        this.memoOnceThroat('ductMemo', () => this.ductMemo());
      }
      return;
    }
    if (this.areaId === 'duct_room') {
      if (near(NECK.duct.back, 9)) return go(NECK.smg.fromDuct, '顎下腺の深葉へ戻った');
      if (e.flags.ch8Clear && near(NECK.duct.exit, 10)) return go(THROAT.arrive, '舌下小丘から口の中へ出た ── 口峡の広間へ');
      return;
    }
    // 側頸・甲状腺（v0.8.2：設計レビュー120）
    if (this.areaId === 'latneck_room') {
      const la = NECK.lat;
      if (near(la.back, 9)) return go(NECK.smg.fromLat, '顎下腺の深葉へ戻った');
      if (e.flags.cystDefeated && (near(la.down, 10) || near({ tx: la.down.tx, ty: la.down.ty + 1 }, 10))) return go(NECK.thyroid.arrive, '甲状腺へ');
      const c = la.chest;
      if (!e.flags.latChest && near(c, 18)) {
        e.flags.latChest = true;
        this.latChestImg?.setTexture('nook_chest1');
        const cx = c.tx * TILE + 8;
        const cy = c.ty * TILE;
        for (let k = 0; k < 6; k++) this.gainMaterial('m_drop', cx + (k - 2.5) * 9, cy + 14);
        e.money += 3500;
        this.popNumber(cx, cy - 6, '研究費+3500', '#ffd76a');
        bus.emit('toast', { text: '後ろの三角の奥の箱を開けた！ しずく×6・研究費3500', kind: 'good' });
        bus.emit('hud');
        void this.save(false);
      }
      return;
    }
    if (this.areaId === 'thyroid_room') {
      if (near(NECK.thyroid.back, 9)) return go(NECK.lat.fromThyroid, '側頸へ戻った');
    }
  }

  private ppsMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '副咽頭間隙は、頭頸部の深い区画の1つです。頭蓋底を底、舌骨の大角を先とする逆さのピラミッドの形で、中は主に脂肪です。耳下腺の深葉は、内側のこの副咽頭間隙へのびています。',
        '※部屋の形・扁桃の裏からのつながり方は演出です。このゲームは医師の監修を受けていません。出典：Radiopaedia「Parapharyngeal space」、StatPearls「Parotidectomy」',
      ],
    });
  }

  private parotidMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '耳下腺は最大の大唾液腺です。顔面神経が腺の中を通り、外側の浅葉と内側の深葉に分けます。浅葉は咬筋の外側をおおい、深葉は乳様突起と下顎枝の間にあります。唾液はさらさら（漿液性）で、アミラーゼを含みます。',
        '※神経を通れない壁として描くのは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Anatomy, Head and Neck, Parotid Gland」「Parotidectomy」',
      ],
    });
  }

  private pebbleMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '唾石症は、大唾液腺の管に石ができる良性の病気で、唾液腺の腫れの原因でいちばん多いとされます。約85%が顎下腺、約15%が耳下腺にできます。30〜60歳・男性に多く、食事のたびに腫れて痛むのがよくある症状です。',
        '※石が動く・攻撃するのは演出です。治療は書きません。このゲームは医師の監修を受けていません。出典：StatPearls「Sialolithiasis」',
      ],
    });
  }

  // ---------------- 顎下腺・ワルトン管とボス「唾石」（v0.8.1：設計レビュー117） ----------------

  private stoneSprite(): Sprite | undefined {
    return this.aliveEnemies().find((s) => !!(s.getData('st') as EnemyState).def.sialolith);
  }

  /** かけら（層がはがれたときに飛び出した小さな唾石）の数 */
  private stoneShardsAlive(): number {
    return this.aliveEnemies().filter((s) => {
      const g = (s.getData('st') as EnemyState).group;
      return g >= STONE_SHARD_GI0 && g < STONE_SHARD_GI0 + 900;
    }).length;
  }

  private resetDuctFx(): void {
    this.ductFx = { mealT: 0, lastMeal: 'idle', laneT: STONE.laneEvery[0], laneFlash: 0, pelletT: STONE.pelletEvery, pellets: [], peeled: -1, engaged: false };
    this.ductG?.clear();
  }

  /** ワルトン管：食事の合図・唾石を出す・石の筋・石の粒・層がはがれる */
  private updateDuct(dt: number): void {
    if (this.areaId !== 'duct_room' || this.dead || !this.player.active) {
      this.ductG?.clear();
      return;
    }
    const e = ear();
    const p = this.player;
    const du = NECK.duct;
    const fx = this.ductFx;
    if (!this.ductG) this.ductG = this.add.graphics().setDepth(3);
    const g = this.ductG;
    g.clear();
    const done = !!(e.flags.ch8Clear || e.flags.stoneDefeated);
    // 唾石：管に入ったときに出す（地図の配置には入れない）
    let st = this.stoneSprite();
    if (!done && !st) {
      this.spawnGroup(STONE_GI, { kind: 'sialolith', tx: du.stone.tx, ty: du.stone.ty, zone: -1 }, 1);
      st = this.stoneSprite();
      fx.peeled = -1;
    }
    const cx = du.stone.tx * TILE + 8;
    const cy = du.stone.ty * TILE + 8;
    // 食事の合図（ボスを倒すまで）：唾液がどっと流れて、管の上（石の方）へ押す。くぼみの中なら押されない
    if (!done) {
      fx.mealT += dt;
      const ph = mealPhase(fx.mealT);
      if (ph === 'warn' && fx.lastMeal !== 'warn') {
        this.popNumber(p.x, p.y - 22, 'いただきます……', '#ffe0a0');
        if (!e.flags.mealMemo) {
          e.flags.mealMemo = true;
          bus.emit('toast', { text: '食事の合図！ 唾液が押し寄せる。くぼみに入れば押されない', kind: 'warn' });
          this.time.delayedCall(2600, () => this.mealMemo());
        }
      }
      fx.lastMeal = ph;
      const tx = Math.floor(p.x / TILE);
      const ty = Math.floor((p.y + 4) / TILE);
      const inPocket = du.pockets.some((q) => tx >= q.x0 && tx <= q.x1 && ty >= q.y0 && ty <= q.y1);
      if (ph === 'warn') for (const q of du.pockets) g.lineStyle(2, 0xffe060, 0.7).strokeRect(q.x0 * TILE, q.y0 * TILE, (q.x1 - q.x0 + 1) * TILE, (q.y1 - q.y0 + 1) * TILE);
      if (ph === 'active') {
        // 流れの絵（管の中の筋）
        const off = (fx.mealT * 60) % 24;
        for (let y = du.tubeBottom * TILE - off; y > du.arenaTop * TILE; y -= 24) {
          g.lineStyle(2, 0xfff4e0, 0.35).lineBetween(du.tubeX0 * TILE + 10, y, du.tubeX0 * TILE + 10, y - 8).lineBetween(du.tubeX1 * TILE + 6, y + 6, du.tubeX1 * TILE + 6, y - 2);
        }
        if (!inPocket) {
          if (ty > du.arenaBottom) {
            this.pushVX = 0;
            this.pushVY = -MEAL.push;
          } else {
            const pv = pushToward(p.x, p.y, cx, cy, MEAL.push);
            this.pushVX = pv.vx;
            this.pushVY = pv.vy;
          }
        }
      }
    }
    if (!st || done) return;
    const sst = st.getData('st') as EnemyState;
    // 層がはがれる（体力が 75%・50%・25% を切るたび）
    const peeled = peeledLayers(sst.hp);
    if (fx.peeled < 0) fx.peeled = peeled;
    if (peeled > fx.peeled) {
      fx.peeled = peeled;
      st.setTexture(stoneTexture(peeled));
      this.cameras.main.shake(200, 0.006);
      for (let k = 0; k < 8; k++) this.puff(cx + (this.fxRand() - 0.5) * 40, cy + (this.fxRand() - 0.5) * 30, 0xe8dcb0);
      bus.emit('toast', { text: peeled >= STONE.layers ? '最後の層がはがれた！ 核が見えた' : `外の層がはがれた！（${peeled}/${STONE.layers}）`, kind: 'warn' });
      const room = STONE.shardsMax - this.stoneShardsAlive();
      for (let k = 0; k < Math.min(STONE.shardsPerPeel, room); k++) {
        const sx = cx + (k % 2 === 0 ? -40 : 40);
        this.spawnGroup(this.nextStoneShardGi++, { kind: 'pebble', tx: Math.floor(sx / TILE), ty: du.stone.ty + 2, zone: -1 }, 1);
      }
      fx.laneT = Math.min(fx.laneT, laneEvery(peeled));
    } else if (st.texture.key !== stoneTexture(peeled)) st.setTexture(stoneTexture(peeled));
    // 石の前（上の広い所）に入ったら戦いが始まる
    if (!fx.engaged && p.y < (du.arenaBottom + 1) * TILE) {
      fx.engaged = true;
      if (!e.flags.stoneSeen) {
        e.flags.stoneSeen = true;
        bus.emit('toast', { text: '管の出口に、大きな唾石が詰まっている……！', kind: 'warn' });
      }
    }
    if (!fx.engaged) return;
    // 石の筋：石から管の下へ縦の帯
    const laneY0 = cy + 16;
    fx.laneT -= dt;
    if (fx.laneT <= STONE.laneWindup && fx.laneT > 0) {
      const on = Math.floor(fx.laneT * 8) % 2 === 0;
      g.lineStyle(2, 0xfff0a0, on ? 0.9 : 0.35).strokeRect(cx - STONE.laneHalf, laneY0, STONE.laneHalf * 2, (du.tubeBottom + 1) * TILE - laneY0);
    }
    if (fx.laneT <= 0) {
      fx.laneT = laneEvery(fx.peeled);
      fx.laneFlash = 0.3;
      this.cameras.main.shake(120, 0.004);
      if (onStoneLane(p.x, p.y, cx, laneY0)) this.hurtPlayer(contactDamage(STONE.laneAtk, derived().res));
    }
    if (fx.laneFlash > 0) {
      fx.laneFlash -= dt;
      g.fillStyle(0xfff4c0, 0.5).fillRect(cx - STONE.laneHalf, laneY0, STONE.laneHalf * 2, (du.tubeBottom + 1) * TILE - laneY0);
    }
    // 石の粒：外の層が1枚でもはがれたら、主人公の足元に前触れの輪
    if (fx.peeled >= 1) {
      fx.pelletT -= dt;
      if (fx.pelletT <= 0) {
        fx.pelletT = STONE.pelletEvery;
        fx.pellets.push({ x: p.x, y: p.y + 4, t: STONE.pelletWindup });
      }
    }
    for (const q of fx.pellets) {
      q.t -= dt;
      const k = 1 - Math.max(0, q.t) / STONE.pelletWindup;
      g.lineStyle(2, 0xd8c890, 0.4 + 0.5 * k).strokeCircle(q.x, q.y, STONE.pelletR);
      g.fillStyle(0xd8c890, 0.1 + 0.2 * k).fillCircle(q.x, q.y, STONE.pelletR * k);
      if (q.t <= 0) {
        this.puff(q.x, q.y, 0xf0e8d0);
        if (inStonePellet(p.x, p.y + 4, q.x, q.y)) this.hurtPlayer(contactDamage(STONE.pelletAtk, derived().res));
      }
    }
    fx.pellets = fx.pellets.filter((q) => q.t > 0);
  }

  /** 唾石を倒したとき */
  private stoneDown(): void {
    const e = ear();
    e.flags.stoneDefeated = true;
    this.ductFx.pellets = [];
    this.ductG?.clear();
    this.pushVX = 0;
    this.pushVY = 0;
    this.cameras.main.shake(300, 0.006);
    this.time.delayedCall(900, () => this.clearCh8());
  }

  /** 第8章クリア：称号・ご褒美、教授の話、医学メモ（台帳のまま。治療は書かない） */
  private clearCh8(): void {
    const e = ear();
    if (e.flags.ch8Clear) return;
    e.flags.ch8Clear = true;
    this.smgEastDoorImg?.setAlpha(0.55); // 深葉の東の扉が開く（v0.8.2）
    this.cameras.main.flash(600, 252, 244, 236);
    const titles = store.data!.series.titles;
    if (!titles.includes(CH8_CLEAR_REWARD.title)) titles.push(CH8_CLEAR_REWARD.title);
    e.money += CH8_CLEAR_REWARD.money;
    bus.emit('questExp', { amount: CH8_CLEAR_REWARD.exp });
    bus.emit('dialog', { speaker: 'ヒビキ', lines: ['唾石の核が砕けて、管の出口が通った。唾液の流れもおさまった。'] });
    bus.emit('dialog', {
      speaker: '教授（伝声管）',
      lines: ['よくやった。耳下腺から顎下腺、管の出口まで、唾液腺をひと回りしたな。', '第8章はここまでだ。舌下小丘から口の中へ出られる。顎下腺の深葉の東の扉も開いた。その先は首の横だ。'],
    });
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        // 台帳 MED-SIA-02・SIA-03（等級A）
        '唾石は、内側の核のまわりに、有機・無機の物質が層になって重なって大きくなります。無機ではハイドロキシアパタイトが多いとされます。',
        '唾石の約85%は顎下腺にできます。顎下腺の管は口の開口部へ向かって上へのぼるので唾液の流れがよどみ、唾液は粘りがあってよりアルカリ性で、無機の塩が沈みやすいためと説明されています。',
        '※層がはがれる・石の筋・食事の合図で唾液が押し寄せる仕掛けは演出で、病気の実際の進み方や治療を表すものではありません。このゲームは医師の監修を受けていません。出典：StatPearls「Sialolithiasis」',
      ],
      onClose: () => {
        bus.emit('toast', { text: `第8章 唾液腺 クリア！ 称号「${CH8_CLEAR_REWARD.title}」・研究費${CH8_CLEAR_REWARD.money}`, kind: 'good' });
        bus.emit('hud');
        void this.save(false);
      },
    });
  }

  private latMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '側頸嚢胞（鰓裂嚢胞）は、首の横の胸鎖乳突筋の前の縁にそって、やわらかいしこりとして現れることが多いとされます。',
        '※部屋の形・筋の向き・筋を通れない壁として描くのは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Branchial Cleft Cyst」',
      ],
    });
  }

  private smgMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '顎下腺は2番目に大きい唾液腺で、下顎の下にあります。顎舌骨筋で浅葉と深葉に分かれ、大きいのは浅葉です。安静時の唾液の約70%をつくります。',
        '※筋を通れない壁として描くのは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Anatomy, Head and Neck, Submandibular Gland」',
      ],
    });
  }

  private ductMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '顎下腺の主な導管・ワルトン管は、長さ約5 cm・太さ約1.5 mmです。顎舌骨筋の後ろの部分を回り、上へのぼりながら内側で舌神経と交わり、口腔底の舌下小丘（舌小帯のそば）に開きます。',
        '※管の太さ・長さはゲームの大きさに合わせて変えています。このゲームは医師の監修を受けていません。出典：StatPearls「Anatomy, Head and Neck, Submandibular Gland」',
      ],
    });
  }

  private mealMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '唾石症では、食事のたびに唾液腺が腫れて痛むのがよくある症状とされます。',
        '※「食事の合図」で唾液が押し寄せて主人公を押す仕掛けは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Sialolithiasis」',
      ],
    });
  }

  // ---------------- 終章 内耳：前庭・三半規管と中ボス「迷い込んだ耳石」（v0.9.1：設計レビュー126） ----------------

  /** 前庭窓の扉・蝸牛の扉・外側半規管の箱の絵 */
  private setupInner(): void {
    const e = ear();
    const at = (t: { tx: number; ty: number }): [number, number] => [t.tx * TILE + 8, t.ty * TILE + 8];
    this.ovalDoorImg = this.add.image(INNER.oval.tx * TILE + 8, INNER.oval.ty * TILE + 16, 'nsg_door').setTint(0xc8d8f0).setDepth(INNER.oval.ty * TILE + 16);
    if (e.flags.pearlCoresAll) this.ovalDoorImg.setAlpha(0.55);
    this.cochleaDoorImg = this.add.image(INNER.vest.cochleaDoor.tx * TILE + 8, INNER.vest.cochleaDoor.ty * TILE + 16, 'nsg_door').setTint(0x90a8d0).setDepth(INNER.vest.cochleaDoor.ty * TILE + 16);
    if (e.flags.otolithDefeated) this.cochleaDoorImg.setAlpha(0.55); // 蝸牛の扉が開く（v0.9.2）
    this.latCanalChestImg = this.add.image(...at(INNER.latChest), e.flags.latCanalChest ? 'nook_chest1' : 'nook_chest0').setDepth(INNER.latChest.ty * TILE + 8);
  }

  /** 内耳の扉の行き来・箱・医学メモ */
  private checkInner(): void {
    const e = ear();
    const p = this.player;
    const near = (t: { tx: number; ty: number }, r: number) => Phaser.Math.Distance.Between(p.x, p.y, t.tx * TILE + 8, t.ty * TILE + 8) < r;
    const go = (t: { tx: number; ty: number }, msg: string) => {
      this.teleport(t.tx, t.ty);
      bus.emit('toast', { text: msg, kind: 'info' });
    };
    const v = INNER.vest;
    if (this.areaId === 'tymp') {
      if (e.flags.pearlCoresAll && (near(INNER.oval, 10) || near({ tx: INNER.oval.tx, ty: INNER.oval.ty + 1 }, 10))) {
        go(v.arrive, '前庭窓の扉をくぐって、内耳へ ── 終章');
        this.memoOnceThroat('innerVestMemo', () => this.innerVestMemo()); // 喉頭の前庭の vestMemo と名前が重ならないように
      }
      return;
    }
    if (this.areaId === 'vestibule_room') {
      if (near(v.back, 9)) return go(INNER.fromInner, '鼓室へ戻った');
      for (const id of CANAL_IDS) {
        if (near(v.canalDoors[id], 10) || near({ tx: v.canalDoors[id].tx, ty: v.canalDoors[id].ty + 1 }, 10)) {
          go(INNER.canals[id].arrive, `${CANAL_NAME[id]}へ`);
          this.memoOnceThroat('canalMemo', () => this.canalMemo());
          return;
        }
      }
      return;
    }
    for (const id of CANAL_IDS) {
      if (this.areaId !== `${id}canal_room`) continue;
      const c = INNER.canals[id];
      if (near(c.back, 9) || near({ tx: c.back.tx, ty: c.back.ty + 1 }, 9)) return go(v.fromCanal[id], '前庭へ戻った');
      if (id === 'lat' && !e.flags.latCanalChest && near(INNER.latChest, 18)) {
        e.flags.latCanalChest = true;
        this.latCanalChestImg?.setTexture('nook_chest1');
        const cx = INNER.latChest.tx * TILE + 8;
        const cy = INNER.latChest.ty * TILE;
        for (let k = 0; k < 6; k++) this.gainMaterial('m_drop', cx + (k - 2.5) * 9, cy + 14);
        e.money += 4000;
        this.popNumber(cx, cy - 6, '研究費+4000', '#ffd76a');
        bus.emit('toast', { text: '外側半規管の箱を開けた！ しずく×6・研究費4000', kind: 'good' });
        bus.emit('hud');
        void this.save(false);
      }
    }
  }

  private otoliths(): Sprite[] {
    return this.aliveEnemies().filter((s) => !!(s.getData('st') as EnemyState).def.otolith);
  }

  private resetPostFx(): void {
    this.postFx = { t: 0, a: -Math.PI / 2, lastPhase: 'roll', lastHp: -1 };
    this.cameras.main.setRotation(0);
  }

  /** めまいの演出：短く画面がゆれて傾く。操作はずらさない（設計レビュー122 §8） */
  private vertigo(): void {
    if (this.vertigoT > 0) return;
    this.vertigoT = OTOLITH.vertigoSec;
    const cam = this.cameras.main;
    cam.shake(OTOLITH.vertigoSec * 1000, 0.004);
    cam.setRotation(this.fxRand() < 0.5 ? -OTOLITH.vertigoRot : OTOLITH.vertigoRot);
  }

  /** 後半規管：耳石が輪を転がる。頭の向きが変わると止まって逆向きになる */
  private updatePostCanal(dt: number): void {
    if (this.vertigoT > 0) {
      this.vertigoT -= dt;
      if (this.vertigoT <= 0) this.cameras.main.setRotation(0);
    }
    if (this.areaId !== 'postcanal_room' || this.dead || !this.player.active) return;
    const e = ear();
    if (e.flags.otolithDefeated) return;
    const fx = this.postFx;
    let ots = this.otoliths();
    if (!ots.length) {
      for (let i = 0; i < OTOLITH.count; i++) {
        const q = otolithPos(160, (INNER.canals.post.y0 + 10) * TILE, fx.a, i);
        this.spawnGroup(OTOLITH_GI0 + i, { kind: 'otolith', tx: Math.floor(q.x / TILE), ty: Math.floor(q.y / TILE), zone: -1 }, 1);
      }
      ots = this.otoliths();
      fx.t = 0;
      if (!e.flags.otolithSeen) {
        e.flags.otolithSeen = true;
        this.time.delayedCall(300, () => bus.emit('toast', { text: 'はがれた耳石が、半規管の中をごろごろ転がっている……！', kind: 'warn' }));
      }
    }
    fx.t += dt;
    const ph = tiltPhase(fx.t);
    if (ph === 'warn' && fx.lastPhase !== 'warn') this.popNumber(this.player.x, this.player.y - 22, '頭の向きが変わる……', '#c0e0ff');
    fx.lastPhase = ph;
    if (ph === 'roll') fx.a += tiltDir(fx.t) * OTOLITH.speed * dt;
    const cy = (INNER.canals.post.y0 + 10) * TILE;
    for (const s of ots) {
      const i = (s.getData('st') as EnemyState).group - OTOLITH_GI0;
      const q = otolithPos(160, cy, fx.a, i);
      (s.body as Body).reset(q.x, q.y);
      if (ph === 'warn') s.setTint(Math.floor(fx.t * 8) % 2 === 0 ? 0xffffff : 0xa0c8ff);
      else s.clearTint();
    }
    // 耳石に当たって体力が減ったら、めまいの演出
    if (fx.lastHp >= 0 && e.hp < fx.lastHp) this.vertigo();
    fx.lastHp = e.hp;
  }

  /** 耳石を1つ倒したとき。3つとも倒すと中ボス撃破 */
  private otolithDown(): void {
    const e = ear();
    if (this.otoliths().length > 0 || e.flags.otolithDefeated) return;
    e.flags.otolithDefeated = true;
    this.cochleaDoorImg?.setAlpha(0.55); // 蝸牛の扉が開く（v0.9.2）
    this.cameras.main.setRotation(0);
    this.cameras.main.shake(300, 0.006);
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        // 台帳 MED-BPPV-01（等級A）
        '良性発作性頭位めまい症は、末梢性めまいの原因で最も多いとされます。卵形嚢からずれた耳石が半規管の中に入り込み、頭の位置を変えたときに短いめまいがくり返します。耳石が入り込むのは、後半規管がいちばん多いとされます。',
        '※耳石が輪の通路を転がる・頭の向きが変わると向きが逆になる・画面のゆれは演出で、病気の実際の進み方や治療を表すものではありません。このゲームは医師の監修を受けていません。出典：StatPearls「Benign Paroxysmal Positional Vertigo」ほか',
      ],
      onClose: () => {
        bus.emit('toast', { text: `中ボス「${OTOLITH.name}」を倒した！ 前庭の西の扉が開いた`, kind: 'good' });
        bus.emit('dialog', {
          speaker: '教授（伝声管）',
          lines: ['よくやった。……前庭の西、蝸牛のほうから、水が満ちていくような低い音がする。', '西の扉が開いた。渦巻の塔 ── 蝸牛だ。響きの乱れのもとは、塔のてっぺんにある。'],
          onClose: () => void this.save(false),
        });
      },
    });
  }

  private innerVestMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        // 台帳 MED-INE-01（等級A）
        '内耳は側頭骨の骨迷路の中にあり、前庭・三半規管・蝸牛からなります。前庭（卵形嚢・球形嚢）は頭の直線の動き（加速度）を、三半規管は頭の回転を感じます。蝸牛は液で満たされたらせん形の器官です。',
        '※部屋の形・つなぎの道・扉の位置は演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Embryology, Ear」「Anatomy, Head and Neck, Ear」',
      ],
    });
  }

  private canalMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        // 台帳 MED-INE-02（等級A）
        '3つの半規管（外側・前・後）は、互いに直角に並んでいます。',
        '※ここでは3つを別々の輪の部屋として描いています（演出）。このゲームは医師の監修を受けていません。出典：GPnotebook「Anatomy of the inner ear」ほか',
      ],
    });
  }

  // ---------------- 終章 蝸牛「渦巻の塔」とラスボス「内リンパ水腫」・エンディング（v0.9.2：設計レビュー128） ----------------

  /** 塔の鈴・てっぺんの扉の絵、壁ぎわの波の模様（下ほど細かい＝高い音、上ほどゆったり＝低い音：MED-INE-03 の演出） */
  private setupCochlea(): void {
    const e = ear();
    this.bellImgs = FLOORS.map((f) => this.add.image(f.bell.tx * TILE + 8, f.bell.ty * TILE + 8, e.flags[`cbell${f.n}`] ? 'cbell1' : 'cbell0').setDepth(f.bell.ty * TILE + 8));
    const sd = COCHLEA.summitDoor;
    this.summitDoorImg = this.add.image(sd.tx * TILE + 8, sd.ty * TILE + 16, 'nsg_door').setTint(0xa8c0e8).setDepth(sd.ty * TILE + 16);
    if (this.bellsRung() >= FLOORS.length) this.summitDoorImg.setAlpha(0.55);
    this.towerG = this.add.graphics().setDepth(1);
    this.drawTowerWaves();
  }

  private bellsRung(): number {
    const e = ear();
    return FLOORS.filter((f) => e.flags[`cbell${f.n}`]).length;
  }

  /** 各階の上の壁ぎわに波の模様。鳴らした階は明るく光る */
  private drawTowerWaves(): void {
    const g = this.towerG;
    if (!g) return;
    g.clear();
    const e = ear();
    for (const f of FLOORS) {
      const lit = !!e.flags[`cbell${f.n}`];
      g.lineStyle(1.5, lit ? 0xfff0a0 : 0x8aa0c8, lit ? 0.9 : 0.45);
      const y = f.y0 * TILE + 3;
      const x0 = f.x0 * TILE + 2;
      const x1 = (f.x1 + 1) * TILE - 2;
      g.beginPath();
      for (let x = x0; x <= x1; x += 1) {
        const yy = y + Math.sin(((x - x0) / f.wave) * Math.PI * 2) * 2.2;
        if (x === x0) g.moveTo(x, yy);
        else g.lineTo(x, yy);
      }
      g.strokePath();
    }
  }

  /** 蝸牛の扉の行き来・鈴・てっぺんの扉 */
  private checkCochlea(): void {
    const e = ear();
    const p = this.player;
    const near = (t: { tx: number; ty: number }, r: number) => Phaser.Math.Distance.Between(p.x, p.y, t.tx * TILE + 8, t.ty * TILE + 8) < r;
    const go = (t: { tx: number; ty: number }, msg: string) => {
      this.teleport(t.tx, t.ty);
      bus.emit('toast', { text: msg, kind: 'info' });
    };
    const cd = INNER.vest.cochleaDoor;
    if (this.areaId === 'vestibule_room') {
      if (e.flags.otolithDefeated && (near(cd, 10) || near({ tx: cd.tx, ty: cd.ty + 1 }, 10))) {
        go(COCHLEA.arrive, '西の扉をくぐって、蝸牛へ ── 渦巻の塔');
        this.memoOnceThroat('cochleaMemo', () => this.cochleaMemo());
      }
      return;
    }
    if (this.areaId === 'cochlea_room') {
      const en = COCHLEA.entry;
      if (near(en, 9) || near({ tx: en.tx, ty: en.ty - 1 }, 9)) return go(INNER.vest.fromCochlea, '前庭へ戻った');
      for (const f of FLOORS) {
        const key = `cbell${f.n}`;
        if (e.flags[key] || !near(f.bell, 14)) continue;
        e.flags[key] = true;
        this.bellImgs[f.n - 1]?.setTexture('cbell1');
        this.drawTowerWaves();
        const n = this.bellsRung();
        this.popNumber(f.bell.tx * TILE + 8, f.bell.ty * TILE - 6, `${f.pitch}♪`, '#fff0a0');
        this.puff(f.bell.tx * TILE + 8, f.bell.ty * TILE + 4, 0xfff0c0);
        bus.emit('toast', { text: n < FLOORS.length ? `${f.n}階の鈴：${f.pitch}が響いた（${n}/${FLOORS.length}）` : `5つの鈴が鳴った！ 塔のてっぺんの扉が開いた`, kind: 'good' });
        if (n >= FLOORS.length) this.summitDoorImg?.setAlpha(0.55);
        if (f.n === 1 || f.n === FLOORS.length) this.memoOnceThroat('pitchMemo', () => this.pitchMemo());
        void this.save(false);
      }
      const sd = COCHLEA.summitDoor;
      if (this.bellsRung() >= FLOORS.length && (near(sd, 10) || near({ tx: sd.tx, ty: sd.ty + 1 }, 10))) {
        go(APEX.arrive, e.flags.hydropsDefeated ? '蝸牛の頂へ。水は静かに引いている' : '塔のてっぺん ── 蝸牛の頂へ');
      }
      return;
    }
    if (this.areaId === 'apex_room') {
      const d = APEX.door;
      if (near(d, 9) || near({ tx: d.tx, ty: d.ty + 1 }, 9)) go(COCHLEA.fromSummit, '塔の5階へ戻った');
    }
  }

  private hydropsSprite(): Sprite | undefined {
    return this.aliveEnemies().find((s) => !!(s.getData('st') as EnemyState).def.hydrops);
  }

  private hydDrops(): Sprite[] {
    return this.aliveEnemies().filter((s) => (s.getData('st') as EnemyState).group >= HYD_DROP_GI0 && (s.getData('st') as EnemyState).group < HYD_DROP_GI0 + 900);
  }

  private resetHydFx(): void {
    this.hydFx = { u: 0, phase: 'ebb', wave: -1, waveHit: false, waveN: 0, waterT: 0, lastPhase: 'ebb', lastHp: -1 };
    this.hydG?.clear();
  }

  /** 頂の部屋：内リンパ水腫。満ちる → 満ちきる（発作の波）→ 引く をくり返す */
  private updateApex(dt: number): void {
    if (this.areaId !== 'apex_room' || this.dead || !this.player.active) {
      this.hydG?.clear();
      return;
    }
    const e = ear();
    if (e.flags.hydropsDefeated) {
      this.hydG?.clear();
      return;
    }
    if (!this.hydG) this.hydG = this.add.graphics().setDepth(3);
    const g = this.hydG;
    g.clear();
    const fx = this.hydFx;
    let h = this.hydropsSprite();
    if (!h) {
      this.spawnGroup(HYDROPS_GI, { kind: 'hydrops', tx: APEX.cx, ty: APEX.cy, zone: -1 }, 1);
      h = this.hydropsSprite();
      this.resetHydFx();
      if (!e.flags.hydropsSeen) {
        e.flags.hydropsSeen = true;
        this.time.delayedCall(300, () => bus.emit('toast', { text: '膜の袋に、内リンパがたまりすぎている……！ 満ちて、引いて、また満ちる', kind: 'warn' }));
      }
    }
    if (!h) return;
    const hst = h.getData('st') as EnemyState;
    (h.body as Body).reset(APEX_PX.x, APEX_PX.y);
    const frac = hst.hp / HYDROPS.hp;
    fx.u += dt;
    if (fx.u >= cycleSec(frac)) fx.u -= cycleSec(frac);
    const { phase, k } = hydropsPhase(fx.u, frac);
    fx.phase = phase;
    const dryR = dryRadius(phase, k);
    // ボスの大きさ・絵（満ちるほどふくらむ）
    const sc = hydropsScale(dryR);
    h.setScale(sc * (1 + 0.02 * Math.sin(this.time.now / 300)));
    h.setTexture(phase === 'ebb' ? 'hydrops' : 'hydrops_f1');
    // 水（乾いた円の外）
    const roomR = APEX.r * TILE + 8;
    if (dryR < roomR) {
      // 太い線の円は放射状の筋に見えるので、輪を細かい台形に分けて塗る
      g.fillStyle(0x3c78c8, 0.38);
      const N = 72;
      for (let i = 0; i < N; i++) {
        const a0 = (i / N) * Math.PI * 2;
        const a1 = ((i + 1) / N) * Math.PI * 2;
        g.beginPath();
        g.moveTo(APEX_PX.x + Math.cos(a0) * dryR, APEX_PX.y + Math.sin(a0) * dryR);
        g.lineTo(APEX_PX.x + Math.cos(a0) * roomR, APEX_PX.y + Math.sin(a0) * roomR);
        g.lineTo(APEX_PX.x + Math.cos(a1) * roomR, APEX_PX.y + Math.sin(a1) * roomR);
        g.lineTo(APEX_PX.x + Math.cos(a1) * dryR, APEX_PX.y + Math.sin(a1) * dryR);
        g.closePath();
        g.fillPath();
      }
    }
    g.lineStyle(2, 0xb8e0ff, 0.7).strokeCircle(APEX_PX.x, APEX_PX.y, dryR);
    // 水の中：遅くなり、少しずつ体力が減る（無敵時間はつけない：波をよける邪魔をしない）
    const p = this.player;
    const dist = Phaser.Math.Distance.Between(p.x, p.y, APEX_PX.x, APEX_PX.y);
    if (dist > dryR) {
      this.slowUntil = Math.max(this.slowUntil, this.time.now + 120);
      this.slowMul = HYDROPS.waterSlow;
      fx.waterT -= dt;
      if (fx.waterT <= 0) {
        fx.waterT = HYDROPS.waterTick;
        this.waterHurt(contactDamage(HYDROPS.waterDmg, derived().res));
      }
      if (!e.flags.hydWaterHint) {
        e.flags.hydWaterHint = true;
        bus.emit('toast', { text: '水につかると動きが遅くなる。満ちている間は、ふくらんだ袋も硬い。引いたときが攻めどき！', kind: 'warn' });
      }
    } else fx.waterT = 0;
    // 満ちきったとき：発作の波（切れ目に立てばよけられる）・しずくを出す
    if (phase === 'full' && fx.lastPhase !== 'full') {
      fx.wave = 0;
      fx.waveHit = false;
      fx.waveN += 1;
      this.popNumber(APEX_PX.x, APEX_PX.y - 44, '発作の波！', '#a0d8ff');
      const room = HYDROPS.dropsMax - this.hydDrops().length;
      for (let n = 0; n < Math.min(HYDROPS.dropsPerFull, room); n++) {
        const a = waveGapAngle(fx.waveN * 3 + n) + Math.PI;
        const tx = Math.round(APEX.cx + Math.cos(a) * 6);
        const ty = Math.round(APEX.cy + Math.sin(a) * 6);
        this.spawnGroup(this.nextHydDropGi++, { kind: 'endodrop', tx, ty, zone: -1 }, 1);
      }
    }
    const gapA = waveGapAngle(fx.waveN);
    // 満ちる終わりの1秒：切れ目の向きを前もって見せる
    if (phase === 'fill' && k > 1 - 1 / fillSecFor(frac)) {
      const on = Math.floor(this.time.now / 120) % 2 === 0;
      const ga = waveGapAngle(fx.waveN + 1);
      g.lineStyle(3, 0xfff0a0, on ? 0.9 : 0.4);
      g.beginPath();
      g.arc(APEX_PX.x, APEX_PX.y, 40, ga - HYDROPS.waveGap / 2, ga + HYDROPS.waveGap / 2);
      g.strokePath();
    }
    if (fx.wave >= 0) {
      fx.wave += dt;
      const r = hydropsWaveRadius(fx.wave);
      g.lineStyle(HYDROPS.waveWidth, 0x9cd0ff, 0.6);
      g.beginPath();
      g.arc(APEX_PX.x, APEX_PX.y, r, gapA + HYDROPS.waveGap / 2, gapA + Math.PI * 2 - HYDROPS.waveGap / 2);
      g.strokePath();
      const ang = Math.atan2(p.y - APEX_PX.y, p.x - APEX_PX.x);
      if (!fx.waveHit && hydropsWaveHits(dist, ang, r, gapA)) {
        fx.waveHit = true;
        this.hurtPlayer(contactDamage(HYDROPS.waveAtk, derived().res));
      }
      if (fx.wave >= HYDROPS.waveGrow) fx.wave = -1;
    }
    fx.lastPhase = phase;
    // 体力が減ったら、めまいの演出（v0.9.1 と同じ。操作はずらさない）
    if (fx.lastHp >= 0 && e.hp < fx.lastHp) this.vertigo();
    fx.lastHp = e.hp;
  }

  /** 水の中の小さなダメージ（無敵時間をつけない） */
  private waterHurt(dmg: number): void {
    if (this.dead) return;
    const e = ear();
    e.hp = Math.max(0, e.hp - dmg);
    this.popNumber(this.player.x, this.player.y - 12, `-${fmtNum(dmg)}`, '#80b8ff');
    bus.emit('hud');
    if (e.hp <= 0) this.die();
  }

  /** 内リンパ水腫を倒したとき：医学メモ → 響きが塔に届く → エンディング */
  private hydropsDown(): void {
    const e = ear();
    if (e.flags.hydropsDefeated) return;
    e.flags.hydropsDefeated = true;
    for (const q of this.hydDrops()) q.destroy();
    this.hydG?.clear();
    this.cameras.main.setRotation(0);
    this.cameras.main.shake(400, 0.006);
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        // 台帳 MED-MEN-01（等級A）
        'メニエール病は慢性の内耳の病気で、くり返すめまい・変動する感音難聴（低〜中音域が多い）・耳鳴・耳のつまった感じが特徴とされます。40〜60歳に多いとされます。',
        '主な組織の変化は内リンパ水腫で、膜迷路に内リンパがたまりすぎ、蝸牛と前庭のはたらきが発作のように乱れます。原因はまだよく分かっていません。',
        '※水が満ちる・引く・発作の波・画面のゆれは演出で、病気の実際の進み方や治療を表すものではありません。このゲームは医師の監修を受けていません。医学的な説明は公開されている資料の要約で、正確さを保証するものではありません。診察や治療の判断には使わないでください。出典：StatPearls「Ménière Disease」',
      ],
      onClose: () => this.reachTower(),
    });
  }

  /** 響きが塔に届く（白く光る・響きの粒がのぼる）→ 教授とヒビキ → エンディングの画面 */
  private reachTower(): void {
    const e = ear();
    this.cameras.main.flash(900, 255, 252, 236);
    for (let k = 0; k < 14; k++) {
      const x = APEX_PX.x + (this.fxRand() - 0.5) * 180;
      const y = APEX_PX.y + 60 + this.fxRand() * 40;
      const dot = this.add.circle(x, y, 2.5, 0xfff0b0, 0.9).setDepth(19500);
      this.tweens.add({ targets: dot, y: y - 160, alpha: 0, duration: 1800 + k * 60, delay: k * 70, onComplete: () => dot.destroy() });
    }
    const titles = store.data!.series.titles;
    if (!titles.includes(GAME_CLEAR_REWARD.title)) titles.push(GAME_CLEAR_REWARD.title);
    e.money += GAME_CLEAR_REWARD.money;
    bus.emit('questExp', { amount: GAME_CLEAR_REWARD.exp });
    e.flags.gameClear = true;
    this.applyPostgame(); // 脳の門・頸の門（v0.9.3）
    void this.save(false);
    bus.emit('dialog', { speaker: 'ヒビキ', lines: ['水が引いていく……。塔のてっぺんまで、響きがのぼってくる！'] });
    bus.emit('dialog', {
      speaker: '教授（伝声管）',
      lines: [
        '……聞こえる。響きが、渦巻の塔に届いた。',
        '外耳から鼓膜、耳小骨、鼻、のど、首 ── そして内耳。よく歩いた。君はもう、立派な耳の守り人だ。',
        '……ただ、頭の骨の向こう、首の奥にも、まだ門があるらしい。それは、また今度話そう。',
      ],
      // 会話を閉じたあとにゲームが動き出す（menuClose）ので、少し待ってから止めてエンディングを出す
      onClose: () =>
        this.time.delayedCall(150, () => {
          this.scene.pause();
          void showEnding({ name: store.data!.series.name, level: e.level, titles: titles.length, flags: e.flags }).then(() => {
            this.scene.resume();
            bus.emit('toast', { text: `耳鼻科編 クリア！ 称号「${GAME_CLEAR_REWARD.title}」・研究費${GAME_CLEAR_REWARD.money}`, kind: 'good' });
            bus.emit('hud');
            void this.save(false);
          });
        }),
    });
  }

  private cochleaMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        // 台帳 MED-INE-01・02（等級A）
        '蝸牛は、液で満たされたらせん形の器官です。2回転半のらせんで、中は3つの階（前庭階・中央階・鼓室階）に分かれています。',
        '※ここでは、1つの階を半回転として、5つの階をのぼる塔として描いています。上の階ほど細くするのも演出です。このゲームは医師の監修を受けていません。出典：GPnotebook「Anatomy of the inner ear」、Stanford Medicine「A Patient\'s Guide to the Normal Ear」ほか',
      ],
    });
  }

  private pitchMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        // 台帳 MED-INE-03（等級A）
        '蝸牛の頂の有毛細胞は低い音に、基部（前庭窓の近く）の有毛細胞は高い音に応じます。',
        '※鈴の音の高さを5段に分けたこと・波の模様は演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Anatomy, Head and Neck: Inner Ear」',
      ],
    });
  }

  // ---------------- 乳突の奥のボス「乳突炎」（v0.10.1：設計レビュー134） ----------------

  private mastoiditisSprite(): Sprite | undefined {
    return this.aliveEnemies().find((s) => !!(s.getData('st') as EnemyState).def.mastoiditis);
  }

  private masBugs(): Sprite[] {
    return this.aliveEnemies().filter((s) => (s.getData('st') as EnemyState).group >= MAS_BUG_GI0 && (s.getData('st') as EnemyState).group < MAS_BUG_GI0 + 900);
  }

  private arenaWalls(): BoneWall[] {
    return this.boneWalls.filter((w) => w.id.startsWith('arena_'));
  }

  /** ボス部屋を出たとき・倒れたとき：部屋の仕切りを片づけて、次に入ったら作り直す */
  private resetMasFx(): void {
    for (const w of this.arenaWalls()) this.removeBoneWall(w, false);
    this.masFx = { built: false, cell: ARENA.startCell, erodeT: MASTOIDITIS.erodeEvery, erodeId: '', erodeWarn: 0, moveT: MASTOIDITIS.moveEvery, moveWarn: 0, moveTo: '', moveN: 0, heatT: MASTOIDITIS.heatEvery, heats: [], fused: false, bugN: 0 };
    this.masG?.clear();
  }

  /** 乳突の奥：乳突炎。仕切りを溶かす・部屋を移る・熱の点 */
  private updateMastoidDeep(dt: number): void {
    const fx = this.masFx;
    if (this.areaId !== 'mastoid_deep_room' || this.dead || !this.player.active) {
      if (fx.built) this.resetMasFx();
      return;
    }
    const e = ear();
    if (e.flags.mastoidDefeated) return;
    if (!this.masG) this.masG = this.add.graphics().setDepth(3);
    const g = this.masG;
    g.clear();
    if (!fx.built) {
      fx.built = true;
      for (const s of ARENA_SEPTA) this.addBoneWall(s.id, s.tx, s.ty, SEPTUM_HP, s.vertical);
      if (!e.flags.mastoiditisSeen) {
        e.flags.mastoiditisSeen = true;
        this.time.delayedCall(300, () => bus.emit('toast', { text: 'いちばん奥の蜂巣で、炎が骨の仕切りを溶かしている……！', kind: 'warn' }));
      }
    }
    let boss = this.mastoiditisSprite();
    if (!boss) {
      const c = ARENA_CELLS.find((v) => v.id === fx.cell)!;
      this.spawnGroup(MAS_BOSS_GI, { kind: 'mastoiditis', tx: Math.floor((c.x0 + c.x1) / 2), ty: Math.floor((c.y0 + c.y1) / 2), zone: -1 }, 1);
      boss = this.mastoiditisSprite();
    }
    if (!boss) return;
    const center = arenaCellCenter(fx.cell);
    (boss.body as Body).reset(center.x, center.y);
    const p = this.player;
    // 仕切りを溶かす（急性融合性乳突炎：MED-MAS-02 の演出）
    const walls = this.arenaWalls();
    if (!fx.fused && walls.length === 0) {
      fx.fused = true;
      bus.emit('toast', { text: '炎が蜂巣をひとつにした！ 熱が強くなる', kind: 'warn' });
    }
    if (fx.erodeId) {
      fx.erodeWarn -= dt;
      const w = walls.find((v) => v.id === fx.erodeId);
      if (!w) fx.erodeId = '';
      else if (fx.erodeWarn > 0) {
        const on = Math.floor(this.time.now / 100) % 2 === 0;
        g.fillStyle(0xff4020, on ? 0.6 : 0.25).fillRect(w.body.x - w.body.width / 2, w.body.y - w.body.height / 2, w.body.width, w.body.height);
      } else {
        const bx = w.body.x;
        const by = w.body.y;
        this.removeBoneWall(w, true);
        fx.erodeId = '';
        bus.emit('toast', { text: '炎が仕切りを溶かした！ 菌があふれ出る', kind: 'warn' });
        const room = MASTOIDITIS.bugsMax - this.masBugs().length;
        for (let k = 0; k < Math.min(MASTOIDITIS.bugsPerErode, room); k++) {
          const kind: EnemyKind = fx.bugN++ % 2 === 0 ? 'mas_pneumo' : 'mas_strep';
          this.spawnGroup(this.nextMasBugGi++, { kind, tx: Math.floor(bx / TILE) + (k === 0 ? 0 : 1), ty: Math.floor(by / TILE), zone: -1 }, 1);
        }
      }
    } else if (!fx.fused) {
      fx.erodeT -= dt;
      if (fx.erodeT <= 0) {
        fx.erodeT = MASTOIDITIS.erodeEvery;
        const intact = new Set(walls.map((w) => w.id));
        const t = erodeTarget(fx.cell, intact);
        if (t) {
          fx.erodeId = t.id;
          fx.erodeWarn = MASTOIDITIS.erodeWarn;
        }
      }
    }
    // 部屋を移る（融合したあとは移らない）
    if (!fx.fused) {
      if (fx.moveTo) {
        fx.moveWarn -= dt;
        boss.setAlpha(Math.floor(this.time.now / 80) % 2 === 0 ? 0.35 : 1);
        const c = ARENA_CELLS.find((v) => v.id === fx.moveTo)!;
        g.lineStyle(2, 0xff6030, 0.7).strokeRect(c.x0 * TILE + 2, c.y0 * TILE + 2, (c.x1 - c.x0 + 1) * TILE - 4, (c.y1 - c.y0 + 1) * TILE - 4);
        if (fx.moveWarn <= 0) {
          fx.cell = fx.moveTo;
          fx.moveTo = '';
          boss.setAlpha(1);
          const nc = arenaCellCenter(fx.cell);
          (boss.body as Body).reset(nc.x, nc.y);
          this.puff(nc.x, nc.y, 0xff8050);
        }
      } else {
        fx.moveT -= dt;
        if (fx.moveT <= 0) {
          fx.moveT = MASTOIDITIS.moveEvery;
          fx.moveTo = nextCell(fx.moveN++, fx.cell);
          fx.moveWarn = MASTOIDITIS.moveWarn;
          this.popNumber(center.x, center.y - 40, 'となりの蜂巣へ……', '#ffb080');
        }
      }
    } else boss.setAlpha(1);
    // 熱の点：主人公の足元に前触れの輪
    fx.heatT -= dt;
    if (fx.heatT <= 0) {
      fx.heatT = fx.fused ? MASTOIDITIS.heatEveryFused : MASTOIDITIS.heatEvery;
      fx.heats.push({ x: p.x, y: p.y + 4, t: MASTOIDITIS.heatWindup });
    }
    for (const q of fx.heats) {
      q.t -= dt;
      const k = 1 - Math.max(0, q.t) / MASTOIDITIS.heatWindup;
      g.lineStyle(2, 0xff7040, 0.4 + 0.5 * k).strokeCircle(q.x, q.y, MASTOIDITIS.heatR);
      g.fillStyle(0xff7040, 0.1 + 0.25 * k).fillCircle(q.x, q.y, MASTOIDITIS.heatR * k);
      if (q.t <= 0 && Math.hypot(p.x - q.x, p.y + 4 - q.y) <= MASTOIDITIS.heatR) this.hurtPlayer(contactDamage(MASTOIDITIS.heatAtk, derived().res));
    }
    fx.heats = fx.heats.filter((q) => q.t > 0);
  }

  /** 乳突炎を倒したとき：医学メモ → 教授 → ご褒美。残った仕切りは全部崩れる */
  private mastoiditisDown(): void {
    const e = ear();
    if (e.flags.mastoidDefeated) return;
    e.flags.mastoidDefeated = true;
    for (const w of this.arenaWalls()) this.removeBoneWall(w, true);
    for (const q of this.masBugs()) q.destroy();
    this.masFx.heats = [];
    this.masG?.clear();
    this.cameras.main.shake(300, 0.005);
    const titles = store.data!.series.titles;
    if (!titles.includes(LEFT_EAR_REWARD.title)) titles.push(LEFT_EAR_REWARD.title);
    e.money += LEFT_EAR_REWARD.money;
    bus.emit('questExp', { amount: LEFT_EAR_REWARD.exp });
    void this.save(false);
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        // 台帳 MED-MAS-02（等級A）
        '乳突炎は、乳突蜂巣の炎症です。急性乳突炎は、急性中耳炎の合併症として最も多いとされます。急性融合性乳突炎では、粘膜の炎症が蜂巣の骨の仕切りを壊していきます。',
        '※仕切りが溶ける・部屋を移る・熱の点は演出で、病気の実際の進み方や治療を表すものではありません。このゲームは医師の監修を受けていません。医学的な説明は公開されている資料の要約で、正確さを保証するものではありません。診察や治療の判断には使わないでください。出典：StatPearls「Mastoiditis」、MSD マニュアル プロフェッショナル版「Mastoiditis」',
      ],
      onClose: () =>
        bus.emit('dialog', {
          speaker: '教授（伝声管）',
          lines: ['……熱が引いた。左耳の乳突も、これで静かになるだろう。', '右も左も、外耳から乳突の奥まで歩いたわけだ。見事だ。'],
          onClose: () => bus.emit('toast', { text: `左耳 クリア！ 称号「${LEFT_EAR_REWARD.title}」・研究費${LEFT_EAR_REWARD.money}`, kind: 'good' }),
        }),
    });
  }

  // ---------------- クリア後の左耳「乳突の迷宮」（v0.10.0：設計レビュー132） ----------------

  /** 左の耳管の口（クリア後だけ見える）・左耳の扉・乳突洞の扉・仕切り（崩せる骨の壁）・光る仕切り・箱・深い扉 */
  private setupMastoid(): void {
    const e = ear();
    const img = (t: { tx: number; ty: number }, tint: number) => this.add.image(t.tx * TILE + 8, t.ty * TILE + 8, 'nsg_door').setTint(tint).setDepth(t.ty * TILE + 8);
    this.leftTubeImg = img(MASTOID.npDoor, 0xe0c8f0).setVisible(!!e.flags.gameClear);
    img(MASTOID.ltBackDoor, 0xe0c8f0);
    img(MASTOID.aditusDoor, 0xf0d8c0);
    img(MASTOID.antBackDoor, 0xf0d8c0);
    img(MASTOID.deepDoor, 0xb06050);
    this.masGlow = {};
    for (const s of SEPTA) {
      if (e.flags[s.id]) continue;
      this.addBoneWall(s.id, s.tx, s.ty, SEPTUM_HP);
      if (s.hot) {
        // 奥の炎へ続く仕切りは、かすかに赤く光る（演出）
        const g = this.add.rectangle((s.tx + 1) * TILE, s.ty * TILE + 8, 2 * TILE, TILE, 0xff5030, 0.22).setDepth(s.ty * TILE + 10);
        this.tweens.add({ targets: g, alpha: 0.05, duration: 900, yoyo: true, repeat: -1 });
        this.masGlow[s.id] = g;
      }
    }
    this.masChestImgs = {};
    for (const c of MASTOID.chests) this.masChestImgs[c.id] = this.add.image(c.tx * TILE + 8, c.ty * TILE + 8, e.flags[c.id] ? 'nook_chest1' : 'nook_chest0').setDepth(c.ty * TILE + 8);
  }

  /** 乳突の仕切りが崩れたとき（carveBoneWall から） */
  private mastoidSeptumBroken(id: string): void {
    ear().flags[id] = true;
    this.masGlow[id]?.destroy();
    delete this.masGlow[id];
    bus.emit('toast', { text: '薄い骨の仕切りが崩れて、下の蜂巣へ降りられるようになった', kind: 'good' });
  }

  /** 扉の行き来・箱・医学メモ */
  private checkMastoid(): void {
    const e = ear();
    const p = this.player;
    const near = (t: { tx: number; ty: number }, r: number) => Phaser.Math.Distance.Between(p.x, p.y, t.tx * TILE + 8, t.ty * TILE + 8) < r;
    const go = (t: { tx: number; ty: number }, msg: string) => {
      this.teleport(t.tx, t.ty);
      bus.emit('toast', { text: msg, kind: 'info' });
    };
    if (this.areaId === 'np_plaza') {
      if (e.flags.gameClear && near(MASTOID.npStand, 10)) {
        go(MASTOID.ltArrive, '左の耳管を抜けて、左耳の鼓室へ');
        this.memoOnceThroat('leftEarTold', () =>
          bus.emit('dialog', {
            speaker: '教授（伝声管）',
            lines: ['左耳か。……右耳と同じ造りでも、乳突の中の蜂巣の広がり方は人それぞれだ。', '奥から熱い気配がするなら、気をつけて進め。'],
          }),
        );
      }
      return;
    }
    if (this.areaId === 'ltymp_room') {
      if (near(MASTOID.ltBackStand, 10)) return go(MASTOID.npReturn, '上咽頭の広場へ戻った');
      if (near(MASTOID.aditusStand, 10)) {
        go(MASTOID.antArrive, '乳突洞口をくぐって、乳突洞へ');
        this.memoOnceThroat('mastoidMemo', () => this.mastoidMemo());
      }
      return;
    }
    if (this.areaId === 'mastoid_room') {
      if (near(MASTOID.antBackStand, 10)) return go(MASTOID.fromAntrum, '左耳の鼓室へ戻った');
      if (near(ARENA.deepStand, 10)) return go(ARENA.arrive, e.flags.mastoidDefeated ? '乳突の奥へ。熱は引いている' : '骨の扉をくぐって、乳突の奥へ'); // v0.10.1
      for (const c of MASTOID.chests) {
        if (e.flags[c.id] || !near(c, 18)) continue;
        e.flags[c.id] = true;
        this.masChestImgs[c.id]?.setTexture('nook_chest1');
        const cx = c.tx * TILE + 8;
        const cy = c.ty * TILE;
        for (let k = 0; k < c.n; k++) this.gainMaterial(c.mat, cx + (k - (c.n - 1) / 2) * 9, cy + 14);
        e.money += c.money;
        this.popNumber(cx, cy - 6, `研究費+${c.money}`, '#ffd76a');
        bus.emit('toast', { text: `行き止まりの蜂巣に箱があった！ 研究費${c.money}・しずく×${c.n}`, kind: 'good' });
        void this.save(false);
      }
      return;
    }
    if (this.areaId === 'mastoid_deep_room' && near(ARENA.backStand, 10)) go(ARENA.backArrive, 'いちばん深い蜂巣へ戻った'); // v0.10.1
  }

  private mastoidMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        // 台帳 MED-ME-05・MAS-01・DRL-01（等級A）
        '乳突洞は、乳突洞口で上鼓室とつながり、そこから乳突蜂巣へ空気の部屋が広がります。蜂巣の数・形・大きさは人によって大きく違い、上の前の方は大きく、下の先端へ行くほど小さくなります。蜂巣の壁は粘膜で覆われ、鼓室の粘膜と続いています。',
        '乳突削開術は、蜂巣の間の薄い骨の仕切りを取り除いて、蜂巣を開く手術です。',
        '※部屋の並び・仕切りを崩して進むこと・赤く光る仕切りは演出です。このゲームは医師の監修を受けていません。医学的な説明は公開されている資料の要約で、正確さを保証するものではありません。出典：Radiopaedia「Mastoid air cells」「Mastoid process」、StatPearls「Mastoidectomy」ほか',
      ],
    });
  }

  // ---------------- クリア後の門・エンディングの見直し（v0.9.3：設計レビュー130） ----------------

  /** 頸の門の絵（クリアしたあとだけ見える）・脳の門（鼓室天蓋の扉）を光らせる */
  private setupPostgame(): void {
    const d = NECK_GATE.door;
    this.neckGateImg = this.add.image(d.tx * TILE + 8, d.ty * TILE + 8, 'nsg_door').setTint(0xf0e0c0).setDepth(d.ty * TILE + 8).setVisible(false);
    this.applyPostgame();
  }

  private applyPostgame(): void {
    if (!ear().flags.gameClear) return;
    this.neckGateImg?.setVisible(true);
    this.leftTubeImg?.setVisible(true); // 左の耳管の口（v0.10.0）
    this.tegmenDoorImg?.setTint(0xffe8a0); // 脳の門が開いた（光る）
  }

  /** 門に近づいたとき：教授の言葉（門ごとに1回）と「準備中」の知らせ */
  private checkPostgame(): void {
    const e = ear();
    if (!e.flags.gameClear) return;
    const p = this.player;
    const near = (t: { tx: number; ty: number }, r: number) => Phaser.Math.Distance.Between(p.x, p.y, t.tx * TILE + 8, t.ty * TILE + 8) < r;
    if (this.areaId === 'tymp') {
      const tg = TYMP_SIGNS.find((s) => s.id === 'tegmen');
      if (tg && near(tg, 22) && !e.flags.brainGateTold) {
        e.flags.brainGateTold = true;
        bus.emit('dialog', {
          speaker: '教授（伝声管）',
          lines: ['門は開いた。……だが、この先は脳神経外科の先生たちの領分だ。道が整ったら、案内しよう。'],
          onClose: () => bus.emit('toast', { text: 'サイドストーリー：脳神経外科編（準備中）', kind: 'info' }),
        });
      }
      return;
    }
    if (this.areaId === 'hypo_hall') {
      const at = near(NECK_GATE.stand, 20);
      if (at && !this.neckGateNear) {
        bus.emit('toast', { text: NECK_GATE.text, kind: 'info' });
        if (!e.flags.neckGateTold) {
          e.flags.neckGateTold = true;
          bus.emit('dialog', {
            speaker: '教授（伝声管）',
            lines: ['首の骨の門だ。この先は整形外科の先生たちの領分になる。道が整ったら、知らせる。'],
            onClose: () => bus.emit('toast', { text: 'サイドストーリー：整形外科編（準備中）', kind: 'info' }),
          });
        }
      }
      this.neckGateNear = at;
    }
  }

  /** エンディングをもう一度見る（メニューから。ご褒美はもらえない） */
  private replayEnding(): void {
    const e = ear();
    if (!e.flags.gameClear) return;
    // メニューを閉じたあとにゲームが動き出す（menuClose）ので、少し待ってから止める
    this.time.delayedCall(150, () => {
      this.scene.pause();
      void showEnding({ name: store.data!.series.name, level: e.level, titles: store.data!.series.titles.length, flags: e.flags }).then(() => this.scene.resume());
    });
  }

  // ---------------- 予兆と真珠竜の成竜3体（v0.9.0：設計レビュー124） ----------------

  private adultSprite(kind: AdultKind): Sprite | undefined {
    return this.aliveEnemies().find((s) => (s.getData('st') as EnemyState).def.adult === kind);
  }

  /** 予兆の知らせ（第4部クリアのあと一度だけ。すでにクリアしたセーブでも次に遊んだときに出る） */
  private omen(): void {
    const e = ear();
    if (!e.flags.part4Clear || e.flags.omenTold) return;
    e.flags.omenTold = true;
    this.cameras.main.shake(400, 0.004);
    bus.emit('dialog', {
      speaker: '教授（伝声管）',
      lines: [
        '……聞こえるか。各地で「響き」が乱れている。',
        '上顎洞、扁桃の裏、側頸の奥に、大きな気配がある。鼓室の奥で取り逃がした真珠竜の欠片が、それぞれの場所で育ったのかもしれない。',
        '3つとも鎮めてくれ。真珠の核がそろえば、乱れのもとが見えてくるはずだ。',
      ],
      onClose: () => {
        bus.emit('toast', { text: '予兆：上顎洞・扁桃の裏・側頸の奥に、大きな気配', kind: 'warn' });
        void this.save(false);
      },
    });
  }

  /** 成竜を、その部屋に入ったときに出す */
  private updateAdults(dt: number): void {
    const e = ear();
    if (!e.flags.omenTold || this.dead || !this.player.active) {
      this.adultG?.clear();
      return;
    }
    if (!this.adultG) this.adultG = this.add.graphics().setDepth(2);
    this.adultG.clear();
    for (const k of ADULT_KINDS) {
      const a = ADULTS[k];
      if (e.flags[a.flag] || this.areaId !== a.area) continue;
      if (!this.adultSprite(k)) {
        const at = k === 'bone' ? MAXILLA.core : k === 'split' ? TONSIL_BACK.core : NECK.lat.cyst;
        this.spawnGroup(ADULT_GI[k], { kind: a.enemy as EnemyKind, tx: at.tx, ty: at.ty, zone: -1 }, 1);
        const f = `${a.flag}Seen`;
        if (!e.flags[f]) {
          e.flags[f] = true;
          this.time.delayedCall(300, () => bus.emit('toast', { text: `育った真珠竜……「${a.name}」だ！`, kind: 'warn' }));
        }
      }
    }
    void dt;
  }

  /** 成竜の動き：歩いて近づく → 前触れ → 突進 → 止まる。育ち方ごとの仕掛け */
  private updateAdult(s: Sprite, st: EnemyState, dt: number): void {
    const b = s.body as Body;
    const ai = st.adult!;
    const p = this.player;
    if (this.dead) {
      b.setVelocity(0, 0);
      return;
    }
    const g = this.adultG;
    const dx = p.x - s.x;
    const dy = p.y - s.y;
    const dist = Math.hypot(dx, dy) || 1;
    ai.t -= dt;
    if (ai.phase === 'walk') {
      if (dist > ADULT.keepDist) b.setVelocity((dx / dist) * ADULT.walkSpeed, (dy / dist) * ADULT.walkSpeed);
      else b.setVelocity(0, 0);
      if (ai.t <= 0 && dist < ADULT.chargeRange) {
        ai.phase = 'windup';
        ai.t = ADULT.windupSec;
      } else if (ai.t <= 0) ai.t = 0.5;
    } else if (ai.phase === 'windup') {
      b.setVelocity(0, 0);
      s.setTint(Math.floor(ai.t * 10) % 2 === 0 ? 0xffffff : ADULTS[st.def.adult!].tint);
      ai.vx = dx / dist;
      ai.vy = dy / dist;
      if (ai.t <= 0) {
        const n = nextAdultPhase('windup');
        ai.phase = n.phase;
        ai.t = n.t;
        s.setTint(ADULTS[st.def.adult!].tint);
      }
    } else if (ai.phase === 'charge') {
      b.setVelocity(ai.vx * ADULT.chargeSpeed, ai.vy * ADULT.chargeSpeed);
      if (ai.t <= 0) {
        const n = nextAdultPhase('charge');
        ai.phase = n.phase;
        ai.t = n.t;
      }
    } else {
      b.setVelocity(0, 0);
      if (ai.t <= 0) {
        const n = nextAdultPhase('rest');
        ai.phase = n.phase;
        ai.t = n.t;
      }
    }
    s.setFlipX(dx < 0);
    // 骨を溶かす竜：足元に前触れの輪 → 骨のとけた所
    if (st.def.adult === 'bone') {
      ai.poolT -= dt;
      if (ai.poolT <= 0) {
        ai.poolT = ADULT.poolEvery;
        if (ai.pools.length < ADULT.poolMax) ai.pools.push({ x: p.x, y: p.y + 4, warn: ADULT.poolWarn, t: ADULT.poolSec });
      }
      for (const q of ai.pools) {
        if (q.warn > 0) {
          q.warn -= dt;
          g?.lineStyle(2, 0xe8d8b0, 0.8).strokeCircle(q.x, q.y, ADULT.poolR);
          continue;
        }
        q.t -= dt;
        g?.fillStyle(0xc8b890, 0.45).fillCircle(q.x, q.y, ADULT.poolR);
        g?.lineStyle(1, 0xfff0d0, 0.6).strokeCircle(q.x, q.y, ADULT.poolR);
        if (inPool(p.x, p.y + 4, q.x, q.y) && ai.poolTick <= 0) {
          ai.poolTick = ADULT.poolTick;
          this.hurtPlayer(contactDamage(ADULT.poolDmg, derived().res));
        }
      }
      ai.poolTick -= dt;
      ai.pools = ai.pools.filter((q) => q.warn > 0 || q.t > 0);
    }
    // 分かれる竜：体力が 2/3・1/3 を切るたびに真珠竜の子を出す
    if (st.def.adult === 'split') {
      const n = splitsCrossed(ai.lastHp, st.hp);
      for (let k = 0; k < n * ADULT.splitCount; k++) {
        const sx = s.x + (k % 2 === 0 ? -36 : 36);
        this.spawnGroup(this.nextAdultChildGi++, { kind: 'pearl', tx: Math.floor(sx / TILE), ty: Math.floor(s.y / TILE), zone: -1 }, 1);
      }
      if (n > 0) {
        this.cameras.main.shake(200, 0.006);
        bus.emit('toast', { text: '分かれる竜の体から、小さな竜が分かれ出た！', kind: 'warn' });
      }
    }
    ai.lastHp = st.hp;
    // 殻の固い竜：殻の板の絵（残っている枚数だけ）
    if (st.def.adult === 'shell' && st.plates && g) {
      const off: [number, number][] = [[-10, 8], [10, 8], [0, 20]];
      st.plates.forEach((hp, i) => {
        if (hp <= 0) return;
        g.fillStyle(0xe8f4ff, 0.9).fillRoundedRect(s.x + off[i][0] - 6, s.y + off[i][1] - 4, 12, 8, 2);
        g.lineStyle(1, 0x6080a0, 1).strokeRoundedRect(s.x + off[i][0] - 6, s.y + off[i][1] - 4, 12, 8, 2);
      });
    }
  }

  /** 成竜を倒したとき：医学メモ。3体そろったら教授の話 */
  private adultDown(kind: AdultKind): void {
    const e = ear();
    const a = ADULTS[kind];
    e.flags[a.flag] = true;
    this.adultG?.clear();
    // 分かれ出た子は、竜を倒すと消える
    for (const c of this.aliveEnemies()) {
      const gi = (c.getData('st') as EnemyState).group;
      if (gi >= ADULT_CHILD_GI0 && gi < ADULT_CHILD_GI0 + 900) {
        this.puff(c.x, c.y, 0xffffff);
        c.destroy();
      }
    }
    this.cameras.main.shake(300, 0.006);
    const n = adultsDown(e.flags);
    const memo: Record<AdultKind, string> = {
      // 台帳 MED-CHO-02・05・01（等級A）
      bone: '真珠腫は、圧迫による骨の吸収と、炎症の物質を介した骨の溶解によって、耳小骨・顔面神経管・鼓室天蓋・外側半規管などの骨を侵食しうるとされます。',
      split: '真珠腫が手術で取り切れずに残り、そこから育ったものを「遺残性真珠腫」、取り切った後に新しい陥凹から生じるものを「再発性真珠腫」と呼び、区別されます。',
      shell: '真珠腫は、角化した重層扁平上皮からなる、良性だが広がって周りを壊しうる病変です。',
    };
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [memo[kind], '※欠片が別の場所で違う育ち方をする・骨のとけた所・分かれる・殻の板は演出で、真珠腫の実際の性質や治療を表すものではありません。このゲームは医師の監修を受けていません。出典：StatPearls「Middle Ear Cholesteatoma」ほか'],
      onClose: () => {
        bus.emit('toast', { text: `「${a.name}」を鎮めた！ 真珠の核 ${n}/${ADULT_KINDS.length}`, kind: 'good' });
        if (allAdultsDown(e.flags)) this.time.delayedCall(600, () => this.adultsAllDown());
        else void this.save(false);
      },
    });
  }

  /** 3体とも鎮めたとき（内耳への扉は v0.9.1） */
  private adultsAllDown(): void {
    const e = ear();
    if (e.flags.pearlCoresAll) return;
    e.flags.pearlCoresAll = true;
    this.ovalDoorImg?.setAlpha(0.55); // 前庭窓の扉が開く（v0.9.1）
    const titles = store.data!.series.titles;
    const title = '育った欠片を鎮めた者';
    if (!titles.includes(title)) titles.push(title);
    bus.emit('dialog', {
      speaker: '教授（伝声管）',
      lines: [
        '3つの核がそろったな。……核が、そろって同じほうへ震えている。',
        '鼓室の内側の壁の向こう ── 内耳だ。響きの乱れは、そこから来ている。',
        '鼓室の広間の東の壁 ── 内側の壁の前庭窓の扉が開いた。内耳へ入れる。',
      ],
      onClose: () => {
        bus.emit('toast', { text: `称号「${title}」を手に入れた`, kind: 'good' });
        void this.save(false);
      },
    });
  }

  // ---------------- 第9章 首：側頸嚢胞と甲状腺（v0.8.2：設計レビュー120） ----------------

  private cystSprite(): Sprite | undefined {
    return this.aliveEnemies().find((s) => !!(s.getData('st') as EnemyState).def.cyst);
  }

  private coldbugs(): Sprite[] {
    return this.aliveEnemies().filter((s) => !!(s.getData('st') as EnemyState).def.coldbug);
  }

  private resetLatFx(): void {
    this.latFx = { waveT: CYST.waveEvery, wave: -1, waveHit: false, bugT: CYST.bugEvery / 2, swell: 0, fedAt: this.time.now / 1000 };
    this.latG?.clear();
  }

  /** かぜの粒：主人公を追わず、嚢胞へ向かって進む（嚢胞がいなければ止まる） */
  private moveColdbug(s: Sprite, b: Body): void {
    const c = this.cystSprite();
    if (!c) {
      b.setVelocity(0, 0);
      return;
    }
    const v = pushToward(s.x, s.y, c.x, c.y, CYST.bugSpeed);
    b.setVelocity(v.vx, v.vy);
  }

  /** 側頸：嚢胞を出す・かぜの粒・ふくらむ・しぼむ・ゆらぎの波 */
  private updateLat(dt: number): void {
    if (this.areaId !== 'latneck_room' || this.dead || !this.player.active) {
      this.latG?.clear();
      return;
    }
    const e = ear();
    const p = this.player;
    const la = NECK.lat;
    const fx = this.latFx;
    if (!this.latG) this.latG = this.add.graphics().setDepth(3);
    const g = this.latG;
    g.clear();
    if (e.flags.cystDefeated) return;
    let c = this.cystSprite();
    if (!c) {
      this.spawnGroup(CYST_GI, { kind: 'cyst', tx: la.cyst.tx, ty: la.cyst.ty, zone: -1 }, 1);
      c = this.cystSprite();
      this.resetLatFx();
      if (!e.flags.cystSeen) {
        e.flags.cystSeen = true;
        this.time.delayedCall(300, () => bus.emit('toast', { text: '胸鎖乳突筋の前の縁に、やわらかい大きな嚢胞……！', kind: 'warn' }));
      }
    }
    if (!c) return;
    const now = this.time.now / 1000;
    const cst = c.getData('st') as EnemyState;
    // かぜの粒：部屋の上の端から出て、嚢胞へ向かう
    fx.bugT -= dt;
    if (fx.bugT <= 0) {
      fx.bugT = CYST.bugEvery;
      const room = CYST.bugMax - this.coldbugs().length;
      for (let k = 0; k < Math.min(CYST.bugCount, room); k++) {
        const at = la.bugFrom[k % la.bugFrom.length];
        this.spawnGroup(this.nextColdGi++, { kind: 'coldbug', tx: at.tx, ty: at.ty, zone: -1 }, 1);
      }
      if (!e.flags.coldbugMemo) {
        e.flags.coldbugMemo = true;
        bus.emit('toast', { text: 'かぜの粒が嚢胞へ向かっていく！ 届くと嚢胞がふくらむ', kind: 'warn' });
      }
    }
    // 届いたら消えて、嚢胞がふくらむ（体力が少し戻る）
    for (const q of this.coldbugs()) {
      if (Phaser.Math.Distance.Between(q.x, q.y, c.x, c.y) > CYST.bugReachR) continue;
      q.destroy();
      fx.swell = swellUp(fx.swell);
      fx.fedAt = now;
      cst.hp = Math.min(CYST.hp, cst.hp + swellHealAmount());
      this.popNumber(c.x, c.y - 30, 'ぷくっ', '#e8c0f0');
      this.puff(c.x, c.y - 10, 0xe8d8f4);
    }
    // しばらく届かなければ1段しぼむ
    if (shouldShrink(fx.swell, fx.fedAt, now)) {
      fx.swell -= 1;
      fx.fedAt = now;
      this.popNumber(c.x, c.y - 30, 'しゅん……', '#c0b0d8');
    }
    const base = CYST.scale[fx.swell];
    c.setScale(base * (1 + 0.03 * Math.sin(now * 3)));
    // ゆらぎの波
    fx.waveT -= dt;
    if (fx.waveT <= CYST.waveWindup && fx.waveT > 0) {
      c.setTexture('cyst_f1');
      const on = Math.floor(fx.waveT * 8) % 2 === 0;
      g.lineStyle(2, 0xf0d8ff, on ? 0.8 : 0.3).strokeCircle(c.x, c.y, CYST.waveMaxR[fx.swell]);
    }
    if (fx.waveT <= 0) {
      fx.waveT = CYST.waveEvery;
      fx.wave = 0;
      fx.waveHit = false;
      c.setTexture('cyst');
    }
    if (fx.wave >= 0) {
      fx.wave += dt;
      const r = cystWaveRadius(fx.wave, fx.swell);
      g.lineStyle(CYST.waveWidth, 0xe8d0f8, 0.55).strokeCircle(c.x, c.y, r);
      if (!fx.waveHit && cystWaveHits(Phaser.Math.Distance.Between(p.x, p.y, c.x, c.y), r)) {
        fx.waveHit = true;
        this.hurtPlayer(contactDamage(CYST.waveAtk, derived().res));
      }
      if (fx.wave >= CYST.waveGrow) fx.wave = -1;
    }
    // ふくらみの段（画面の上の小さな印）
    for (let k = 0; k < CYST.swellMax; k++) {
      g.fillStyle(k < fx.swell ? 0xe8a0f0 : 0x605070, 0.9).fillCircle(c.x - 12 + k * 12, c.y - 34 * base, 3);
    }
  }

  /** 側頸嚢胞を倒したとき：下の扉が開く */
  private cystDown(): void {
    const e = ear();
    e.flags.cystDefeated = true;
    for (const q of this.coldbugs()) q.destroy();
    this.latG?.clear();
    this.cameras.main.shake(300, 0.006);
    this.cameras.main.flash(400, 240, 230, 250);
    bus.emit('dialog', { speaker: 'ヒビキ', lines: ['嚢胞がしぼんで、下の扉の前が通れるようになった。'] });
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        // 台帳 MED-BCC-01（等級A）
        '側頸嚢胞（鰓裂嚢胞）は、生まれつきの良性の嚢胞で、首の生まれつきのしこりの約3分の1を占めます。多くは第2鰓裂に由来し、胸鎖乳突筋の前の縁にそって、押しても痛くない、やわらかいしこりとして現れます。上気道の感染のあとに、大きくなったり小さくなったりするしこりとして見つかることが多いとされます。',
        '※かぜの粒が届くとふくらむ・ゆらぎの波は演出で、病気の実際の進み方や治療を表すものではありません。このゲームは医師の監修を受けていません。出典：StatPearls「Branchial Cleft Cyst」',
      ],
      onClose: () => {
        bus.emit('toast', { text: '下の扉が開いた ── 甲状腺へ', kind: 'good' });
        void this.save(false);
      },
    });
  }

  /** 甲状腺：副甲状腺を探す。4つそろうと第4部クリア */
  private updateThyroid(): void {
    if (this.areaId !== 'thyroid_room' || this.dead || !this.player.active) {
      this.thyG?.clear();
      return;
    }
    const e = ear();
    const p = this.player;
    const th = NECK.thyroid;
    if (!this.thyG) this.thyG = this.add.graphics().setDepth(2);
    const g = this.thyG;
    g.clear();
    const t = this.time.now / 1000;
    for (const q of th.parathyroids) {
      const f = `parathyroid${q.id}`;
      const x = q.tx * TILE + 8;
      const y = q.ty * TILE + 8;
      if (e.flags[f]) {
        g.fillStyle(0xc8a040, 0.5).fillCircle(x, y, 3);
        continue;
      }
      g.fillStyle(0xf0c850, 0.9).fillCircle(x, y, 3.5 + 0.8 * Math.sin(t * 4 + q.tx));
      g.lineStyle(1, 0xfff0b0, 0.6).strokeCircle(x, y, 7 + 2 * Math.sin(t * 3));
      if (Phaser.Math.Distance.Between(p.x, p.y, x, y) < 14) {
        e.flags[f] = true;
        const n = th.parathyroids.filter((r) => e.flags[`parathyroid${r.id}`]).length;
        this.popNumber(x, y - 12, `副甲状腺 ${n}/${PARATHYROID_COUNT}`, '#ffe080');
        bus.emit('toast', { text: n < PARATHYROID_COUNT ? `副甲状腺を見つけた（${n}/${PARATHYROID_COUNT}）` : '副甲状腺を4つとも見つけた！', kind: 'good' });
        if (n === 1) this.memoOnceThroat('thyroidMemo', () => this.thyroidMemo());
        if (n >= PARATHYROID_COUNT) this.time.delayedCall(700, () => this.clearPart4());
      }
    }
  }

  private thyroidMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        // 台帳 MED-THY-01・02（等級A）
        '甲状腺は、ふつう左右対称の2つの葉が峡部でつながった形です。峡部は、気管の上の方の第2・第3軟骨輪の高さで気管の前を横切ります。',
        '甲状腺は、副甲状腺・反回神経・血管と接しています。反回神経は気管と食道の間の溝をのぼって喉頭へ向かいます。上の副甲状腺は甲状腺の上の極の近く、下の副甲状腺は下の極にあります。',
        '※部屋の形・副甲状腺を探す仕掛けは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Anatomy, Head and Neck, Thyroid」「Laryngeal Nerves」「Parathyroid, Ectopic Glands」',
      ],
    });
  }

  /** 第9章・第4部クリア：称号・ご褒美、教授の話 */
  private clearPart4(): void {
    const e = ear();
    if (e.flags.part4Clear) return;
    e.flags.part4Clear = true;
    this.cameras.main.flash(600, 252, 244, 236);
    const titles = store.data!.series.titles;
    if (!titles.includes(PART4_CLEAR_REWARD.title)) titles.push(PART4_CLEAR_REWARD.title);
    e.money += PART4_CLEAR_REWARD.money;
    bus.emit('questExp', { amount: PART4_CLEAR_REWARD.exp });
    bus.emit('dialog', { speaker: 'ヒビキ', lines: ['4つの小さな粒を、神経にふれずに見つけ出した。'] });
    bus.emit('dialog', {
      speaker: '教授（伝声管）',
      lines: [
        '見事だ。首の横から甲状腺のうしろまで、よく見て歩いた。',
        '第4部はここまでだ。耳・鼻・のど・首 ── 耳鼻科の世界をひと回りしたな。',
      ],
      onClose: () => {
        bus.emit('toast', { text: `第4部 頭頸部 クリア！ 称号「${PART4_CLEAR_REWARD.title}」・研究費${PART4_CLEAR_REWARD.money}`, kind: 'good' });
        bus.emit('hud');
        void this.save(false);
        this.time.delayedCall(1500, () => this.omen()); // 予兆（v0.9.0）
      },
    });
  }

  // ---------------- 声帯の間とボス「向かい合う二つのこぶ」（v0.7.3：設計レビュー109） ----------------

  private noduleSprites(): Sprite[] {
    return this.aliveEnemies().filter((s) => !!(s.getData('st') as EnemyState).def.nodule);
  }

  private spawnNodule(side: 'L' | 'R', hp?: number): void {
    const t = side === 'L' ? FOLDS.left : FOLDS.right;
    const gi = side === 'L' ? NODULE_GI_L : NODULE_GI_R;
    this.spawnGroup(gi, { kind: 'nodule', tx: t.tx, ty: t.ty, zone: -1 }, 1);
    const q = this.aliveEnemies().find((x) => (x.getData('st') as EnemyState).group === gi);
    if (q) {
      if (side === 'R') q.setFlipX(true);
      if (hp !== undefined) (q.getData('st') as EnemyState).hp = hp;
    }
  }

  /** 声帯の間：こぶを出す・声の線・片方を倒したあとの戻り・帯の絵・戻る扉 */
  private updateFolds(dt: number): void {
    if (this.areaId !== 'folds_room' || this.dead) {
      this.noduleG?.clear();
      return;
    }
    const e = ear();
    const p = this.player;
    const fx = this.noduleFx;
    if (!this.noduleG) this.noduleG = this.add.graphics().setDepth(3);
    const g = this.noduleG;
    g.clear();
    // 左右の白い帯（声帯。演出：開け閉めはしない）
    const bandY0 = FOLDS.roomTop * TILE;
    const bandY1 = (FOLDS.roomBottom + 1) * TILE;
    for (const t of [FOLDS.left, FOLDS.right]) {
      const x = t.tx * TILE + 8;
      g.fillStyle(0xf2e4de, 0.55).fillRoundedRect(x - 6, bandY0 + 6, 12, bandY1 - bandY0 - 12, 5);
    }
    if (Phaser.Math.Distance.Between(p.x, p.y, FOLDS.back.tx * TILE + 8, FOLDS.back.ty * TILE + 8) < 9) {
      this.teleport(FOLDS.subReturn.tx, FOLDS.subReturn.ty);
      this.cameras.main.flash(200, 250, 220, 220);
      bus.emit('toast', { text: '声門の下へ戻った', kind: 'info' });
      return;
    }
    // 両方を倒したら、もう出さない（第3部クリアの話が出るまでの間に、また出ていた：レポート110）
    if (e.flags.part3Clear || e.flags.nodulesDefeated) return;
    // 部屋に入ったときに出す（地図の配置には入れない）
    if (!this.noduleSprites().length && fx.deadAt.L < 0 && fx.deadAt.R < 0) {
      this.noduleFx = { beamT: NODULES.beamEvery, flash: 0, deadAt: { L: -1, R: -1 }, pelletT: NODULES.pelletEvery, pellets: [] };
      this.spawnNodule('L');
      this.spawnNodule('R');
      if (!e.flags.noduleSeen) {
        e.flags.noduleSeen = true;
        this.time.delayedCall(300, () => bus.emit('toast', { text: '声帯の中ほどに、向かい合う二つのこぶ……！', kind: 'warn' }));
      }
    }
    const nods = this.noduleSprites();
    const now = this.time.now / 1000;
    // 片方を倒してから8秒のうちに、もう片方を倒さないと戻る
    for (const side of ['L', 'R'] as const) {
      const d = fx.deadAt[side];
      if (d < 0) continue;
      const left = NODULES.reviveSec - (now - d);
      const t = side === 'L' ? FOLDS.left : FOLDS.right;
      if (left > 0) {
        g.lineStyle(2, 0xffe060, 0.8).strokeCircle(t.tx * TILE + 8, t.ty * TILE + 8, 10 + left * 2);
      }
      if (shouldRevive(d, now, nods.length > 0)) {
        fx.deadAt[side] = -1;
        this.spawnNodule(side, reviveHp());
        this.cameras.main.flash(260, 255, 240, 200);
        this.popNumber(t.tx * TILE + 8, t.ty * TILE - 10, '戻った！', '#ffe060');
        bus.emit('toast', { text: 'こぶが戻ってきた！ 2つを8秒のうちに倒そう', kind: 'warn' });
      }
    }
    // 声の線：2つのこぶのあいだに横一直線（片方しかいなくても、こぶの高さで部屋の端から端まで）
    if (!nods.length) return;
    const lineY = FOLDS.left.ty * TILE + 8;
    fx.beamT -= dt;
    if (fx.beamT <= NODULES.beamWindup && fx.beamT > 0) {
      const on = Math.floor(fx.beamT * 8) % 2 === 0;
      g.lineStyle(2, 0xfff0a0, on ? 0.9 : 0.35).lineBetween(FOLDS.x0 * TILE, lineY, (FOLDS.x1 + 1) * TILE, lineY);
      for (const q of nods) q.setTexture('nodule_f1');
    }
    if (fx.beamT <= 0) {
      fx.beamT = NODULES.beamEvery;
      fx.flash = 0.3;
      for (const q of nods) q.setTexture('nodule');
      this.cameras.main.shake(120, 0.004);
      if (onVoiceLine(p.y, lineY)) this.hurtPlayer(contactDamage(NODULES.beamAtk, derived().res));
    }
    // 声のつぶて：主人公の足元に前触れの輪 → 0.8秒後に当たる（作りながら足した：レポート110）
    fx.pelletT -= dt;
    if (fx.pelletT <= 0) {
      fx.pelletT = NODULES.pelletEvery;
      fx.pellets.push({ x: p.x, y: p.y + 4, t: NODULES.pelletWindup });
    }
    for (const q of fx.pellets) {
      q.t -= dt;
      const k = 1 - Math.max(0, q.t) / NODULES.pelletWindup;
      g.lineStyle(2, 0xff8060, 0.4 + 0.5 * k).strokeCircle(q.x, q.y, NODULES.pelletR);
      g.fillStyle(0xff8060, 0.1 + 0.2 * k).fillCircle(q.x, q.y, NODULES.pelletR * k);
      if (q.t <= 0) {
        this.puff(q.x, q.y, 0xfff0d0);
        if (inPellet(p.x, p.y + 4, q.x, q.y)) this.hurtPlayer(contactDamage(NODULES.pelletAtk, derived().res));
      }
    }
    fx.pellets = fx.pellets.filter((q) => q.t > 0);
    if (fx.flash > 0) {
      fx.flash -= dt;
      g.fillStyle(0xfff4c0, 0.55).fillRect(FOLDS.x0 * TILE, lineY - NODULES.beamHalf, (FOLDS.x1 - FOLDS.x0 + 1) * TILE, NODULES.beamHalf * 2);
    }
  }

  /** こぶを1つ倒したとき：もう片方が残っていれば8秒の数えはじめ。両方そろって倒れたら第3部クリア */
  private noduleDown(group: number): void {
    const side: 'L' | 'R' = group === NODULE_GI_L ? 'L' : 'R';
    const fx = this.noduleFx;
    const others = this.noduleSprites().filter((q) => (q.getData('st') as EnemyState).group !== group);
    if (others.length) {
      fx.deadAt[side] = this.time.now / 1000;
      bus.emit('toast', { text: '片方のこぶがしぼんだ！ 8秒のうちに、もう片方も', kind: 'warn' });
      return;
    }
    fx.deadAt = { L: -1, R: -1 };
    this.noduleG?.clear();
    ear().flags.nodulesDefeated = true;
    this.cameras.main.shake(300, 0.006);
    this.time.delayedCall(900, () => this.clearPart3());
  }

  /** 第3部クリア：称号・ご褒美、教授の話、医学メモ（台帳のまま。治療は書かない） */
  private clearPart3(): void {
    const e = ear();
    if (e.flags.part3Clear) return;
    e.flags.part3Clear = true;
    this.neckOutDoorImg?.setAlpha(0.55); // 外への扉が開く（v0.8.0）
    this.cameras.main.flash(600, 252, 244, 236);
    const titles = store.data!.series.titles;
    if (!titles.includes(PART3_CLEAR_REWARD.title)) titles.push(PART3_CLEAR_REWARD.title);
    e.money += PART3_CLEAR_REWARD.money;
    bus.emit('questExp', { amount: PART3_CLEAR_REWARD.exp });
    bus.emit('dialog', { speaker: 'ヒビキ', lines: ['二つのこぶがしぼんで、声帯の間が静かになった。'] });
    bus.emit('dialog', {
      speaker: '教授（伝声管）',
      lines: ['見事だ。のどの入口から声帯まで、よく歩き通した。', '第3部はここまでだ。この先は首 ── 頭頸部だ。扁桃の裏の東の壁に「外への扉」が開いた。そこから咽頭の外側へ出られる。'],
    });
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        // 台帳 MED-LAR-03（等級A）
        '声帯結節（vocal fold nodules）は、声の使いすぎや無理な使い方でできる、よくある声帯の病変です。両側の声帯の中ほどに、向かい合って小さなこぶができ、声がかすれます。',
        '※声の線・片方を倒しても戻る仕掛けは演出で、病気の実際の進み方や治療を表すものではありません。このゲームは医師の監修を受けていません。出典：StatPearls「Dysphonia」、InformedHealth.org「Vocal nodules」',
      ],
      onClose: () => {
        bus.emit('toast', { text: `第3部 咽喉 クリア！ 称号「${PART3_CLEAR_REWARD.title}」・研究費${PART3_CLEAR_REWARD.money}`, kind: 'good' });
        bus.emit('hud');
        void this.save(false);
      },
    });
  }

  // ---------------- 第7章 下咽頭・喉頭（v0.7.2：設計レビュー107） ----------------

  /** 喉頭蓋の扉・声門の扉（見えない壁）・食道の口・箱の見た目 */
  private setupLarynx(): void {
    const e = ear();
    const at = (t: { tx: number; ty: number }) => [t.tx * TILE + 8, t.ty * TILE + 8] as const;
    const h = LARYNX.hall;
    const v = LARYNX.vest;
    const mkZone = (x0: number, x1: number, row: number) => {
      const w = (x1 - x0 + 1) * TILE;
      const z = this.add.zone(x0 * TILE + w / 2, row * TILE + 8, w, TILE);
      this.physics.add.existing(z, true);
      (z.body as Phaser.Physics.Arcade.StaticBody).enable = false;
      this.physics.add.collider(this.player, z);
      return z;
    };
    this.epiZone = mkZone(9, 11, h.door.ty);
    this.glottisZone = mkZone(v.glottisX0, v.glottisX1, v.glottisRow);
    this.larynxG = this.add.graphics().setDepth(3);
    // 食道の口（梨状陥凹の奥。暗い穴：演出）
    for (const pk of LARYNX.pockets) {
      const g = this.add.graphics().setDepth(2);
      g.fillStyle(0x200608, 0.9).fillEllipse(pk.mouth.tx * TILE + 8, pk.mouth.ty * TILE + 9, 14, 10);
      g.lineStyle(1, 0x8a3040, 0.8).strokeEllipse(pk.mouth.tx * TILE + 8, pk.mouth.ty * TILE + 9, 14, 10);
    }
    this.larynxChestImgs = LARYNX.pockets.map((pk) =>
      this.add.image(...at(pk.chest), e.flags[`pyrChest${pk.side}`] ? 'nook_chest1' : 'nook_chest0').setDepth(pk.chest.ty * TILE + 8),
    );
    this.larynxChestImgs.push(this.add.image(...at(v.chest), e.flags.subglotChest ? 'nook_chest1' : 'nook_chest0').setDepth(v.chest.ty * TILE + 8));
  }

  /** 見えない壁を、主人公が重なっていないときだけ立てる（閉じ込めない） */
  private setZoneSolid(z: Phaser.GameObjects.Zone | null, solid: boolean): boolean {
    if (!z) return false;
    const body = z.body as Phaser.Physics.Arcade.StaticBody;
    if (solid && !body.enable) {
      const pb = this.player.body as Body;
      const zx = z.x - z.width / 2;
      const zy = z.y - z.height / 2;
      if (pb.right > zx && pb.left < zx + z.width && pb.bottom > zy && pb.top < zy + z.height) return true; // 重なっている
    }
    body.enable = solid;
    return false;
  }

  /** 飲みこみの波（広間）・声門の扉（前庭）・扉の行き来・箱・医学メモ */
  private updateLarynx(dt: number): void {
    this.pushVX = 0;
    this.pushVY = 0;
    const g = this.larynxG;
    g?.clear();
    const inHall = this.areaId === 'hypo_hall';
    const inVest = this.areaId === 'larynx_vest';
    if (!this.player.active || this.dead || (!inHall && !inVest)) return;
    const e = ear();
    const p = this.player;
    const fx = this.larynxFx;
    const near = (t: { tx: number; ty: number }, r: number) => Phaser.Math.Distance.Between(p.x, p.y, t.tx * TILE + 8, t.ty * TILE + 8) < r;
    const go = (t: { tx: number; ty: number }, toast?: string) => {
      this.teleport(t.tx, t.ty);
      this.cameras.main.flash(200, 250, 220, 220);
      if (toast) bus.emit('toast', { text: toast, kind: 'info' });
    };
    const h = LARYNX.hall;
    const v = LARYNX.vest;
    if (inHall) {
      fx.swallowT += dt;
      const ph = swallowPhase(fx.swallowT);
      const dx = h.door.tx * TILE + 8;
      const dy = h.door.ty * TILE + 8;
      if (ph === 'warn' && fx.lastSwallow !== 'warn') {
        this.popNumber(dx, dy - 20, 'ごくん……', '#ffe0a0');
        if (!e.flags.swallowMemo) {
          e.flags.swallowMemo = true;
          bus.emit('toast', { text: '飲みこみの波が来る！ 喉頭蓋の扉が閉じ、床が食道の口へ流れる', kind: 'warn' });
          this.time.delayedCall(2600, () => this.swallowMemo());
        }
      }
      fx.lastSwallow = ph;
      // 喉頭蓋の扉：波の間は閉じる
      this.setZoneSolid(this.epiZone, ph === 'active');
      if (g) {
        const closed = ph === 'active';
        g.fillStyle(closed ? 0xe8a0a0 : 0xd07880, closed ? 0.95 : 0.55).fillRoundedRect(9 * TILE - 2, h.door.ty * TILE + (closed ? 1 : 10), 3 * TILE + 4, closed ? 14 : 5, 4);
        if (ph === 'warn') g.lineStyle(2, 0xffe060, 0.8).strokeRoundedRect(9 * TILE - 2, h.door.ty * TILE + 1, 3 * TILE + 4, 14, 4);
      }
      if (ph === 'active') {
        // 床が近い方の食道の口へ流れる
        const pk = LARYNX.pockets.reduce((a, b) =>
          Math.hypot(p.x - (a.mouth.tx * TILE + 8), p.y - (a.mouth.ty * TILE + 8)) <= Math.hypot(p.x - (b.mouth.tx * TILE + 8), p.y - (b.mouth.ty * TILE + 8)) ? a : b,
        );
        const mx = pk.mouth.tx * TILE + 8;
        const my = pk.mouth.ty * TILE + 8;
        // 広間にいるときは、まずくぼみの入口（披裂喉頭蓋ひだの上の端）へ、くぼみの中では食道の口へ押す
        // （まっすぐ食道の口へ押すと、ひだの壁に押しつけられたままになった：レポート108）
        const ptx = Math.floor(p.x / TILE);
        const inPocket = pk.side === 'L' ? ptx <= pk.x1 : ptx >= pk.x0;
        const ex = (pk.side === 'L' ? pk.x1 : pk.x0) * TILE + 8; // くぼみの入口の1マス内側（入口で止まらないように）
        const ey = (h.foldTop - 1) * TILE + 4;
        const pv = inPocket ? pushToward(p.x, p.y, mx, my, SWALLOW.push) : pushToward(p.x, p.y, ex, ey, SWALLOW.push);
        this.pushVX = pv.vx;
        this.pushVY = pv.vy;
        if (g) for (const q of LARYNX.pockets) g.lineStyle(2, 0xffe0a0, 0.5).strokeCircle(q.mouth.tx * TILE + 8, q.mouth.ty * TILE + 9, 9 + (fx.swallowT * 20) % 8);
        if (Math.hypot(p.x - mx, p.y - my) < SWALLOW.mouthR) {
          go(h.arrive, '飲みこまれそうになった！ 広間の上まで押し戻された');
          return;
        }
      }
      // 梨状陥凹に初めて入ったとき
      const tx = Math.floor(p.x / TILE);
      if ((tx <= 2 || tx >= 17) && !e.flags.pyrMemo) {
        e.flags.pyrMemo = true;
        this.time.delayedCall(300, () => this.pyriformMemo());
      }
      // 箱（梨状陥凹の奥）
      LARYNX.pockets.forEach((pk, i) => {
        const f = `pyrChest${pk.side}`;
        if (!e.flags[f] && near(pk.chest, 18)) {
          e.flags[f] = true;
          this.larynxChestImgs[i]?.setTexture('nook_chest1');
          const cx = pk.chest.tx * TILE + 8;
          const cy = pk.chest.ty * TILE;
          for (let k = 0; k < 3; k++) this.gainMaterial('m_drop', cx + (k - 1) * 10, cy + 14);
          e.money += 1500;
          this.popNumber(cx, cy - 6, '研究費+1500', '#ffd76a');
          bus.emit('toast', { text: `梨状陥凹（${pk.side === 'L' ? '左' : '右'}）の箱を開けた！ しずく×3・研究費1500`, kind: 'good' });
          bus.emit('hud');
          void this.save(false);
        }
      });
      // 戻る・喉頭蓋の扉（波の間は通れない）
      if (near(h.back, 9)) return go(LARYNX.hubReturn, '口峡の広間へ戻った');
      if (ph !== 'active' && near(h.door, 10)) {
        go(v.arrive, '喉頭蓋の扉をくぐって、喉頭へ');
        if (!e.flags.vestMemo) {
          e.flags.vestMemo = true;
          this.time.delayedCall(500, () => this.vestibuleMemo());
        }
        return;
      }
      return;
    }
    // 喉頭の前庭：声門の扉
    fx.glottisT += dt;
    const gp = glottisPhase(fx.glottisT);
    const overlapped = this.setZoneSolid(this.glottisZone, gp === 'closed');
    if (gp === 'closed' && overlapped) {
      // 声帯のあいだにいるときに閉じた：上へ戻す
      this.teleport(v.pushBack.tx, v.pushBack.ty);
      bus.emit('toast', { text: '声門が閉じて、押し戻された', kind: 'info' });
      this.setZoneSolid(this.glottisZone, true);
    }
    if (gp === 'closed' && fx.lastGlottis !== 'closed' && !e.flags.glottisMemo) {
      e.flags.glottisMemo = true;
      this.time.delayedCall(400, () => this.glottisMemo());
    }
    fx.lastGlottis = gp;
    if (g) {
      // 声帯（白い2本の帯）：開くと左右に離れ、閉じると真ん中で合わさる
      const y = v.glottisRow * TILE + 8;
      const x0 = v.glottisX0 * TILE;
      const x1 = (v.glottisX1 + 1) * TILE;
      const mid = (x0 + x1) / 2;
      const gap = gp === 'open' ? 26 : gp === 'warn' ? 12 : 0;
      g.fillStyle(0xf4ece4, 1).fillRoundedRect(x0 - 6, y - 5, mid - gap / 2 - x0 + 6, 10, 4);
      g.fillStyle(0xf4ece4, 1).fillRoundedRect(mid + gap / 2, y - 5, x1 + 6 - mid - gap / 2, 10, 4);
      if (gp === 'warn') g.lineStyle(2, 0xffe060, 0.8).strokeRect(x0 - 6, y - 7, x1 - x0 + 12, 14);
    }
    if (!e.flags.subglotChest && near(v.chest, 18)) {
      e.flags.subglotChest = true;
      this.larynxChestImgs[2]?.setTexture('nook_chest1');
      const cx = v.chest.tx * TILE + 8;
      const cy = v.chest.ty * TILE;
      for (let k = 0; k < 5; k++) this.gainMaterial('m_drop', cx + (k - 2) * 10, cy + 14);
      e.money += 2500;
      this.popNumber(cx, cy - 6, '研究費+2500', '#ffd76a');
      bus.emit('toast', { text: '声門の下の箱を開けた！ しずく×5・研究費2500', kind: 'good' });
      bus.emit('hud');
      void this.save(false);
    }
    if (near(FOLDS.door, 9)) {
      go(FOLDS.arrive, e.flags.part3Clear ? '声帯の間へ' : '声帯の間へ。左右から、向かい合う声が響く……');
      return;
    }
    if (near(v.back, 9)) return go(h.fromVest, '下咽頭の広間へ戻った');
  }

  private swallowMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '飲みこむとき、食べ物は後ろの食道へ送られます。喉頭は上へ動き、喉頭蓋が後ろへ倒れて喉頭の入口をふさぎ、声帯も閉じます。上食道括約筋がゆるんで、食べ物が食道へ入ります。',
        '※波の間隔・床の流れ・食道の口の位置は演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Anatomy, Head and Neck, Laryngopharynx」「Larynx」',
      ],
    });
  }

  private pyriformMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '下咽頭は喉頭蓋より下の部分で、下は上食道括約筋までです。梨状陥凹は、喉頭の入口の両わきにある洋なしの形のくぼみで、内側に披裂喉頭蓋ひだがあります。',
        '※くぼみの広さ・箱は演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Anatomy, Head and Neck, Laryngopharynx」',
      ],
    });
  }

  private vestibuleMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '喉頭は、肺を誤嚥から守る・声帯を震わせて声を出す・咳の反射を助ける、などの働きをもちます。声門上（喉頭蓋・仮声帯まで）・声門（声帯）・声門下（輪状軟骨の下の端まで）に分かれます。',
        '※部屋の形・仮声帯のふくらみは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Anatomy, Head and Neck: Cervical, Respiratory, Larynx, and Cricoarytenoid」',
      ],
    });
  }

  private glottisMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '息をするときは声帯が開いて（外転）通り道が広がり、声を出すときは声帯が閉じます（内転）。',
        '※開け閉めの間隔は演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Anatomy, Head and Neck: Cervical, Respiratory, Larynx, and Cricoarytenoid」',
      ],
    });
  }

  // ---------------- 扁桃の裏とボス「膿の袋」（v0.7.1：設計レビュー105） ----------------

  private abscessSprite(): Sprite | null {
    return this.aliveEnemies().find((s) => !!(s.getData('st') as EnemyState).def.abscess) ?? null;
  }

  private abscessSummonsAlive(): number {
    return this.aliveEnemies().filter((s) => {
      const g = (s.getData('st') as EnemyState).group;
      return g >= ABSCESS_SUMMON_GI0 && g < ABSCESS_SUMMON_GI0 + 900;
    }).length;
  }

  private resetAbscessFx(): void {
    this.abscessFx = { waveT: ABSCESS.waveEvery, waveAge: -1, hit: false, summonT: ABSCESS.summonEvery, hotT: 0 };
    this.abscessG?.clear();
  }

  /** 膿の袋を出す・ふくらむ波・鎖の球菌を呼ぶ・熱い床 */
  private updateAbscess(dt: number): void {
    if (this.areaId !== 'tonsil_back' || this.dead) {
      this.abscessG?.clear();
      return;
    }
    const e = ear();
    if (!this.abscessG) this.abscessG = this.add.graphics().setDepth(3);
    const g = this.abscessG;
    g.clear();
    // 部屋に入ったときに出す（地図の配置には入れない：ほかの場所の乱数の並びを変えないため）
    if (!e.flags.abscessDefeated && !this.abscessSprite()) {
      this.resetAbscessFx();
      this.spawnGroup(ABSCESS_GI, { kind: 'abscess', tx: TONSIL_BACK.core.tx, ty: TONSIL_BACK.core.ty, zone: -1 }, 1);
      if (!e.flags.abscessSeen) {
        e.flags.abscessSeen = true;
        this.time.delayedCall(300, () => bus.emit('toast', { text: '扁桃の裏に、ぱんぱんにふくれた袋……膿の袋だ！', kind: 'warn' }));
      }
    }
    const sac = this.abscessSprite();
    if (!sac) return;
    const st = sac.getData('st') as EnemyState;
    const fx = this.abscessFx;
    const cx = sac.x;
    const cy = sac.y + 6;
    const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, cx, cy);
    // 熱い床（体力が半分を切ったあと）
    if (isHot(st.hp, st.def.hp)) {
      g.fillStyle(0xff6030, 0.16).fillCircle(cx, cy, ABSCESS.hotR);
      g.lineStyle(1, 0xff9050, 0.5).strokeCircle(cx, cy, ABSCESS.hotR);
      fx.hotT -= dt;
      if (inHotFloor(dist) && fx.hotT <= 0) {
        fx.hotT = ABSCESS.hotTick;
        this.hurtPlayer(contactDamage(ABSCESS.hotDmg, derived().res));
      }
    }
    // ふくらむ波：前触れ（袋が光る・予告の輪）→ 輪が外へ広がる
    fx.waveT -= dt;
    if (fx.waveT <= ABSCESS.waveWindup && fx.waveAge < 0) {
      const k = 1 - Math.max(0, fx.waveT) / ABSCESS.waveWindup;
      sac.setTexture('abscess_f1');
      sac.setScale(1 + 0.06 * k);
      g.lineStyle(1, 0xffe060, 0.25 + 0.45 * k).strokeCircle(cx, cy, ABSCESS.waveMaxR);
    }
    if (fx.waveT <= 0 && fx.waveAge < 0) {
      fx.waveAge = 0;
      fx.hit = false;
      fx.waveT = ABSCESS.waveEvery;
      sac.setTexture('abscess');
      sac.setScale(1);
      this.cameras.main.shake(140, 0.004);
    }
    if (fx.waveAge >= 0) {
      fx.waveAge += dt;
      const r = waveRadius(fx.waveAge);
      if (r === null) {
        fx.waveAge = -1;
      } else {
        g.lineStyle(ABSCESS.waveWidth, 0xffd860, 0.55).strokeCircle(cx, cy, r);
        if (!fx.hit && abscessWaveHits(dist, r)) {
          fx.hit = true;
          this.hurtPlayer(contactDamage(ABSCESS.waveAtk, derived().res));
        }
      }
    }
    // 鎖の球菌を呼ぶ（同時に3つまで）
    fx.summonT -= dt;
    if (fx.summonT <= 0) {
      fx.summonT = ABSCESS.summonEvery;
      if (canSummonChain(this.abscessSummonsAlive())) {
        const sx = cx + (Math.random() < 0.5 ? -44 : 44);
        const sy = cy - 8;
        this.spawnGroup(this.nextAbscessGi++, { kind: 'chain', tx: Math.floor(sx / TILE), ty: Math.floor(sy / TILE), zone: -1 }, 1);
        this.puff(sx, sy, 0xc08ce0);
      }
    }
  }

  /** 膿の袋を倒したとき：呼んだ菌が消え、袋がしぼむ → 第6章クリア */
  private defeatAbscess(): void {
    for (const c of this.aliveEnemies()) {
      const cg = (c.getData('st') as EnemyState).group;
      if (cg >= ABSCESS_SUMMON_GI0 && cg < ABSCESS_SUMMON_GI0 + 900) {
        this.tweens.killTweensOf(c);
        this.puff(c.x, c.y, 0xffffff);
        c.destroy();
      }
    }
    ear().flags.abscessDefeated = true;
    this.abscessG?.clear();
    this.cameras.main.shake(300, 0.006);
    this.time.delayedCall(900, () => this.clearCh6());
  }

  /** 第6章クリア：称号・ご褒美、教授の話、医学メモ（台帳のまま。治療は書かない） */
  private clearCh6(): void {
    const e = ear();
    if (e.flags.ch6Clear) return;
    e.flags.ch6Clear = true;
    this.hypoDoorImg?.setAlpha(0.55); // 下咽頭への扉が開く（v0.7.2）
    this.cameras.main.flash(600, 250, 236, 228);
    const titles = store.data!.series.titles;
    if (!titles.includes(CH6_CLEAR_REWARD.title)) titles.push(CH6_CLEAR_REWARD.title);
    e.money += CH6_CLEAR_REWARD.money;
    bus.emit('questExp', { amount: CH6_CLEAR_REWARD.exp });
    bus.emit('dialog', { speaker: 'ヒビキ', lines: ['袋がしぼんで、扁桃の裏の熱気がひいていった。'] });
    bus.emit('dialog', {
      speaker: '教授（伝声管）',
      lines: ['よくやった。中咽頭はひと区切りだ。', '口峡の広間の下の扉が開いた。その先は下咽頭と喉頭だ。'],
    });
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        // 台帳 MED-TON-05（等級A）
        '扁桃周囲膿瘍（peritonsillar abscess）は、扁桃の被膜と、そのまわりの筋（上咽頭収縮筋）の間に膿がたまるものです。急性扁桃炎のあとに起こることが多く、首の深い所の感染ではいちばん多いとされ、20〜40歳に多くみられます。',
        '※ふくらむ波・菌を呼ぶ・熱い床は演出で、病気の実際の進み方や治療を表すものではありません。このゲームは医師の監修を受けていません。出典：StatPearls「Peritonsillar Abscess」「Neck Abscess」',
      ],
      onClose: () => {
        bus.emit('toast', { text: `第6章 中咽頭 クリア！ 称号「${CH6_CLEAR_REWARD.title}」・研究費${CH6_CLEAR_REWARD.money}`, kind: 'good' });
        bus.emit('hud');
        void this.save(false);
      },
    });
  }

  // ---------------- 上顎洞とボス「真菌の塊」（v0.6.3：設計レビュー100） ----------------

  private fungusCore(): Sprite | null {
    return this.aliveEnemies().find((s) => (s.getData('st') as EnemyState).def.fungus === 'core') ?? null;
  }

  private shardsAlive(): number {
    return this.aliveEnemies().filter((s) => (s.getData('st') as EnemyState).def.fungus === 'shard').length;
  }

  private fungusSporesAlive(): number {
    // 40100〜49999 だけ数える（v0.7.0：中咽頭の白い粒 50000〜 が数に入らないように）
    return this.aliveEnemies().filter((s) => {
      const g = (s.getData('st') as EnemyState).group;
      return g >= FUNGUS_SPORE_GI0 && g < THROAT_GI0;
    }).length;
  }

  /** 満ち引き・胞子の時間・分かれたかどうかを最初に戻す（真菌の塊を出すとき・倒れて戻ったとき） */
  private resetFungusFx(): void {
    this.fungusFx = { tideT: 0, sporeT: FUNGUS.sporeEvery, split: false, mouthT: 0 };
  }

  /** 上顎洞：液を描く・液の中で遅くなる・真菌の塊を出す・満ち引き・胞子・本体が戻る */
  private updateMaxilla(dt: number): void {
    const g = this.maxLiquid;
    if (this.areaId !== 'maxillary') {
      g?.clear();
      return;
    }
    const e = ear();
    const fx = this.fungusFx;
    // 真菌の塊は、部屋に入ったときに出す（地図の配置には入れない：ほかの場所の乱数の並びを変えないため）
    if (!this.dead && !e.flags.fungusDefeated && !this.fungusCore()) {
      this.resetFungusFx();
      this.spawnGroup(FUNGUS_GI0, { kind: 'fungus', tx: MAXILLA.core.tx, ty: MAXILLA.core.ty, zone: -1 }, 1);
      if (!e.flags.fungusSeen) {
        e.flags.fungusSeen = true;
        this.time.delayedCall(300, () => bus.emit('toast', { text: '液の底に、毛羽立った大きな塊……真菌の塊だ！', kind: 'warn' }));
      }
    }
    const core = this.fungusCore();
    // 液の満ち引き（倒したあとは低いまま）
    let tide = { phase: 'low' as string, row: FUNGUS.lowRow as number };
    if (core && !this.dead) {
      fx.tideT += dt;
      tide = tideAt(fx.tideT);
    }
    if (g) {
      g.clear();
      const y0 = tide.row * TILE;
      const y1 = (MAXILLA.roomBottom + 1) * TILE;
      g.fillStyle(0x6a9ab0, 0.42).fillRect(TILE, y0, 18 * TILE, y1 - y0);
      const warn = tide.phase === 'warn' && Math.floor(fx.tideT * 8) % 2 === 0;
      g.lineStyle(2, warn ? 0xfff0a0 : 0xd8f0ff, warn ? 0.95 : 0.7).lineBetween(TILE, y0, 19 * TILE, y0);
    }
    if (!this.dead && inLiquid(this.player.y + 4, tide.row, TILE)) {
      this.slowUntil = Math.max(this.slowUntil, this.time.now + 120);
      this.slowMul = FUNGUS.slowMul;
    }
    if (!core || this.dead) return;
    const st = core.getData('st') as EnemyState;
    const n = this.shardsAlive();
    // かけらが残っている間、本体が戻る
    if (fx.split) st.hp = regenCore(st.hp, st.def.hp, dt, n);
    // 胞子をまく（口を開く）
    fx.sporeT -= dt;
    if (fx.sporeT <= 0) {
      fx.sporeT = sporeInterval(fx.split, n);
      const k = sporesToRelease(this.fungusSporesAlive());
      for (let i = 0; i < k; i++) {
        const x = core.x + (i === 0 ? -22 : 22);
        const y = core.y - 26;
        this.spawnGroup(this.nextFungusSporeGi++, { kind: 'spore', tx: Math.floor(x / TILE), ty: Math.floor(y / TILE), zone: -1 }, 1);
        this.puff(x, y, 0xd8e8b0);
      }
      if (k > 0) {
        core.setTexture('fungus_f1');
        fx.mouthT = 0.6;
      }
    }
    if (fx.mouthT > 0) {
      fx.mouthT -= dt;
      if (fx.mouthT <= 0) core.setTexture('fungus');
    }
  }

  /** 体力が半分になったとき：3つのかけらに分かれ、本体は殻にこもる */
  private splitFungus(core: Sprite): void {
    this.fungusFx.split = true;
    for (let i = 0; i < FUNGUS.shards; i++) {
      const [dx, dy] = FUNGUS.shardSlots[i];
      const x = core.x + dx;
      const y = core.y + dy;
      this.spawnGroup(FUNGUS_GI0 + 1 + i, { kind: 'fungus_shard', tx: Math.floor(x / TILE), ty: Math.floor(y / TILE), zone: -1 }, 1);
      this.puff(x, y, 0xc8d4a8);
    }
    core.setTint(0x9aa48a);
    this.time.delayedCall(400, () => core.active && core.clearTint());
    this.cameras.main.shake(220, 0.005);
    bus.emit('toast', { text: '塊が3つのかけらに分かれた！ 本体は殻にこもった', kind: 'warn' });
  }

  /** 真菌の塊を倒したとき：かけら・胞子が消え、液が引く → 第2部クリア */
  private defeatFungus(st: EnemyState): void {
    for (const c of this.aliveEnemies()) {
      const cg = (c.getData('st') as EnemyState).group;
      if (cg >= FUNGUS_GI0 && cg < THROAT_GI0) {
        this.tweens.killTweensOf(c);
        this.puff(c.x, c.y, 0xffffff);
        c.destroy();
      }
    }
    this.groupSpawn.delete(st.group);
    this.groupsDead.delete(st.group);
    ear().flags.fungusDefeated = true;
    this.cameras.main.shake(300, 0.006);
    this.time.delayedCall(900, () => this.clearPart2());
  }

  /** 第2部クリア：称号・ご褒美、教授の話、医学メモ（台帳のまま。治療は書かない） */
  private clearPart2(): void {
    const e = ear();
    if (e.flags.part2Clear) return;
    e.flags.part2Clear = true;
    this.cameras.main.flash(600, 240, 248, 232);
    const titles = store.data!.series.titles;
    if (!titles.includes(PART2_CLEAR_REWARD.title)) titles.push(PART2_CLEAR_REWARD.title);
    e.money += PART2_CLEAR_REWARD.money;
    bus.emit('questExp', { amount: PART2_CLEAR_REWARD.exp });
    bus.emit('dialog', { speaker: 'ヒビキ', lines: ['塊がほどけて、底の液に沈んでいった。上顎洞が、しんと静かになった。'] });
    bus.emit('dialog', {
      speaker: '教授（伝声管）',
      lines: ['見事だ。鼻腔から副鼻腔のいちばん奥まで、よく歩き通した。', '第2部はここまでだ。次の部の準備ができたら、また伝えよう。'],
    });
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        // 台帳 MED-RHI-05（等級A）
        '副鼻腔の真菌の塊（fungal ball）は、粘膜の外で真菌の菌糸が密に固まったものです。いちばん多いのは上顎洞（約94%）で、免疫が正常な人に起こることが多いとされます。',
        '※液の満ち引き・胞子・かけらに分かれる仕掛けは演出で、実際の育ち方や治療を表すものではありません。このゲームは医師の監修を受けていません。出典：Medicina 2019「Invasive and Non-Invasive Fungal Rhinosinusitis」、J Clin Imaging Sci 2016「Sinonasal Fungal Infections and Complications」',
      ],
      onClose: () => {
        bus.emit('toast', { text: `第2部 鼻 クリア！ 称号「${PART2_CLEAR_REWARD.title}」・研究費${PART2_CLEAR_REWARD.money}`, kind: 'good' });
        bus.emit('hud');
        void this.save(false);
      },
    });
  }

  /** 上顎洞に初めて入ったとき（台帳 MED-SIN-04） */
  private maxMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '上顎洞は上顎骨の中のピラミッド形の空洞で、副鼻腔でいちばん大きい（大人で約15 mL）。天井は眼窩の床、床は奥歯の根に近く、出口が内側の壁の高い所にあるため、液がたまりやすいとされます。',
        '※部屋の形・液の満ち引き・液の中で遅くなるのは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Nose Paranasal Sinuses」「Sinus Function and Development」',
      ],
    });
  }

  /** 奥の上鼓室の行き来（骨のすき間・小さな穴）と、ご褒美の箱 */
  private checkDeepAttic(): void {
    const p = this.player;
    const e = ear();
    const near = (t: { tx: number; ty: number }, r: number) => Phaser.Math.Distance.Between(p.x, p.y, t.tx * TILE + 8, t.ty * TILE + 8) < r;
    const go = (t: { tx: number; ty: number }, toast?: string) => {
      this.teleport(t.tx, t.ty);
      this.cameras.main.flash(200, 240, 236, 250);
      if (toast) bus.emit('toast', { text: toast, kind: 'info' });
    };
    if (e.flags.atticInnerBroken && near(DEEP.gap, 9)) return go(DEEP.arrive, '骨のすき間を抜けて、奥の上鼓室へ');
    if (near(DEEP.back, 9)) return go(DEEP.atticReturn);
    if (near(DEEP.hole, 10)) return go(DEEP.nookArrive, '小さな穴をくぐって、くぼみへ');
    if (near(DEEP.nookExit, 9)) return go(DEEP.holeReturn);
    if (!e.flags.nookChest && near(DEEP.chest, 20)) {
      e.flags.nookChest = true;
      this.chestImg?.setTexture('nook_chest1');
      for (let i = 0; i < 3; i++) this.gainMaterial('m_pearl', DEEP.chest.tx * TILE + 8 + (i - 1) * 10, DEEP.chest.ty * TILE + 14);
      e.money += 300;
      this.popNumber(DEEP.chest.tx * TILE + 8, DEEP.chest.ty * TILE - 6, '研究費+300', '#ffd76a');
      bus.emit('toast', { text: '骨の箱を開けた！ 真珠のうろこ×3・研究費300', kind: 'good' });
      bus.emit('hud');
      void this.save(false);
    }
  }

  /** 焼灼：一番近い敵（射程80）の足元に円を出す。敵がいなければ使わない */
  private castCautery(): boolean {
    const px = this.player.x;
    const py = this.player.y;
    const t = nearestInRange(px, py, CAUTERY_RANGE, this.attackTargets(CAUTERY_RANGE), this.enemyExtra);
    if (!t) {
      bus.emit('toast', { text: '近くに焼く相手がいない' });
      return false;
    }
    // ボスは主人公に近い縁に出す（大きい敵の中心は遠いため）
    const st = t.getData('st') as EnemyState;
    const big = (st.def.size ?? 16) > 16;
    const x = big ? Phaser.Math.Clamp(px, t.x - 30, t.x + 30) : t.x;
    const y = big ? t.y + 18 : t.y;
    const g = this.add.graphics().setDepth(3);
    this.burns.push({ x, y, t: CAUTERY_SEC, tick: 0, g });
    return true;
  }

  private updateBurns(dt: number): void {
    const CAUTERY_R = CAUTERY_RADIUS * (1 + (this.burns.length ? petSkills().cauteryPct : 0)); // ニゲルのスキル（v0.3.3）
    for (const b of this.burns) {
      b.t -= dt;
      b.tick -= dt;
      // 見た目：ゆらめく橙の円
      const flick = 0.25 + 0.1 * Math.sin(this.time.now / 60);
      b.g.clear();
      b.g.fillStyle(0xff8a3a, flick * Math.min(1, b.t / 0.4));
      b.g.fillCircle(b.x, b.y, CAUTERY_R);
      b.g.lineStyle(1, 0xffd27a, 0.7 * Math.min(1, b.t / 0.4));
      b.g.strokeCircle(b.x, b.y, CAUTERY_R);
      if (b.tick <= 0 && b.t > 0) {
        b.tick = CAUTERY_TICK;
        for (const s of this.targets()) {
          const d = Math.hypot(s.x - b.x, s.y - b.y);
          if (d - this.enemyExtra(s) > CAUTERY_R) continue;
          const st = s.getData('st') as EnemyState;
          st.regenBlockT = CAUTERY_TICK + 0.1; // 円の中にいる間は再生が止まる
          this.spellHit(s, SPELLS.cautery.mult, 0);
        }
        this.puff(b.x + (this.fxRand() - 0.5) * CAUTERY_R, b.y + (this.fxRand() - 0.5) * CAUTERY_R, 0xffb060);
      }
    }
    for (const b of this.burns.filter((v) => v.t <= 0)) b.g.destroy();
    this.burns = this.burns.filter((v) => v.t > 0);
  }

  private clearBurns(): void {
    for (const b of this.burns) b.g.destroy();
    this.burns = [];
  }

  private emitMagicUi(): void {
    const e = ear();
    bus.emit('magic', {
      sp: e.sp,
      maxSp: derived().maxSp,
      cds: e.magicSlots.map((id) => (id ? this.spellCd[id] / SPELLS[id].cooldown : 0)),
    });
  }

  private useItem(prefer?: string): void {
    if (this.dead) return;
    // ふつうのおにぎりを先に使い、なければ（上）を使う。メニューからは選んだ道具を使う
    const id = prefer ?? (itemCount('i_onigiri') > 0 ? 'i_onigiri' : 'i_onigiri_plus');
    if (ITEMS[id]?.special === 'water' && itemCount(id) > 0) {
      this.drinkWater(); // 水筒（v0.5.0）
      return;
    }
    if (itemCount(id) <= 0) {
      bus.emit('toast', { text: 'おにぎりがない……', kind: 'warn' });
      return;
    }
    const e = ear();
    const max = derived().maxHp;
    if (e.hp >= max) {
      bus.emit('toast', { text: 'HPは満タンだ' });
      return;
    }
    addItem(id, -1);
    // アエルギのスキル「おにぎりの回復＋20%」（v0.3.3）
    const heal = ITEMS[id].fullHeal ? max - e.hp : Math.round((ITEMS[id].heal ?? 0) * (1 + petSkills().onigiriPct));
    e.hp = Math.min(max, e.hp + heal);
    this.popNumber(this.player.x, this.player.y - 12, `+${fmtNum(heal)}`, '#7dff9a');
    bus.emit('hud');
  }

  // ---------------- 敵 ----------------

  /**
   * 組を出す。count を渡すとその数だけ（洞窟の主の呼び出しは1匹ずつ）。
   * defOverride を渡すと、その定義で出す（夢回廊の幻：v0.3.1）
   */
  /** 頭の上の数字・印を、大きな絵の分だけ上に出す（v0.4.2：設計レビュー67 JJ2。見た目だけ） */
  private lift(s: Sprite): number {
    const st = s.getData('st') as EnemyState | undefined;
    return st && !isBigDef(st.def) ? artLayout(st.def.art).lift : 0;
  }

  /** 敵の2コマの動き（v0.4.1：設計レビュー65 II4）。2コマ目の絵（キー_f1）があるときだけ動かす。動かしたら true */
  private playEnemyAnim(s: Sprite, tex: string): boolean {
    const f1 = `${tex}_f1`;
    if (!this.textures.exists(tex) || !this.textures.exists(f1)) return false;
    const key = `enemy_${tex}`;
    if (!this.anims.exists(key)) this.anims.create({ key, frames: [{ key: tex }, { key: f1 }], frameRate: ENEMY_ANIM_FPS, repeat: -1 });
    s.play({ key, startFrame: this.fxRand() < 0.5 ? 0 : 1 });
    return true;
  }

  private spawnGroup(gi: number, sp: Spawn, count?: number, defOverride?: EnemyDef): void {
    const def = defOverride ?? ENEMIES[sp.kind];
    const n = count ?? def.group;
    const bigPlug = !!(def.miniBoss || def.dreamBoss); // 大耳垢の絵（48×48）
    const nth = this.groupSpawnN.get(gi) ?? 0; // この組を出すのは何回目か（R2：設計レビュー113）
    this.groupSpawnN.set(gi, nth + 1);
    const made: Sprite[] = []; // 出した敵（いまの画面でなければ、すぐ隠す：v0.8.0.2）
    for (let i = 0; i < n; i++) {
      const rand = streamFor(this.rngSeed, ENEMY_STREAM, gi, i, nth); // 敵ごとの流れ（R2）
      // 群れの間隔は絵の大きさに合わせる（v0.4.2.2：レポート68 §3。16×16 は今までどおり12px）
      const o = groupOffset(i, n, def.art);
      const x = sp.tx * TILE + 8 + o.dx;
      const y = sp.ty * TILE + 8 + o.dy;
      const s = this.enemies.create(x, y, bigPlug ? 'plug0' : def.kind) as Sprite;
      made.push(s);
      if (!bigPlug && def.guard !== 'body' && def.fungus !== 'core' && !def.abscess && !def.nodule && !def.sialolith && !def.cyst && !def.hydrops) this.playEnemyAnim(s, def.kind); // 2コマの動き（v0.4.1）。番人の本体は前触れのときだけ口を開く
      const b = s.body as Body;
      if (def.mastoiditis) {
        // 乳突炎（48×48。v0.10.1）：動かない・押し戻されない
        b.setSize(34, 30).setOffset(7, 12);
        b.setImmovable(true);
      } else if (def.hydrops) {
        // 内リンパ水腫（48×48。v0.9.2）：動かない。大きさは満ち引きで変える
        b.setSize(34, 30).setOffset(7, 12);
        b.setImmovable(true);
      } else if (def.otolith) {
        // 迷い込んだ耳石（48×48の絵。v0.9.1）：当たり判定は小さめ（3マスの通路で、端に寄ればすれ違える）。押されない
        b.setSize(20, 20).setOffset(14, 16);
        b.setImmovable(true);
      } else if (def.adult) {
        // 真珠竜の成竜（第2章の真珠竜の絵を大きくして使う。v0.9.0）：当たり判定は胴と脚。押されない
        b.setSize(36, 24).setOffset(14, 34);
        b.setImmovable(true);
      } else if (def.cyst) {
        // 側頸嚢胞（48×48。v0.8.2）：動かない。大きさはふくらみで変える
        b.setSize(36, 30).setOffset(6, 12);
        b.setImmovable(true);
      } else if (def.sialolith) {
        // 唾石（48×48。v0.8.1）：動かない
        b.setSize(34, 28).setOffset(7, 12);
        b.setImmovable(true);
      } else if (def.nodule) {
        // こぶ（48×48。v0.7.3）：動かない
        b.setSize(28, 24).setOffset(10, 14);
        b.setImmovable(true);
      } else if (def.abscess) {
        // 膿の袋（64×64。v0.7.1）：袋の下の方に当たり判定。動かない
        b.setSize(44, 34).setOffset(10, 22);
        b.setImmovable(true);
      } else if (def.fishbone) {
        // 刺さった骨（64×64。v0.7.0）：骨のある切れ目（3タイル）をふさぐ。動かない
        b.setSize(50, 34).setOffset(7, 18);
        b.setImmovable(true);
      } else if (def.fungus === 'core') {
        // 真菌の塊（64×64。v0.6.3）：当たり判定は塊の下の方（絵より小さい）。動かない
        b.setSize(48, 34).setOffset(8, 20);
        b.setImmovable(true);
      } else if (def.polyp === 'root') {
        // 鼻茸の房の根元（48×48。v0.6.1）：動かない
        b.setSize(40, 28).setOffset(4, 4);
        b.setImmovable(true);
      } else if (def.polyp === 'grape') {
        // 房（32×32）：動かない
        b.setSize(20, 22).setOffset(6, 6);
        b.setImmovable(true);
      } else if (def.guard === 'body') {
        // 番人アデノイド（64×64。v0.5.1）：当たり判定は房と腕（絵より小さい）。動かない
        b.setSize(48, 36).setOffset(8, 18);
        b.setImmovable(true);
      } else if (def.guard === 'lobe') {
        // 張り出し（32×32）：動かない
        b.setSize(26, 22).setOffset(3, 6);
        b.setImmovable(true);
      } else if (def.midBoss) {
        // 真珠竜（64×64。v0.4.4）：当たり判定は胴と脚（絵より小さい）。押されない
        b.setSize(36, 24).setOffset(14, 34);
        b.setImmovable(true);
      } else if (bigPlug) {
        // 洞窟の主（48×48）：当たり判定は絵より一回り小さく、動かない
        b.setSize(38, 30).setOffset(5, 10);
        b.setImmovable(true);
      } else {
        // 絵の大きさ（24・32）に合わせて基準点を足元へ下げ、当たり判定は今と同じ場所に置く（v0.4.2：設計レビュー67 JJ2）
        const L = artLayout(def.art);
        s.setOrigin(0.5, L.originY);
        b.setSize(ENEMY_BODY.w, ENEMY_BODY.h).setOffset(L.offX, L.offY);
      }
      s.setData('st', {
        def,
        hp: def.hp,
        group: gi,
        home: new Phaser.Math.Vector2(x, y),
        wanderT: rand() * 2,
        wanderDir: new Phaser.Math.Vector2(0, 0),
        stun: 0,
        enraged: false,
        dropT: 2 + rand() * 2,
        incisedT: 0,
        regenBlockT: 0,
        areaId: areaAtRow(Math.floor(y / TILE)).id,
        rand,
      } satisfies EnemyState);
      if (def.midBoss) this.resetDragonRoom(s, s.getData('st') as EnemyState);
      if (def.guard === 'body') {
        this.resetAdenoid(s);
        continue; // 本体の大きさは「ふさがり」で変える（ぷるぷるの動きはつけない）
      }
      if (def.polyp === 'root') {
        this.resetPolyp(s);
        continue;
      }
      if (def.cyst) continue; // 側頸嚢胞は、ふくらみに合わせて自分で大きさを変える（v0.8.2）
      if (def.mastoiditis) continue; // 乳突炎は、小部屋のまん中で動かない（v0.10.1）
      if (def.hydrops) continue; // 内リンパ水腫は、満ち引きに合わせて自分で大きさを変える（v0.9.2）
      if (def.otolith) continue; // 迷い込んだ耳石は、ふくらむ動きをつけない（当たり判定の大きさを変えない：v0.9.1）
      if (def.adult) {
        // 真珠竜の成竜（v0.9.0）：第2章の真珠竜の絵（2コマ）を大きくし、育ち方の色をつける
        s.setTexture('pearlking');
        this.playEnemyAnim(s, 'pearlking');
        s.setTint(ADULTS[def.adult].tint).setScale(ADULT.scale);
        b.setSize(36, 24).setOffset(14, 34); // 絵を差し替えたあとも当たり判定は同じ
        const ast = s.getData('st') as EnemyState;
        ast.adult = { phase: 'walk', t: 2, vx: 0, vy: 0, poolT: 3, poolTick: 0, pools: [], lastHp: ast.hp };
        if (def.adult === 'shell') ast.plates = freshPlates();
        continue;
      }
      // ぷるぷる動く（洞窟の主はゆっくり、小さく）
      this.tweens.add({
        targets: s,
        scaleY: bigPlug || def.midBoss || def.fungus === 'core' ? 0.97 : 0.88,
        scaleX: bigPlug || def.midBoss || def.fungus === 'core' ? 1.02 : 1.08,
        yoyo: true,
        repeat: -1,
        duration: bigPlug || def.midBoss ? 1400 : 380 + ((s.getData('st') as EnemyState).rand ?? Math.random)() * 200,
        ease: 'Sine.easeInOut',
      });
    }
    // ほかの画面に出した敵は、出したその場で隠す（最初のコマから物理の世界に入れない：設計レビュー115）
    for (const s of made) if ((s.getData('st') as EnemyState).areaId !== this.areaId) this.parkEnemy(s);
    if (def.miniBoss) this.plugSummonT = 3;
    this.groupsDead.delete(gi);
  }

  /** 敵をエリアの中に留める（上下の端で縦の速さを止め、はみ出したら戻す） */
  private keepInArea(s: Sprite, b: Body, a: Area): void {
    const top = a.y0 * TILE + 3;
    const bottom = (a.y1 + 1) * TILE - 6;
    if (s.y <= top && b.velocity.y < 0) b.velocity.y = 0;
    if (s.y >= bottom && b.velocity.y > 0) b.velocity.y = 0;
    if (s.y < top - 2) s.y = top;
    else if (s.y > bottom + 2) s.y = bottom;
  }

  /**
   * ほかの画面（エリア）にいる敵を止めて隠す。体は物理の世界から外す（v0.8.0.2：設計レビュー115）。
   * 世界に残すと、ぶつかる相手を探す木（RTree）に入り、ほかの場所の敵の数でぶつかりの順番が変わるため
   */
  private parkEnemy(s: Sprite): void {
    const st = s.getData('st') as EnemyState;
    const b = s.body as Body;
    st.parked = true;
    b.setVelocity(0, 0);
    b.enable = false;
    this.physics.world.remove(b);
    s.setVisible(false);
  }

  /** 戻ってきた画面の敵を、物理の世界に入れ直して動かす（v0.8.0.2） */
  private unparkEnemy(s: Sprite): void {
    const st = s.getData('st') as EnemyState;
    st.parked = false;
    this.physics.world.add(s.body as Body); // 有効にもなる
    s.setVisible(true);
  }

  private updateEnemies(dt: number): void {
    const px = this.player.x;
    const py = this.player.y;
    const area = areaAtRow(Math.floor(py / TILE));
    for (const s of this.aliveEnemies()) {
      const st = s.getData('st') as EnemyState;
      const b = s.body as Body;
      // ほかの画面（エリア）にいる敵は止まって隠れる。戻ってきたら元の場所から動き出す（v0.4.3.1：設計レビュー79 QQ2）
      if (st.areaId !== this.areaId) {
        if (!st.parked) this.parkEnemy(s);
        continue;
      }
      if (st.parked) this.unparkEnemy(s);
      s.setDepth(s.y - BEHIND_HERO); // 主人公より奥に描く（v0.4.2.5）
      // 真珠竜は自分の動き（v0.4.4：設計レビュー82 RR2）
      if (st.def.midBoss) {
        this.updateDragon(s, st, dt);
        continue;
      }
      // 番人アデノイドと張り出しは動かない（v0.5.1：設計レビュー87 TT5）
      if (st.def.guard) {
        b.setVelocity(0, 0);
        if (st.def.guard === 'body') this.updateAdenoid(s, dt);
        continue;
      }
      // 真菌の塊の本体・刺さった骨は動かない（v0.6.3・v0.7.0。かけらはふつうの敵と同じに動く）
      // 真珠竜の成竜（v0.9.0）
      if (st.def.adult) {
        this.updateAdult(s, st, dt);
        continue;
      }
      // かぜの粒は嚢胞へ向かう（v0.8.2）
      if (st.def.coldbug) {
        this.moveColdbug(s, b);
        continue;
      }
      if (st.def.fungus === 'core' || st.def.fishbone || st.def.abscess || st.def.nodule || st.def.sialolith || st.def.cyst || st.def.otolith || st.def.hydrops || st.def.mastoiditis) {
        b.setVelocity(0, 0);
        continue;
      }
      // 鼻茸の房も動かない（v0.6.1：設計レビュー96）
      if (st.def.polyp) {
        b.setVelocity(0, 0);
        if (st.def.polyp === 'root') this.updatePolyp(s, dt);
        continue;
      }
      // 動かない敵（ニゲル・洞窟の主）は押されても動かない
      if (st.def.speed === 0 && !st.def.boss) {
        b.setVelocity(0, 0);
        if (st.def.miniBoss) this.updatePlug(s, st, dt);
        else this.updateNiger(s, st, dt);
        continue;
      }
      if (st.stun > 0) {
        st.stun -= dt;
        b.velocity.scale(0.9);
        continue;
      }
      const speedMul = st.enraged ? 1.5 : 1;
      const sight = st.def.sight * (st.enraged ? 1.6 : 1);
      // 見える範囲で一番近い相手（主人公または仲間）を追いかける（v0.2.13 Z2）
      const ct = this.chaseTarget(s, sight);
      const dx = (ct?.x ?? px) - s.x;
      const dy = (ct?.y ?? py) - s.y;
      const dist = ct ? Math.hypot(dx, dy) : Infinity;
      if (ct && dist > 1) {
        b.setVelocity((dx / dist) * st.def.speed * speedMul, (dy / dist) * st.def.speed * speedMul);
      } else {
        st.wanderT -= dt;
        const hx = st.home.x - s.x;
        const hy = st.home.y - s.y;
        const hd = Math.hypot(hx, hy);
        if (hd > 56) {
          st.wanderDir.set(hx / hd, hy / hd);
        } else if (st.wanderT <= 0) {
          st.wanderT = 1.2 + (st.rand ?? Math.random)() * 1.8;
          if ((st.rand ?? Math.random)() < 0.3) st.wanderDir.set(0, 0);
          else st.wanderDir.setToPolar((st.rand ?? Math.random)() * Math.PI * 2, 1);
        }
        b.setVelocity(st.wanderDir.x * st.def.wander, st.wanderDir.y * st.def.wander);
      }
      // 大きい敵は自分の出現エリアから出ない（峡部などの狭い道を通らない。設計レビュー21 B4）
      if ((st.def.size ?? 16) > 16) {
        const z = SPAWN_ZONES[this.groupSpawn.get(st.group)?.zone ?? -1];
        if (z) {
          if (s.y < z.top * TILE + 8 && b.velocity.y < 0) b.velocity.y = 0;
          if (s.y > z.bottom * TILE + 8 && b.velocity.y > 0) b.velocity.y = 0;
        }
      }
      // 自分の画面（エリア）から出ない（v0.4.3.1：設計レビュー79 QQ2）
      if (st.areaId === area.id) this.keepInArea(s, b, area);
      if (Math.abs(b.velocity.x) > 2) s.setFlipX(b.velocity.x < 0);

      // ホテリは通った跡に「腫れ」を、アエルギは「緑の水たまり」を残す（移動が遅くなる。v0.2.10）
      if (st.def.kind === 'hoteri' || st.def.kind === 'aeru') {
        st.dropT -= dt;
        if (st.dropT <= 0) {
          st.dropT = st.def.kind === 'aeru' ? 2.5 : 3;
          const sw = this.swells.create(s.x, s.y + 4, 'fx_swell') as Phaser.Physics.Arcade.Image;
          if (st.def.kind === 'aeru') sw.setTint(0x6ad07a);
          sw.setDepth(2);
          (sw.body as Body).setSize(14, 14).setOffset(3, 3);
          this.tweens.add({ targets: sw, alpha: 0, delay: 1800, duration: 700, onComplete: () => sw.destroy() });
        }
      }
    }
  }

  /**
   * ニゲル（v0.2.10：設計レビュー46 V3）：動かず、近くに主人公がいると胞子を飛ばす。
   * 時間で体力が戻る（焼灼の円の中にいる間は戻らない）。すべて演出
   */
  private updateNiger(s: Sprite, st: EnemyState, dt: number): void {
    if (st.regenBlockT <= 0 && st.hp < st.def.hp) st.hp = Math.min(st.def.hp, st.hp + st.def.hp * NIGER_REGEN * dt);
    st.dropT -= dt;
    if (st.dropT > 0) return;
    // 見える範囲で一番近い相手（主人公または仲間）を狙う（v0.2.13 Z2）
    const ct = this.chaseTarget(s, st.def.sight);
    if (!ct) return;
    st.dropT = NIGER_SPORE_SEC;
    const spore = this.add.circle(s.x, s.y - 6 - this.lift(s) / 2, 2.5, 0x2a2a34).setStrokeStyle(1, 0xb8b8c0).setDepth(19998);
    const tx = ct.x;
    const ty = ct.y;
    const len = Math.max(1, Math.hypot(tx - s.x, ty - s.y));
    const far = 1.4 * 70; // 1.4秒で70px/秒
    this.tweens.add({
      targets: spore,
      x: s.x + ((tx - s.x) / len) * far,
      y: s.y + ((ty - s.y) / len) * far,
      duration: 1400,
      onUpdate: () => {
        if (!spore.active) return;
        if (!this.dead && Phaser.Math.Distance.Between(spore.x, spore.y, this.player.x, this.player.y) < 8) {
          this.hurtPlayer(contactDamage(st.def.atk * NIGER_SPORE_MUL, derived().res));
          spore.destroy();
          return;
        }
        for (const p of this.pets.values()) {
          if (Phaser.Math.Distance.Between(spore.x, spore.y, p.s.x, p.s.y) < 7) {
            const pc = this.compOf(p.kind);
            if (pc) this.hurtPet(p, petSpecialDamage(pc, st.def.atk * NIGER_SPORE_MUL));
            spore.destroy();
            return;
          }
        }
      },
      onComplete: () => spore.destroy(),
    });
  }

  // ---------------- 洞窟の主「固まった大耳垢」（v0.2.11：設計レビュー46 V4） ----------------

  /** 主人公が最奥の大耳垢の間にいるか */
  private inLair(): boolean {
    const row = Math.floor(this.player.y / TILE);
    return row >= LAIR_TOP && row <= LAIR_BOTTOM;
  }

  /** 生きている洞窟の主 */
  private plugSprite(): Sprite | null {
    return this.aliveEnemies().find((s) => (s.getData('st') as EnemyState).def.miniBoss) ?? null;
  }

  /** 洞窟の主が呼び出した菌のうち、生きている数（匹） */
  private plugSummonsAlive(): number {
    return this.aliveEnemies().filter((s) => {
      const g = (s.getData('st') as EnemyState).group;
      return g >= PLUG_GI0 && g < DREAM_GI0; // 夢回廊の幻は数えない（v0.3.1）
    }).length;
  }

  /** 殻が割れる・菌を呼び出す（主人公が同じ部屋にいる間だけ） */
  private updatePlug(s: Sprite, st: EnemyState, _dt: number): void {
    if (shellCracked(st.hp, st.def.hp) && s.texture.key !== 'plug1') {
      s.setTexture('plug1');
      this.puff(s.x, s.y, 0xe8c890);
      this.cameras.main.shake(140, 0.004);
      this.popNumber(s.x, s.y - 26, '殻が割れた！', '#ffe9a0');
      bus.emit('toast', { text: '大耳垢の殻が割れた！ どの武器でも効く！', kind: 'good' });
    }
    if (!this.inLair() || this.dead) return;
    if (!ear().flags.plugSeen) {
      ear().flags.plugSeen = true;
      bus.emit('toast', { text: '奥をふさぐ、固まった大耳垢……菌が住みついている！', kind: 'warn' });
    }
    this.plugSummonT -= _dt;
    if (this.plugSummonT > 0) return;
    this.plugSummonT = PLUG.summonEvery;
    if (canSummon(this.plugSummonsAlive())) this.plugSummon();
  }

  /** 部屋の上の方（主から離れた所）に、ニゲルとアエルギを交互に1匹ずつ呼び出す */
  private plugSummon(): void {
    for (let i = 0; i < 20; i++) {
      const tx = 4 + Math.floor(Math.random() * 11);
      const ty = LAIR_TOP + 1 + Math.floor(Math.random() * 4);
      if (!WALKABLE.has(this.mapData.tiles[ty]?.[tx] ?? -1)) continue;
      const x = tx * TILE + 8;
      const y = ty * TILE + 8;
      if (Math.hypot(x - this.player.x, y - this.player.y) < 40) continue;
      const kind = PLUG_SUMMONS[this.plugSummonIdx++ % PLUG_SUMMONS.length];
      const gi = this.nextPlugGi++;
      this.spawnGroup(gi, { kind, tx, ty, zone: -1 }, 1);
      // 呼び出す菌の攻撃力（胞子にも効く。洞窟の普通の菌は変えない）
      for (const s of this.aliveEnemies()) {
        const st = s.getData('st') as EnemyState;
        if (st.group === gi) st.def = { ...st.def, atk: st.def.atk * PLUG.summonAtkMult };
      }
      this.puff(x, y, 0xc8a060);
      return;
    }
  }

  /** 洞窟の主が呼び出した菌を消す（主が倒れたとき） */
  private clearPlugSummons(): void {
    for (const s of this.aliveEnemies()) {
      const g = (s.getData('st') as EnemyState).group;
      if (g >= PLUG_GI0 && g < DREAM_GI0) {
        this.tweens.killTweensOf(s);
        this.puff(s.x, s.y, 0xffffff);
        s.destroy();
      }
    }
  }

  /** 洞窟の主を倒したとき：初めてならアクセサリー・仲間・医学メモ（2回目からは研究費と素材だけ） */
  private defeatPlug(s: Sprite): void {
    this.clearPlugSummons();
    // 素材を多めに（耳垢のかたまり）
    for (let i = 0; i < 2; i++) this.gainMaterial('m_cerumen', s.x + (i ? 10 : -10), s.y + 8);
    // まれに目覚めの鈴・鍛錬の書（v0.2.14 設計レビュー54。確率は仮）
    const rare = (id: string) => {
      if (gainItem(id, 1) > 0) bus.emit('toast', { text: `${ITEMS[id].name}を手に入れた！`, kind: 'good' });
    };
    if (Math.random() < 0.1 * derived().dropMul) rare('i_pet_bell');
    if (Math.random() < 0.1 * derived().dropMul) rare(`i_book_${STAT_KEYS[Math.floor(Math.random() * STAT_KEYS.length)]}`);
    const e = ear();
    if (e.flags.plugDefeated) {
      // 2回目からは、倒すたびに研究数が増える（v0.3.2 設計レビュー61 GG1）
      this.joinCompanion('plug', s.x, s.y);
      return;
    }
    e.flags.plugDefeated = true;
    this.gainGear('g_gland');
    this.joinCompanion('plug', s.x, s.y);
    this.time.delayedCall(900, () => {
      bus.emit('dialog', {
        speaker: '医学メモ',
        lines: [
          // 設計レビュー39：ゲーム内に出すのは等級Aの記述だけ（台帳 MED-OE-02・MED-CER-01〜03）。処置の方法・適応は書かない
          '耳垢には、外耳道を守る役目があります。酸性の環境をつくり、細菌や真菌が増えるのを抑えます。',
          '耳垢は通常、あごの動きで自然に外へ出されます。この仕組みがうまく働かないと、耳垢がたまります。',
          '症状を起こしたり、必要な耳の診察を妨げたりするほどたまった耳垢を、耳垢栓塞（Cerumen impaction）と呼びます。たまった耳垢には、細菌や真菌が住みつきやすくなります。',
          '※ゲームの中の効果（硬い殻・菌の呼び出し・殻が割れるなど）は演出で、実際の耳垢や処置の性質を表すものではありません。このゲームは医師の監修を受けていません。出典：StatPearls「Otitis Externa」「Cerumen Impaction」「Cerumen Impaction Removal」',
        ],
      });
      bus.emit('dialog', { speaker: '教授（伝声管）', lines: ['よくやった。奥の部屋の大耳垢は、時間がたつとまた固まるようだ。素材集めに来るといい。'] });
    });
  }

  /** 響きの民：集落の中をゆっくり歩き回る（集落の外へは出ない） */
  private updateNpcs(dt: number): void {
    const top = (VILLAGE_ROW + 1) * TILE;
    for (const n of this.npcs.getChildren() as Sprite[]) {
      const b = n.body as Body;
      let t = (n.getData('t') as number) - dt;
      const dir = n.getData('dir') as Phaser.Math.Vector2;
      if (t <= 0) {
        t = 1.5 + Math.random() * 2.5;
        if (Math.random() < 0.4) dir.set(0, 0);
        else dir.setToPolar(Math.random() * Math.PI * 2, 1);
      }
      if (n.y < top + 8 && dir.y < 0) dir.y = Math.abs(dir.y); // 外耳道へは入らない
      n.setData('t', t);
      b.setVelocity(dir.x * 14, dir.y * 14);
      if (Math.abs(dir.x) > 0.2) n.setFlipX(dir.x < 0);
      n.setDepth(n.y);
    }
  }

  private killEnemy(s: Sprite): void {
    const st = s.getData('st') as EnemyState;
    // 番人の張り出しは崩れるだけ（経験値・研究費・落とし物はない。しばらくするとまた張り出す：v0.5.1）
    if (st.def.guard === 'lobe') {
      this.breakLobe(s, st);
      return;
    }
    // 真菌の塊のかけらは崩れるだけ（経験値・研究費・落とし物はない：v0.6.3）
    if (st.def.fungus === 'shard') {
      for (let k = 0; k < 3; k++) this.puff(s.x + (this.fxRand() - 0.5) * 12, s.y + (this.fxRand() - 0.5) * 12, 0xc8d4a8);
      this.tweens.killTweensOf(s);
      s.disableBody(true, true);
      s.destroy();
      if (this.shardsAlive() === 0) {
        const c = this.fungusCore();
        if (c) this.puff(c.x, c.y - 10, 0xeef4d8);
        bus.emit('toast', { text: 'かけらが全部くずれた！ 本体が殻から出てきた。胞子をまく間が短くなる', kind: 'good' });
      }
      return;
    }
    // 鼻茸の房の粒は取れるだけ（経験値・研究費・落とし物はない。根元が生きていれば、また伸びる：v0.6.1）
    if (st.def.polyp === 'grape') {
      for (let k = 0; k < 2; k++) this.puff(s.x + (this.fxRand() - 0.5) * 10, s.y + (this.fxRand() - 0.5) * 10, 0xf0e0d0);
      this.tweens.killTweensOf(s);
      s.disableBody(true, true);
      s.destroy();
      if (this.grapesAlive() === 0 && !ear().flags.polypOpenHint) {
        ear().flags.polypOpenHint = true;
        bus.emit('toast', { text: '房が全部取れた！ 今のうちに根元を攻撃しよう（房はまた伸びてくる）', kind: 'good' });
      }
      return;
    }
    this.puff(s.x, s.y, 0xffffff);
    this.tweens.killTweensOf(s);
    s.disableBody(true, true);
    s.destroy();

    // 相方がいる敵（ニューモ兄弟・モラクセ姉妹）は、片方が倒れると怒る
    const mates = this.aliveEnemies().filter((o) => (o.getData('st') as EnemyState).group === st.group);
    if (mates.length > 0 && st.def.group === 2) {
      for (const m of mates) {
        const ms = m.getData('st') as EnemyState;
        if (!ms.enraged) {
          ms.enraged = true;
          m.setTint(0xff9090);
        }
      }
      if (!ear().flags.firstEnrage) {
        ear().flags.firstEnrage = true;
        bus.emit('toast', { text: `相方がやられて${st.def.name}が怒った！`, kind: 'warn' });
      }
    }
    // 呼び出された起炎菌（ボス戦・洞窟の主）は再出現しない
    if (mates.length === 0 && st.group < SUMMON_GI0) this.groupsDead.set(st.group, this.time.now);

    // 経験値
    const gained = addExp(progress(), Math.round(st.def.exp * this.expMul()), rebirths());
    this.popNumber(s.x, s.y - 14 - this.lift(s), `EXP+${fmtNum(st.def.exp)}`, '#9fd8ff');
    if (gained > 0) {
      const e = ear();
      e.hp = derived().maxHp; // レベルアップで全回復
      e.sp = derived().maxSp;
      bus.emit('levelUp', { level: e.level });
      this.hintIncision();
    }
    this.companionExp(Math.round(st.def.exp * this.expMul()));
    this.questNotice(onKill(ear().questLog, st.def.kind, ear().petsOut.some((k) => ear().party.includes(k))));
    // まれに仲間になる（設計レビュー39 Q1）。夢回廊の幻も仲間になる（v0.3.1：2026-12-07 ユーザー。幻の主はならない）
    const asPet = st.def.base ?? st.def.kind; // 第2章の強い仲間は元の種類として仲間になる（v0.4.0）
    if (isCompanionKind(asPet) && !isBigDef(st.def) && Math.random() < recruitChance(derived().dropMul * (1 + petSkills().recruitPct))) {
      this.joinCompanion(asPet, s.x, s.y);
    }
    // 素材（設計レビュー31）
    if (st.def.mat && Math.random() < st.def.mat.chance * this.matMul()) this.gainMaterial(st.def.mat.id, s.x, s.y);
    // 研究費（設計レビュー24 F2）
    ear().money += Math.round(st.def.money * moneyMul()); // 開業医は＋30%（v0.3.0）
    this.popNumber(s.x, s.y - 24 - this.lift(s), `研究費+${fmtNum(st.def.money)}`, '#ffd76a');
    // まれにアクセサリーを落とす（F5）。持っていないものだけ
    // 幸運で落とし物の確率が上がる
    if (st.def.rare && Math.random() < st.def.rare.chance * derived().dropMul) this.gainGear(st.def.rare.id);
    // 図鑑（v0.1 は記録のみ。表示は v0.2）
    const bes = ear().bestiary;
    if (!bes.includes(st.def.kind)) bes.push(st.def.kind);
    // 倒した数（研究ノート。v0.3.2 設計レビュー61 GG5）。夢回廊の幻は元の種類に数える
    const kills = (ear().kills ??= {});
    kills[st.def.kind] = (kills[st.def.kind] ?? 0) + 1;
    // 洞窟の主：呼び出した菌を消し、初めてなら報酬（仲間は経験値を配ったあとに加える。膨隆の主と同じ順番）
    if (st.def.miniBoss) this.defeatPlug(s);
    // 真珠竜：欠片が散らばる出来事（v0.4.4：設計レビュー82 RR3）
    if (st.def.midBoss) this.defeatDragon(s, st);
    // 番人アデノイド：第3章クリア（v0.5.1：設計レビュー87 TT5・TT7）
    if (st.def.guard === 'body') this.defeatAdenoid(st);
    if (st.def.polyp === 'root') this.defeatPolyp(st); // 第4章クリア（v0.6.1）
    if (st.def.fungus === 'core') this.defeatFungus(st); // 第2部クリア（v0.6.3）
    // ダニのかけらは、倒すと小さな2つに分かれる（v0.6.0。演出）
    if (st.def.kind === 'mite') this.splitMite(s.x, s.y);
    if (st.def.kind === 'spore') this.sporeCloud(s.x, s.y); // カビの胞子は倒すと胞子の雲を残す（v0.6.2）
    if (st.def.kind === 'grain') this.smellCloud(s.x, s.y); // 白い粒は倒すと、においの雲（v0.7.0）
    if (st.def.kind === 'chain') this.splitChain(s.x, s.y, st.group); // 鎖の球菌は2つの短い鎖に分かれる（v0.7.0）
    if (st.def.kind === 'chain' || st.def.kind === 'chain_s') this.memoOnceThroat('chainMemo', () => this.chainMemo());
    if (st.def.fishbone) this.defeatBone(); // 刺さった骨（v0.7.0）
    if (st.def.abscess) this.defeatAbscess(); // 第6章クリア（v0.7.1）
    if (st.def.nodule) this.noduleDown(st.group); // 声帯のこぶ（v0.7.3）
    if (st.def.sialolith) this.stoneDown(); // 唾石・第8章クリア（v0.8.1）
    if (st.def.cyst) this.cystDown(); // 側頸嚢胞（v0.8.2）
    if (st.def.adult) this.adultDown(st.def.adult); // 真珠竜の成竜（v0.9.0）
    if (st.def.otolith) this.otolithDown(); // 迷い込んだ耳石（v0.9.1）
    if (st.def.hydrops) this.hydropsDown(); // 内リンパ水腫・エンディング（v0.9.2）
    if (st.def.mastoiditis) this.mastoiditisDown(); // 乳突炎・左耳クリア（v0.10.1）
    if (st.def.kind === 'pebble') this.memoOnceThroat('pebbleMemo', () => this.pebbleMemo()); // 小さな唾石（v0.8.0）
    if (st.def.kind === 'rhino' && !ear().flags.rhinoMemo) {
      ear().flags.rhinoMemo = true;
      this.time.delayedCall(400, () => this.rhinoMemo());
    }
    // 夢回廊：主の初回のご褒美・部屋の幻を全部倒したら階段（v0.3.1）
    if (st.def.dream) this.onDreamKill(st, s.x, s.y);

    // ドロップ
    if (Math.random() < 0.1 * derived().dropMul) {
      const it = this.drops.create(s.x, s.y, 'onigiri') as Phaser.Physics.Arcade.Image;
      it.setDepth(3);
      this.tweens.add({ targets: it, y: it.y - 4, yoyo: true, repeat: -1, duration: 400 });
    }
    bus.emit('hud');
  }

  /**
   * 組ごとに再出現（設計レビュー17 R2）。
   * 全滅してから「敵ごとの基本時間 × ステージの倍率」秒後、同じ出現エリアの中で
   * 主人公から 64px 以上離れた場所に出る。候補がなければ次のフレームで再挑戦。
   */
  private handleRespawns(): void {
    const now = this.time.now;
    for (const [gi, t] of this.groupsDead) {
      const sp = this.groupSpawn.get(gi)!;
      const sec = respawnSeconds(ENEMIES[sp.kind].respawnSec, SPAWN_ZONES[sp.zone]);
      if (now - t < sec * 1000) continue;
      if (ENEMIES[sp.kind].midBoss) continue; // 真珠竜は戻らない（v0.4.4）
      if (ENEMIES[sp.kind].guard) continue; // 番人アデノイドは戻らない（v0.5.1）
      if (ENEMIES[sp.kind].polyp) continue; // 鼻茸の房も（v0.6.1）
      if (ENEMIES[sp.kind].fungus) continue; // 真菌の塊も（v0.6.3。ふだんは組の一覧にない）
      if (ENEMIES[sp.kind].miniBoss) {
        // 洞窟の主は決まった場所に戻る。主人公が部屋にいる間・近くにいる間は待つ（v0.2.11）
        const x = PLUG_TILE.tx * TILE + 8;
        const y = PLUG_TILE.ty * TILE + 8;
        if (this.inLair() || Math.hypot(x - this.player.x, y - this.player.y) < PLUG.respawnAway) continue;
        this.spawnGroup(gi, sp);
        continue;
      }
      const at = pickRespawnTile(this.zoneCands[sp.zone] ?? [], this.player.x, this.player.y, TILE, Math.random);
      if (!at) continue;
      this.spawnGroup(gi, { ...sp, tx: at.tx, ty: at.ty });
      this.puff(at.tx * TILE + 8, at.ty * TILE + 8, 0xffc8d8); // 出てくるときの煙
    }
  }

  private onTouchEnemy(s: Sprite): void {
    if (this.invuln > 0 || this.dead || !s.active) return;
    const st = s.getData('st') as EnemyState;
    // 幸運で、敵の体当たりをかわすことがある（v0.2.2）
    if (Math.random() < derived().evade) {
      this.invuln = INVULN / 2;
      this.popNumber(this.player.x, this.player.y - 12, 'かわした', '#cfe8ff');
      return;
    }
    this.hurtPlayer(contactDamage(st.def.atk * (st.enraged ? 1.3 : 1), derived().def));
    // 花粉に当たると、くしゃみで少し動けない（v0.6.0：MED-RHI-01 の演出）
    if (st.def.kind === 'pollen' && this.time.now >= this.sneezeReadyAt && !this.dead) {
      this.sneezeReadyAt = this.time.now + NOSE_FX.sneezeCooldownSec * 1000;
      this.slowUntil = this.time.now + NOSE_FX.sneezeSec * 1000;
      this.slowMul = NOSE_FX.sneezeMul;
      this.popNumber(this.player.x, this.player.y - 24, 'はっくしょん！', '#fff2a0');
    }
  }

  /** 主人公がダメージを受ける（接触・圧の波で共通） */
  private hurtPlayer(dmg: number): void {
    if (this.invuln > 0 || this.dead) return;
    const e = ear();
    // 仲間のスキル（v0.3.3）：受けるダメージを減らす・無敵時間を延ばす
    const t = petSkills();
    if (t.dmgTakenPct > 0) dmg = Math.max(1, Math.round(dmg * (1 - t.dmgTakenPct)));
    e.hp = Math.max(0, e.hp - dmg);
    this.invuln = INVULN + t.invulnSec;
    this.popNumber(this.player.x, this.player.y - 12, `-${fmtNum(dmg)}`, '#ff8080');
    // 画面の揺れはなくした（v0.2.13 設計レビュー51 Z1）。ダメージの数字は残す
    bus.emit('hud');
    if (e.hp <= 0) this.die();
  }

  private die(): void {
    this.dead = true;
    (this.player.body as Body).setVelocity(0, 0);
    this.player.stop();
    this.player.setTint(0x808080);
    bus.emit('died');
  }

  private respawn(): void {
    const e = ear();
    e.hp = derived().maxHp;
    const st = this.mapData.playerStart;
    // 夢回廊で倒れたときは、当直室のベッドのそばで目を覚ます（v0.3.1：設計レビュー58 EE1）
    const fromDream = this.inDream();
    this.leaveDream();
    if (fromDream) {
      this.player.setPosition(BED_WAKE.tx * TILE + 8, BED_WAKE.ty * TILE + 8);
      this.atBed = true;
      this.time.delayedCall(400, () => bus.emit('toast', { text: '……夢だった。当直室のベッドで目が覚めた（持ち物はそのまま）', kind: 'good' }));
    } else this.player.setPosition(st.tx * TILE + 8, (st.ty - 3) * TILE + 8);
    this.player.clearTint();
    this.dead = false;
    this.invuln = 1.5;
    // 敵を初期配置に戻す
    for (const s of [...(this.enemies.getChildren() as Sprite[])]) {
      this.tweens.killTweensOf(s);
      s.destroy();
    }
    // 倒して戻るのを待っている洞窟の主は、そのまま待たせる（倒れて戻っても早く戻らない）
    this.groupSpawn.forEach((sp, gi) => {
      if (ENEMIES[sp.kind].miniBoss && this.groupsDead.has(gi)) return;
      this.spawnGroup(gi, sp);
    });
    this.clearBurns();
    this.clearFlakes(); // 真珠竜の白いはがれ（v0.4.4）
    this.clearClog(); // 耳の詰まりの演出（v0.5.1）
    this.clearPolypFx(); // 鼻茸のしずく・ぬれた所（v0.6.1）
    for (const c of this.sporeClouds) c.g.destroy(); // 胞子の雲（v0.6.2）
    this.sporeClouds = [];
    this.resetFungusFx(); // 上顎洞：真菌の塊は次に入ったとき最初から（v0.6.3）
    this.resetThroatFx(); // 中咽頭：陰窩の穴の待ち時間・骨の揺れ（v0.7.0）
    this.resetAbscessFx(); // 扁桃の裏：膿の袋は次に入ったとき最初から（v0.7.1）
    this.larynxFx = { swallowT: 0, glottisT: 0, lastSwallow: 'idle', lastGlottis: 'open' }; // 下咽頭・喉頭（v0.7.2）
    this.noduleFx = { beamT: NODULES.beamEvery, flash: 0, deadAt: { L: -1, R: -1 }, pelletT: NODULES.pelletEvery, pellets: [] }; // 声帯の間（v0.7.3）
    this.noduleG?.clear();
    this.resetDuctFx(); // ワルトン管（v0.8.1）
    this.resetLatFx(); // 側頸（v0.8.2）
    this.resetPostFx(); // 後半規管（v0.9.1）
    this.resetHydFx(); // 頂の部屋（v0.9.2）
    this.resetMasFx(); // 乳突の奥（v0.10.1）
    this.pushVX = 0;
    this.pushVY = 0;
    e.sp = derived().maxSp;
    this.healAllPets(); // 集落に戻ると仲間の体力も戻る（v0.2.13）
    this.resetBoss();
    this.cameras.main.flash(300, 255, 255, 255);
    bus.emit('hud');
    void this.save(false);
  }

  private pickUp(it: Phaser.GameObjects.Image): void {
    // 持てる数がいっぱいなら拾わずに残す（v0.2.12 設計レビュー49 X3）
    if (itemRoomOf('i_onigiri') <= 0) {
      if (this.time.now - this.fullHintAt > 4000) {
        this.fullHintAt = this.time.now;
        bus.emit('toast', { text: 'おにぎりはこれ以上持てない（当直カバンで増やせる）', kind: 'warn' });
      }
      return;
    }
    this.tweens.killTweensOf(it);
    it.destroy();
    gainItem('i_onigiri', 1);
    bus.emit('toast', { text: '当直のおにぎりを拾った', kind: 'good' });
    bus.emit('hud');
  }

  // ---------------- 中ボス「膨隆の主」（設計レビュー21） ----------------

  /** 主人公が鼓膜の前の広間（行2〜9）にいるか */
  private inArena(): boolean {
    return this.player.y < (ARENA_BOTTOM + 1) * TILE;
  }

  /** 生きている「呼び出された起炎菌」の組の数 */
  private summonedGroupsAlive(): number {
    const gs = new Set<number>();
    for (const s of this.aliveEnemies()) {
      const g = (s.getData('st') as EnemyState).group;
      if (g >= SUMMON_GI0 && g < PLUG_GI0) gs.add(g);
    }
    return gs.size;
  }

  private spawnBoss(): void {
    if (!this.anims.exists('bulge_pulse')) {
      this.anims.create({ key: 'bulge_pulse', frames: [{ key: 'bulge0' }, { key: 'bulge1' }], frameRate: 2, repeat: -1 });
    }
    if (ear().flags.bulgeDefeated) {
      this.showPocket();
      bus.emit('boss', { show: false });
      return;
    }
    const def = ENEMIES.bulge;
    const b = this.physics.add.sprite(BOSS_X, BOSS_Y, 'bulge0');
    b.play('bulge_pulse');
    b.setImmovable(true);
    // 当たり判定：絵（96×64）より一回り小さく、膨らみの中心寄り（設計レビュー21 B2）
    (b.body as Body).setSize(84, 36).setOffset(6, 14);
    b.setDepth(BOSS_Y);
    b.setData('st', {
      def,
      hp: def.hp,
      group: -1,
      home: new Phaser.Math.Vector2(BOSS_X, BOSS_Y),
      wanderT: 0,
      wanderDir: new Phaser.Math.Vector2(0, 0),
      stun: 0,
      enraged: false,
      dropT: 0,
      incisedT: 0,
      regenBlockT: 0,
    } satisfies EnemyState);
    this.boss = b;
    this.physics.add.collider(this.player, b, () => this.onTouchEnemy(b));
    this.physics.add.collider(this.enemies, b);
    bus.emit('boss', { show: false });
  }

  private startBossFight(): void {
    this.bossActive = true;
    this.gauge = 0;
    this.vulnT = 0;
    this.summonT = 2;
    this.dripT = 3;
    this.waveT = 0.6;
    const e = ear();
    if (!e.areasCleared.includes('a1')) e.areasCleared.push('a1'); // 外耳道を抜けた
    this.emitBossUi();
    if (!e.flags.knifeGiven) {
      bus.emit('dialog', {
        speaker: '教授（伝声管）',
        lines: [
          '待て、ヒビキ。門が赤く膨らんでいるだろう。中に膿がたまって、内側から押しているんだ。',
          'これを持っていけ。鼓膜切開刀だ。',
          '膨らみが強くなったら、膨らみの下の方に近づいて「切開」。膿を出せば、相手は弱る。',
          '起炎菌も次々に出てくるぞ。気をつけろ！',
        ],
        onClose: () => {
          ear().flags.knifeGiven = true;
          bus.emit('toast', { text: '鼓膜切開刀を受け取った', kind: 'good' });
        },
      });
    }
  }

  private updateBoss(dt: number): void {
    const b = this.boss;
    if (!b || !b.active) return;
    if (!this.bossActive) {
      if (this.inArena()) this.startBossFight();
      return;
    }
    this.updateWaves(dt);
    // 広間の外にいる間は、膨隆の主は動きを止める
    if (!this.inArena()) return;

    this.vulnT = Math.max(0, this.vulnT - dt);
    const groups = this.summonedGroupsAlive();
    if (this.vulnT <= 0) this.gauge = stepGauge(this.gauge, dt, groups);
    // 膨らむほど脈が速くなる
    b.anims.timeScale = 1 + this.gauge / 50;
    if (this.vulnT <= 0 && b.tintTopLeft !== 0xffffff) b.clearTint();

    // 起炎菌の呼び出し
    this.summonT -= dt;
    if (this.summonT <= 0) {
      this.summonT = BULGE.summonEvery;
      if (groups < BULGE.maxGroups) this.summon();
    }
    // 滲出のしずく
    this.dripT -= dt;
    if (this.dripT <= 0) {
      this.dripT = BULGE.dripEvery;
      for (let i = 0; i < BULGE.dripCount; i++) this.dropDrip();
    }
    // 圧の波（ゲージ満タンの間）
    if (this.gauge >= BULGE.gaugeMax) {
      this.waveT -= dt;
      if (this.waveT <= 0) {
        this.waveT = BULGE.waveEvery;
        this.startWave();
      }
    } else {
      this.waveT = 0.6;
    }
  }

  /** 広間の床のうち、主人公から minDist 以上離れた位置を1つ選ぶ */
  private arenaSpot(rowTop: number, rowBottom: number, minDist: number): { x: number; y: number } | null {
    const cx = canalCenter(2);
    for (let i = 0; i < 20; i++) {
      const tx = cx - 5 + Math.floor(Math.random() * 11);
      const ty = rowTop + Math.floor(Math.random() * (rowBottom - rowTop + 1));
      const x = tx * TILE + 8;
      const y = ty * TILE + 8;
      if (Math.hypot(x - this.player.x, y - this.player.y) >= minDist) return { x, y };
    }
    return null;
  }

  private summon(): void {
    const at = this.arenaSpot(4, 7, 48);
    if (!at) return;
    const kind = BULGE_SUMMONS[this.summonIdx++ % BULGE_SUMMONS.length];
    const gi = this.nextSummonGi++;
    this.spawnGroup(gi, { kind, tx: Math.floor(at.x / TILE), ty: Math.floor(at.y / TILE), zone: -1 });
    // ボス戦で呼び出す起炎菌は攻撃力が高い（判断 G1。外耳道の起炎菌は変えない）
    for (const s of this.aliveEnemies()) {
      const st = s.getData('st') as EnemyState;
      if (st.group === gi) st.def = { ...st.def, atk: st.def.atk * BULGE.summonAtkMult };
    }
    this.puff(at.x, at.y, 0xffc8d8);
  }

  /** しずく：影で落ちる場所を知らせてから落とし、膿の水たまりを残す */
  private dropDrip(): void {
    const x = Phaser.Math.Clamp(this.player.x + (Math.random() - 0.5) * 48, (canalCenter(2) - 5) * TILE, (canalCenter(2) + 6) * TILE);
    const y = Phaser.Math.Clamp(this.player.y + (Math.random() - 0.5) * 40, 4 * TILE, (ARENA_BOTTOM + 1) * TILE - 4);
    const mark = this.add.image(x, y, 'fx_dripmark').setDepth(2).setAlpha(0.2);
    this.tweens.add({ targets: mark, alpha: 1, duration: BULGE.dripWarn * 1000 });
    const drop = this.add.image(x, y - 48, 'fx_drop').setDepth(8000);
    this.tweens.add({
      targets: drop,
      y,
      duration: BULGE.dripWarn * 1000,
      ease: 'Quad.easeIn',
      onComplete: () => {
        drop.destroy();
        mark.destroy();
        if (this.bossActive) this.makePuddle(x, y);
      },
    });
  }

  private makePuddle(x: number, y: number): void {
    const p = this.puddles.create(x, y, 'fx_pus') as Phaser.Physics.Arcade.Image;
    p.setDepth(2);
    (p.body as Body).setSize(14, 7).setOffset(2, 1.5);
    this.tweens.add({ targets: p, alpha: 0, delay: (BULGE.puddleSec - 0.6) * 1000, duration: 600, onComplete: () => p.destroy() });
  }

  private startWave(): void {
    const g = this.add.graphics().setDepth(8500);
    this.waves.push({ r: 24, hit: false, g });
    this.cameras.main.shake(120, 0.003);
    if (!ear().flags.firstWave) {
      ear().flags.firstWave = true;
      bus.emit('toast', { text: '膨らみが限界！ 圧の波に気をつけて、切開を！', kind: 'warn' });
    }
  }

  private updateWaves(dt: number): void {
    const d = Math.hypot(this.player.x - BOSS_X, this.player.y - BOSS_Y);
    for (const w of [...this.waves]) {
      w.r += BULGE.waveSpeed * dt;
      const a = Math.max(0, 1 - w.r / BULGE.waveMaxR);
      w.g.clear();
      w.g.lineStyle(5, 0xffb0bc, 0.85 * a);
      w.g.strokeCircle(BOSS_X, BOSS_Y, w.r);
      w.g.lineStyle(1, 0xffffff, a);
      w.g.strokeCircle(BOSS_X, BOSS_Y, w.r);
      if (!w.hit && !this.dead && this.invuln <= 0 && waveHits(w.r, d)) {
        w.hit = true;
        // 圧の波は特殊な攻撃なので抵抗力で軽くなる（v0.2.2）
        this.hurtPlayer(contactDamage(BULGE.waveAtk, derived().res));
      }
      // 仲間にも当たる（波1つにつき1回。v0.2.13 Z2）
      for (const p of this.pets.values()) {
        if (w.petHit?.has(p.kind)) continue;
        if (waveHits(w.r, Math.hypot(p.s.x - BOSS_X, p.s.y - BOSS_Y))) {
          (w.petHit ??= new Set()).add(p.kind);
          const pc = this.compOf(p.kind);
          if (pc) this.hurtPet(p, petSpecialDamage(pc, BULGE.waveAtk));
        }
      }
      if (w.r > BULGE.waveMaxR) {
        w.g.destroy();
        this.waves.splice(this.waves.indexOf(w), 1);
      }
    }
  }

  /** 切開できる状態か（教授から切開刀を受け取り、膨らみの下端の近くにいて、ゲージが70以上） */
  private inciseReady(): boolean {
    if (!this.boss?.active || !this.bossActive || !ear().flags.knifeGiven || this.dead) return false;
    const near = Math.hypot(this.player.x - BOSS_X, this.player.y - INCISE_Y) <= BULGE.inciseReach;
    return near && canIncise(this.gauge, this.vulnT > 0);
  }

  /** 鼓膜切開：膿が出て、膨隆ゲージが0になり、しばらく弱る（効果は演出：設計レビュー21 3-3） */
  private incise(): void {
    if (!this.inciseReady()) return;
    this.gauge = 0;
    this.vulnT = BULGE.vulnSec;
    this.boss!.setTint(0xffd8c8);
    this.showFx(BOSS_X, INCISE_Y - 4, 'blade');
    this.puff(BOSS_X, INCISE_Y, 0xf0dc8c);
    for (const dx of [-20, 0, 20]) this.makePuddle(BOSS_X + dx, INCISE_Y + 10 + Math.abs(dx) / 4);
    this.popNumber(BOSS_X, INCISE_Y - 10, '排膿！', '#ffe9a0');
    this.cameras.main.flash(120, 255, 240, 200);
    for (const w of this.waves) w.g.destroy();
    this.waves = [];
    if (!ear().flags.firstIncise) {
      ear().flags.firstIncise = true;
      bus.emit('toast', { text: '膿が出て、膨隆の主が弱った！ 今のうちに攻撃！', kind: 'good' });
    }
    this.emitBossUi();
  }

  private emitBossUi(): void {
    const b = this.boss;
    if (!b?.active || !this.bossActive) {
      // 夢回廊の幻の主の体力（ゲージはない。v0.3.1）
      const db = this.inDream() ? this.dreamEnemies().find((s) => (s.getData('st') as EnemyState).def.dreamBoss) : null;
      if (db) {
        const dst = db.getData('st') as EnemyState;
        bus.emit('boss', { show: true, name: dst.def.name, hp: dst.hp, max: dst.def.hp, noGauge: true });
        return;
      }
      // 乳突炎（v0.10.1）：残っている仕切りの数も出す
      const mas = this.areaId === 'mastoid_deep_room' ? this.mastoiditisSprite() : undefined;
      if (mas) {
        const mst = mas.getData('st') as EnemyState;
        const n = this.arenaWalls().length;
        bus.emit('boss', { show: true, name: `${MASTOIDITIS.name}（${n > 0 ? `仕切り ${n}/${ARENA_SEPTA.length}` : '融合'}）`, hp: mst.hp, max: MASTOIDITIS.hp, noGauge: true });
        return;
      }
      // 内リンパ水腫（v0.9.2）：段階も出す
      const hyd = this.areaId === 'apex_room' ? this.hydropsSprite() : undefined;
      if (hyd) {
        const hst = hyd.getData('st') as EnemyState;
        const ph = this.hydFx.phase === 'fill' ? '満ちていく' : this.hydFx.phase === 'full' ? '満ちきった' : '引いている';
        bus.emit('boss', { show: true, name: `${HYDROPS.name}（${ph}）`, hp: hst.hp, max: HYDROPS.hp, noGauge: true });
        return;
      }
      // 迷い込んだ耳石（v0.9.1）：3つの体力の合計
      const ots = this.areaId === 'postcanal_room' ? this.otoliths() : [];
      if (ots.length) {
        const sum = ots.reduce((a, o) => a + (o.getData('st') as EnemyState).hp, 0);
        bus.emit('boss', { show: true, name: `${OTOLITH.name}（残り ${ots.length}）`, hp: sum, max: OTOLITH.hp * OTOLITH.count, noGauge: true });
        return;
      }
      // 真珠竜の成竜（v0.9.0）
      const ak = ADULT_KINDS.find((k) => ADULTS[k].area === this.areaId);
      const adl = ak ? this.adultSprite(ak) : undefined;
      if (adl) {
        const adst = adl.getData('st') as EnemyState;
        const left = ak === 'shell' ? platesLeft(adst.plates ?? []) : 0;
        bus.emit('boss', { show: true, name: left > 0 ? `${adst.def.name}（殻の板 ${left}）` : adst.def.name, hp: adst.hp, max: adst.def.hp, noGauge: true });
        return;
      }
      // ワルトン管の唾石（v0.8.2.1：v0.8.1 で出し忘れていた）。残りの外の層の枚数も出す
      const stn = this.areaId === 'duct_room' ? this.stoneSprite() : undefined;
      if (stn) {
        const sst = stn.getData('st') as EnemyState;
        const left = STONE.layers - peeledLayers(sst.hp);
        bus.emit('boss', { show: true, name: left > 0 ? `${STONE.name}（外の層 ${left}）` : `${STONE.name}（核）`, hp: sst.hp, max: sst.def.hp, noGauge: true });
        return;
      }
      // 側頸嚢胞（v0.8.2.1：v0.8.2 で出し忘れていた）。ふくらみの段も出す
      const cyb = this.areaId === 'latneck_room' ? this.cystSprite() : undefined;
      if (cyb) {
        const cst = cyb.getData('st') as EnemyState;
        bus.emit('boss', { show: true, name: this.latFx.swell > 0 ? `${CYST.name}（ふくらみ ${this.latFx.swell}/${CYST.swellMax}）` : CYST.name, hp: cst.hp, max: cst.def.hp, noGauge: true });
        return;
      }
      // 声帯の間にいる間は、2つのこぶの体力の合計を出す（v0.7.3）
      const nods = this.areaId === 'folds_room' ? this.noduleSprites() : [];
      if (nods.length) {
        const hp = nods.reduce((a, q) => a + (q.getData('st') as EnemyState).hp, 0);
        const dead = this.noduleFx.deadAt.L >= 0 || this.noduleFx.deadAt.R >= 0;
        bus.emit('boss', { show: true, name: dead ? `${NODULES.name}（片方が戻る前に！）` : NODULES.name, hp, max: NODULES.hp * 2, noGauge: true });
        return;
      }
      // 扁桃の裏にいる間は、膿の袋の体力を出す（v0.7.1）
      const ab = this.areaId === 'tonsil_back' ? this.abscessSprite() : null;
      if (ab) {
        const ast = ab.getData('st') as EnemyState;
        bus.emit('boss', { show: true, name: isHot(ast.hp, ast.def.hp) ? `${ABSCESS.name}（床が熱い）` : ABSCESS.name, hp: ast.hp, max: ast.def.hp, noGauge: true });
        return;
      }
      // 右の扁桃の森にいる間は、刺さった骨の体力を出す（v0.7.0）
      const fb = this.areaId === 'tonsil_r' ? this.boneSprite() : null;
      if (fb) {
        const bst = fb.getData('st') as EnemyState;
        bus.emit('boss', { show: true, name: bst.def.name, hp: bst.hp, max: bst.def.hp, noGauge: true });
        return;
      }
      // 上顎洞にいる間は、真菌の塊の体力と、残りのかけらを出す（v0.6.3）
      const fc = this.areaId === 'maxillary' ? this.fungusCore() : null;
      if (fc) {
        const fst = fc.getData('st') as EnemyState;
        const n = this.shardsAlive();
        bus.emit('boss', { show: true, name: n > 0 ? `${FUNGUS.name}（かけら ${n}/${FUNGUS.shards}）` : FUNGUS.name, hp: fst.hp, max: fst.def.hp, noGauge: true });
        return;
      }
      // 共通の出口の前にいる間は、鼻茸の房の根元の体力と、残りの房を出す（v0.6.1）
      const pr = this.areaId === 'nose_omc' ? this.polypRoot() : null;
      if (pr) {
        const pst = pr.getData('st') as EnemyState;
        bus.emit('boss', { show: true, name: `${POLYP.name}（房 ${this.grapesAlive()}/${POLYP.grapes}）`, hp: pst.hp, max: pst.def.hp, noGauge: true });
        return;
      }
      // 上咽頭の広場にいる間は、番人アデノイドの体力と「ふさがり」を出す（v0.5.1）
      const ad = this.areaId === 'np_plaza' ? this.adenoidSprite() : null;
      if (ad) {
        const ast = ad.getData('st') as EnemyState;
        bus.emit('boss', { show: true, name: `${ADENOID.name}（ふさがり ${Math.round(this.adeno.block)}%）`, hp: ast.hp, max: ast.def.hp, noGauge: true });
        return;
      }
      // 真珠竜の間にいる間は、真珠竜の体力と残りの殻の板を出す（ゲージはない。v0.4.4）
      const dr = this.areaId === 'pearl_lair' ? this.dragonSprite() : null;
      if (dr) {
        const dst = dr.getData('st') as EnemyState;
        const left = platesLeft(dst.plates ?? []);
        bus.emit('boss', { show: true, name: left > 0 ? `${DRAGON.name}（殻の板 ${left}）` : DRAGON.name, hp: dst.hp, max: dst.def.hp, noGauge: true });
        return;
      }
      // 洞窟の主の部屋にいる間は、主の体力を出す（ゲージはない。v0.2.11）
      const p = this.inLair() ? this.plugSprite() : null;
      if (p) {
        const pst = p.getData('st') as EnemyState;
        bus.emit('boss', { show: true, name: PLUG.name, hp: pst.hp, max: pst.def.hp, noGauge: true });
        return;
      }
      bus.emit('boss', { show: false });
      return;
    }
    const st = b.getData('st') as EnemyState;
    bus.emit('boss', { show: true, name: BULGE.name, hp: st.hp, max: st.def.hp, gauge: this.gauge, incise: this.inciseReady() });
  }

  private clearBossEffects(): void {
    for (const w of this.waves) w.g.destroy();
    this.waves = [];
    this.puddles.clear(true, true);
    // 呼び出された起炎菌は消える
    for (const s of this.aliveEnemies()) {
      const g = (s.getData('st') as EnemyState).group;
      if (g >= SUMMON_GI0 && g < PLUG_GI0) {
        this.tweens.killTweensOf(s);
        this.puff(s.x, s.y, 0xffffff);
        s.destroy();
      }
    }
  }

  /** 主人公が倒れて集落に戻ったとき：ボスは全回復して最初から（設計レビュー21 B6） */
  private resetBoss(): void {
    if (!this.boss?.active) return;
    (this.boss.getData('st') as EnemyState).hp = ENEMIES.bulge.hp;
    this.bossActive = false;
    this.gauge = 0;
    this.vulnT = 0;
    this.boss.clearTint();
    this.clearBossEffects();
    bus.emit('boss', { show: false });
  }

  private defeatBoss(): void {
    const b = this.boss;
    if (!b?.active) return;
    const e = ear();
    this.bossActive = false;
    e.flags.bulgeDefeated = true;
    this.gateShown = true; // 撃破の場面のあとは、いったん離れてから戻ったときに鼓膜の会話を出す
    if (!e.areasCleared.includes('a2')) e.areasCleared.push('a2');
    this.clearBossEffects();
    bus.emit('boss', { show: false });
    b.disableBody(true, false);
    this.puff(BOSS_X - 20, BOSS_Y, 0xffffff);
    this.puff(BOSS_X + 20, BOSS_Y + 6, 0xffffff);
    this.tweens.add({ targets: b, alpha: 0, scaleY: 0.6, duration: 900, onComplete: () => b.destroy() });
    // 経験値・図鑑
    const gained = addExp(progress(), Math.round(ENEMIES.bulge.exp * this.expMul()), rebirths());
    this.gainMaterial('m_core', BOSS_X, BOSS_Y + 20);
    this.popNumber(BOSS_X, BOSS_Y + 30, `EXP+${fmtNum(ENEMIES.bulge.exp)}`, '#9fd8ff');
    if (gained > 0) {
      e.hp = derived().maxHp;
      e.sp = derived().maxSp;
      bus.emit('levelUp', { level: e.level });
    }
    this.companionExp(Math.round(ENEMIES.bulge.exp * this.expMul()));
    // 膨隆の主は倒すと必ず仲間になる（設計レビュー39 Q1）
    this.joinCompanion('bulge', BOSS_X, BOSS_Y + 24);
    if (!e.bestiary.includes('bulge')) e.bestiary.push('bulge');
    // 研究費と「鼓膜切開刀のさや」（設計レビュー24 F4）
    e.money += Math.round(ENEMIES.bulge.money * moneyMul());
    this.popNumber(BOSS_X, BOSS_Y + 42, `研究費+${fmtNum(ENEMIES.bulge.money)}`, '#ffd76a');
    this.gainGear('g_sheath');
    bus.emit('hud');
    void this.save(false);
    this.time.delayedCall(1100, () => {
      this.showPocket();
      bus.emit('dialog', {
        speaker: '鼓膜の門（Tympanic membrane）',
        lines: ['膨らみが引いていく……。門に、光の三角（光錐）が戻ってきた。'],
      });
      bus.emit('dialog', {
        speaker: '医学メモ',
        lines: [
          // 設計レビュー39 P3：診療の判断（適応）は具体的に書かない。等級Aの記述だけ（台帳 MED-AOM-01・03・06）
          '急性中耳炎は中耳の感染症です。炎症で耳管がふさがると、中耳に液がたまり、菌が増えて膿になります。',
          '鼓膜が膨らんでいることは、診断の大切な手がかりとされています。鼓膜を切って膿を出す処置（鼓膜切開）もありますが、行うかどうかは医師が判断します。',
          '※ゲームの中の効果（相手が弱る・ダメージが増えるなど）は演出で、実際の処置の効果を表すものではありません。出典：StatPearls「Acute Otitis Media」ほか',
        ],
      });
      bus.emit('dialog', { speaker: 'ヒビキ', lines: ['……門の上の方に、小さなへこみがある？'] });
      bus.emit('dialog', { speaker: '教授（伝声管）', lines: ['……これは放っておけない。手術の準備をしよう。'] });
      bus.emit('dialog', {
        speaker: '第1章 クリア',
        lines: ['第2章「皮弁の扉」へ続く。', '鼓膜の門の前まで行くと、教授から手術の道具が届く。'],
      });
    });
  }

  private makeCerumen(idx: number): void {
    const c = this.mapData.cerumen[idx];
    const s = this.cerumens.create(c.tx * TILE + 8, c.ty * TILE + 8, 'cerumen') as Phaser.Physics.Arcade.Sprite;
    s.setData('st', { idx, hp: CERUMEN.hp } satisfies CerumenState);
  }

  /**
   * 取り除いた耳垢を、時間がたったら元に戻す（判断 M1）。
   * 峡部は各列で1つは取り除いたままにする。主人公や敵が重なっている間は待つ。
   */
  private updateCerumenRegrow(dt: number): void {
    const e = ear();
    const removed = (i: number) => !!e.flags[`cerumen_${i}`];
    for (const [idx, left] of [...this.cerumenRegrow]) {
      const t = left - dt;
      if (t > 0) {
        this.cerumenRegrow.set(idx, t);
        continue;
      }
      if (!canRegrow(idx, this.mapData.cerumen, removed, ISTHMUS_CERUMEN_ROWS)) {
        this.cerumenRegrow.set(idx, 5); // 峡部の最後の1つは戻さない（あとでもう一度確かめる）
        continue;
      }
      const c = this.mapData.cerumen[idx];
      const x = c.tx * TILE + 8;
      const y = c.ty * TILE + 8;
      const occupied = [this.player, ...this.aliveEnemies()].some((o) => Math.abs(o.x - x) < 14 && Math.abs(o.y - y) < 14);
      if (occupied) {
        this.cerumenRegrow.set(idx, 1);
        continue;
      }
      this.cerumenRegrow.delete(idx);
      e.flags[`cerumen_${idx}`] = false;
      this.makeCerumen(idx);
      this.puff(x, y, 0xd8a24a);
    }
  }

  /** 素材を拾う（頭上に名前を出す） */
  private gainMaterial(id: string, x: number, y: number): void {
    addMaterial(ear(), id);
    // 大耳垢のスキル「耳垢の塊の素材が2倍」（v0.3.3）
    const mul = id === 'm_cerumen' ? petSkills().cerumenMatMul : 1;
    if (mul > 1) addMaterial(ear(), id, mul - 1);
    this.popNumber(x, y - 34, MATERIALS[id].name, '#c8f0b0');
    // 素材の絵：その場に小さく跳ねて落ち、約1.5秒待ってから主人公に吸い寄せられて消える
    // （設計レビュー34 N1、2026-12-02 ユーザー指定：1〜2秒その場で待機してから吸収）
    const ico = this.add.image(x, y, `mat_${id}`).setDepth(19500);
    this.tweens.chain({
      targets: ico,
      tweens: [
        { y: y - 10, duration: 160, ease: 'Quad.easeOut' }, // 跳ねる
        { y, duration: 220, ease: 'Bounce.easeOut' }, // 落ちる
        { y: y - 2, duration: 280, yoyo: true, repeat: 1, ease: 'Sine.easeInOut' }, // その場で揺れて待つ（約1.1秒）
        {
          x: { getEnd: () => this.player.x },
          y: { getEnd: () => this.player.y - 6 },
          scale: 0.5,
          duration: 320,
          ease: 'Quad.easeIn',
        }, // 吸い寄せられる
      ],
      onComplete: () => ico.destroy(),
    });
  }

  /** 経験値の倍率（学会の抄録集の効果中は1.5倍） */
  /** 素材が落ちる確率の倍率：幸運の倍率×（1＋耳垢腺のしずく）（v0.2.11） */
  private matMul(): number {
    return derived().dropMul * (1 + curGearBonus().drop) * (1 + petSkills().matDropPct); // 仲間のスキル（v0.3.3）
  }

  private expMul(): number {
    return ear().buffs.exp > 0 ? BUFF_POWER.exp : 1;
  }

  /** 特殊技の威力の倍率：1＋0.05×処置力（v0.2.2） */
  private magMul(): number {
    return 1 + MAG_SPECIAL_PER_POINT * derived().mag;
  }

  /** 防具・アクセサリーを手に入れる（持っていなければ） */
  private gainGear(id: string): void {
    const e = ear();
    if (e.ownedGear.includes(id)) return;
    e.ownedGear.push(id);
    bus.emit('toast', { text: `${GEARS[id].name}を手に入れた！（メニューの装備から付けられます）`, kind: 'good' });
  }

  /** 弛緩部の小さなへこみ（撃破後）。一次性の後天性真珠腫は陥凹ポケットから生じる（MED-CHO-03）。物語上のつながりは演出 */
  private showPocket(): void {
    // 弛緩部の位置：鼓膜の絵の外側突起の上（art/world.ts paintEardrum と同じ基準）
    this.add.image(BOSS_X + 9, 3, 'fx_pocket').setDepth(1);
  }

  // ---------------- 場所・会話 ----------------

  private updateRegion(force: boolean): void {
    const r = regionAtRow(Math.floor(this.player.y / TILE));
    if (!force && r.id === this.regionId) return;
    this.regionId = r.id;
    this.tympCover?.setVisible(r.id === 'tympanum'); // 鼓室（v0.4.0）
    // 画面上の場所の名前は、画面（エリア）の名前を出す（v0.4.3.1：applyArea）
    const e = ear();
    if (!e.areasVisited.includes(r.id)) {
      e.areasVisited.push(r.id);
      if (r.id === 'dream') {
        // 夢回廊は夢の中の場所（演出）なので、解剖学には数えない。知らせは眠ったときに出す（v0.3.1）
      } else if (r.id === 'cave' && !force) {
        // 洞窟は実際の解剖にない場所（演出）なので、解剖学には数えない
        bus.emit('toast', { text: `${r.name}に入った。湿っていて、カビのにおいがする`, kind: 'good' });
      } else if (r.id !== 'village' && !force) {
        store.data!.series.proficiency.anatomy += 1;
        bus.emit('toast', { text: `${r.name}（${r.en}）に到達　解剖学 +1`, kind: 'good' });
        if (r.id === 'tympanum') this.tympanumMemo();
      }
    }
  }

  /**
   * 膨隆の主を倒したあと、鼓膜の目の前まで来たとき（v0.4.0：第2章「皮弁の扉」。設計レビュー63 HH4）。
   * 初めてのときは丸刀が届き、皮弁をめくって鼓室へ入る。2回目からは、そのまま鼓室へ
   */
  private reachGate(): void {
    const e = ear();
    const enter = () => {
      if (this.dead) return;
      this.teleport(TYMP_ARRIVE.tx, TYMP_ARRIVE.ty);
      this.cameras.main.flash(300, 255, 230, 220);
    };
    if (e.flags.flapOpen) {
      enter();
      return;
    }
    e.flags.flapOpen = true;
    if (gainItem(MARUTO_ID, 1) <= 0 && itemCount(MARUTO_ID) <= 0) addItem(MARUTO_ID, 1);
    bus.emit('dialog', { speaker: '教授（伝声管）', lines: ['手術を始めよう。丸刀を届けた。', '鼓膜そのものは切らない。外耳道の皮膚と一緒に、そっとめくって中へ入るんだ。'] });
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        // 台帳 MED-SUR-02（等級A）。手術の適応は書かない（設計レビュー39 P3）
        '経外耳道的内視鏡下耳科手術では、外耳道の皮膚を切開し、鼓膜と外耳道の皮膚を一体の皮弁として、角度の付いた丸刀で持ち上げて中耳に入ります。鼓膜そのものを切るのではありません。',
        '※ゲームの中の「扉」「丸刀で弧を描くと開く」は演出です。このゲームは医師の監修を受けていません。出典：Beckmann S ほか「Endoscopic Cholesteatoma Surgery」（JoVE 2022）、Sajjadi H（PMC5829304）',
      ],
      onClose: () => {
        this.flapFx();
        this.time.delayedCall(700, enter);
      },
    });
  }

  /** 丸刀で弧を描いて、皮弁をめくる演出 */
  private flapFx(): void {
    const cx = this.player.x;
    const cy = this.player.y - 28;
    const g = this.add.graphics().setDepth(19999);
    const t0 = this.time.now;
    const ev = this.time.addEvent({
      delay: 20, loop: true, callback: () => {
        const t = Math.min(1, (this.time.now - t0) / 600);
        g.clear();
        g.lineStyle(2, 0xffffff, 0.95);
        g.beginPath();
        g.arc(cx, cy, 22, Math.PI, Math.PI + Math.PI * t);
        g.strokePath();
        if (t >= 1) {
          ev.remove();
          this.tweens.add({ targets: g, alpha: 0, duration: 300, onComplete: () => g.destroy() });
        }
      },
    });
    this.popNumber(cx, cy - 10, '皮弁をめくった', '#ffe9e0');
  }

  // ---------------- 第2章 鼓室の広間（v0.4.0：設計レビュー63 HH4） ----------------

  private tympSignNear: string | null = null;
  private tympCover!: Phaser.GameObjects.Rectangle;
  private chordaHintAt = 0;

  /** 鼓室の扉・看板・閉じた扉・骨の壁・鼓索神経（触れてはいけない糸）を置く */
  private setupTympanum(): void {
    const at = (t: { tx: number; ty: number }) => [t.tx * TILE + 8, t.ty * TILE + 8] as const;
    // 鼓室にいる間は、上（夢回廊など）を暗い骨の陰で隠す。奥行きは、上の場所の物より手前・鼓室の物より奥
    const y0 = TYMP_REGION_Y0 * TILE;
    this.tympCover = this.add.rectangle(0, 0, MAP_W * TILE, y0, 0x1a1210).setOrigin(0, 0).setDepth(y0 - 1).setVisible(false);
    this.add.image(...at(TYMP_DOOR), 'tymp_door').setDepth(TYMP_DOOR.ty * TILE);
    for (const sg of TYMP_SIGNS) {
      // 天蓋の看板の横には閉じた紺の扉、上鼓室の看板の場所には骨の壁
      if (sg.id === 'tegmen') this.tegmenDoorImg = this.add.image(sg.tx * TILE + 24, sg.ty * TILE + 4, 'nsg_door').setDepth(sg.ty * TILE); // クリア後は「脳の門」（v0.9.3）
      this.add.image(...at(sg), 'tymp_sign').setDepth(sg.ty * TILE + 8);
    }
    // 上鼓室の門の骨の壁・奥の骨の壁は、崩せる物として setupBoneWalls で置く（v0.4.3・v0.4.4）
    // 鼓索神経：細い糸。橋のたもと（2列）だけ、くぐって通れる
    const y = TYMP.chordaRow * TILE + 8;
    const g = this.add.graphics().setDepth(y);
    g.lineStyle(1.5, 0xfff2a8, 0.95);
    const segs: [number, number][] = [[TYMP.left, TYMP.bridge[0] - 1], [TYMP.bridge[1] + 1, TYMP.right]];
    for (const [a, b] of segs) {
      g.beginPath();
      g.moveTo(a * TILE, y);
      for (let x = a * TILE; x <= (b + 1) * TILE; x += 4) g.lineTo(x, y + Math.sin(x / 6) * 1.2);
      g.strokePath();
      const r = this.add.rectangle(((a + b + 1) / 2) * TILE, y, (b - a + 1) * TILE, 4);
      this.physics.add.existing(r, true);
      this.physics.add.collider(this.player, r, () => {
        if (this.time.now < this.chordaHintAt) return;
        this.chordaHintAt = this.time.now + 4000;
        bus.emit('toast', { text: '鼓索神経：触れてはいけない糸。耳小骨の橋のたもとから、くぐって進もう', kind: 'warn' });
      });
    }
    // 橋のたもとの印（糸の下をくぐれる所）
    g.lineStyle(1, 0xfff2a8, 0.5);
    g.strokeRect(TYMP.bridge[0] * TILE + 2, y - 3, 2 * TILE - 4, 6);
    // 伝音の架け橋の台（v0.4.6）と、橋のひび・光
    this.add.image(...at(BRIDGE_PEDESTAL), 'tymp_sign').setTint(0xd8c8ff).setDepth(BRIDGE_PEDESTAL.ty * TILE + 8);
    this.bridgeG = this.add.graphics().setDepth(TYMP.chasmBottom * TILE + 20);
    this.drawBridge();
    // 作り直した上鼓室の壁（耳珠の軟骨。v0.4.6）
    if (ear().flags.atticRebuilt) this.buildCartilageWall(false);
  }

  /** 耳小骨の橋の見た目：真珠竜に侵食されてひび（倒したあと〜直すまで）、直すと光る */
  private drawBridge(): void {
    const g = this.bridgeG;
    if (!g) return;
    g.clear();
    const e = ear();
    const x0 = TYMP.bridge[0] * TILE;
    const y0 = TYMP.chasmTop * TILE;
    const h = (TYMP.chasmBottom - TYMP.chasmTop + 1) * TILE;
    if (e.flags.bridgeRebuilt) {
      g.lineStyle(2, 0xfff2a8, 0.55);
      g.strokeRect(x0 + 1, y0, 2 * TILE - 2, h);
      return;
    }
    if (!e.flags.dragonDefeated) return;
    g.lineStyle(1, 0x3a2c1c, 0.9);
    const cracks: [number, number, number, number][] = [[4, 3, 10, 11], [10, 11, 7, 19], [20, 6, 26, 14], [26, 14, 22, 24], [12, 28, 18, 36], [5, 38, 13, 45]];
    for (const [a, b, c, d] of cracks) g.lineBetween(x0 + a, y0 + b, x0 + c, y0 + d);
  }

  /** 上鼓室の門に、耳珠の軟骨で壁を作る（もう上鼓室には入れない） */
  private buildCartilageWall(fx: boolean): void {
    if (this.cartilageWall) return;
    const cx = (ATTIC.gate.xs[0] + 1) * TILE;
    const cy = ATTIC.gate.row * TILE + 8;
    const g = this.add.graphics().setDepth(cy + 8);
    g.fillStyle(0x1c2a3a, 1).fillRect(cx - TILE, cy - 8, 2 * TILE, TILE);
    g.fillStyle(0xd8eaf8, 1).fillRect(cx - TILE + 1, cy - 7, 2 * TILE - 2, TILE - 2);
    g.fillStyle(0xffffff, 1).fillRect(cx - TILE + 3, cy - 5, 10, 2);
    g.fillStyle(0xa8c8e0, 1).fillRect(cx + 2, cy + 1, 12, 3);
    const body = this.add.rectangle(cx, cy, 2 * TILE, TILE);
    this.physics.add.existing(body, true);
    this.physics.add.collider(this.player, body);
    // v0.11.0：読み込んだときは、敵のまとまり（this.enemies）がまだ作られていない。そのまま当たり判定を作ると、
    // 物理の計算で止まってゲームが固まっていた（設計レビュー136 §6）。敵との当たり判定は、敵のまとまりを作ったあとに足す
    if (this.enemies) this.physics.add.collider(this.enemies, body);
    this.cartilageWall = body;
    if (fx) for (let i = 0; i < 6; i++) this.puff(cx + (this.fxRand() - 0.5) * 28, cy + (this.fxRand() - 0.5) * 10, 0xe8f4ff);
  }

  /** 鼓室の扉・看板に近づいたとき */
  private checkTympObjects(): void {
    const p = this.player;
    if (p.y < 208 * TILE) return;
    const near = (t: { tx: number; ty: number }, r: number) => Phaser.Math.Distance.Between(p.x, p.y, t.tx * TILE + 8, t.ty * TILE + 8) < r;
    const e0 = ear();
    // 第2章の終わり（v0.4.6：設計レビュー84 SS5）：再建が済んだら、皮弁の扉で「皮弁を戻す」
    if (near(TYMP_DOOR, 14) && canCloseFlap(e0.flags) && !e0.flags.chapter2Clear) {
      this.ask('flap', '皮弁を戻して、手術を終える？', ['はい（皮弁を戻す）', 'まだ（鼓室に残る）'], (i) => {
        if (i === 0) this.clearChapter2();
      });
      return;
    }
    if (near(TYMP_DOOR, 10) && !(canCloseFlap(e0.flags) && !e0.flags.chapter2Clear)) {
      if (e0.flags.chapter2Clear && !e0.flags.recordDoorTold) {
        e0.flags.recordDoorTold = true;
        bus.emit('toast', { text: '記録の扉：手術を終えた鼓室を、記録として見て回れる（手術をやり直すわけではない）', kind: 'info' });
      }
      // 外耳道へ戻る（鼓膜の前の広間の下の方。門の知らせは出ない）
      this.teleport(GATE_RETURN.tx, GATE_RETURN.ty);
      this.gateShown = false;
      this.cameras.main.flash(200, 255, 230, 220);
      return;
    }
    this.checkDeepAttic(); // 奥の上鼓室（v0.4.4）
    if (!p.active) return;
    const e = ear();
    this.checkReconstruction(); // 上鼓室の壁・伝音の架け橋（v0.4.6）
    if (!e.flags.atticMemo && p.y >= ATTIC.top * TILE && p.y < (ATTIC.bottom + 1) * TILE) {
      e.flags.atticMemo = true;
      this.atticMemo();
    }
    if (!e.flags.pearlMemo && e.flags.atticGateBroken && this.aliveEnemies().some((s) => (s.getData('st') as EnemyState).def.kind === 'pearl' && Phaser.Math.Distance.Between(p.x, p.y, s.x, s.y) < 90)) {
      e.flags.pearlMemo = true;
      this.pearlMemo();
    }
    const sg = TYMP_SIGNS.find((v) => near(v, 22));
    if (sg && sg.id !== this.tympSignNear) {
      this.tympSignNear = sg.id;
      // 耳管の口：第2章クリアのあとは「第3章で開く」（v0.4.6）
      // 広場の前の門：番人を倒したあとは開いている（v0.6.0.1）
      const text =
        sg.id === 'tube' && e.flags.tubeOpen
          ? '耳管の口。上咽頭へ続く（入れる）'
          : sg.id === 'tube' && e.flags.chapter2Clear
            ? '耳管の口。上咽頭へ続く（第3章で開く）'
            : sg.id === 'tegmen' && e.flags.gameClear
              ? '脳の門（鼓室天蓋）：この先 中頭蓋窩 ── 脳神経外科の領域。門は開いた（サイドストーリー準備中）' // v0.9.3
            : sg.id === 'np_gate_skull' && e.flags.gameClear
              ? '上の門：頭蓋底へ ── 脳神経外科の領域。入口は、鼓室天蓋の「脳の門」' // v0.9.3
            : sg.id === 'np_gate_nose' && e.flags.adenoidDefeated
              ? '前の門：鼻の奥（後鼻孔）へ。この先は 第2部 鼻 ── 扉は開いている'
              : sg.id === 'sin_max' && e.flags.part2Clear
                ? '上顎洞への扉。第2部 鼻 クリア ── 第3部 咽喉へは、上咽頭の広場の下の門から' // v0.8.1.1：準備中の文を差し替え
                : sg.id === 'tr_door' && e.flags.boneDefeated
                  ? e.flags.ch6Clear
                    ? '扁桃の裏への扉：もう熱気はしない'
                    : '扁桃の裏への扉：奥から嫌な熱気がする'
                  : sg.id === 'tymp_oval' && e.flags.pearlCoresAll
                    ? '前庭窓の扉：内耳へ（開いている）'
                  : sg.id === 'mas_deep' && e.flags.mastoidDefeated
                    ? 'いちばん深い蜂巣の床に、骨の扉。奥の熱は引いている' // v0.10.1
                  : sg.id === 'vest_cochlea' && e.flags.hydropsDefeated
                    ? '西の扉：蝸牛（渦巻の塔）へ。水の音は、もうしない'
                  : sg.id === 'vest_cochlea' && e.flags.otolithDefeated
                    ? '西の扉：蝸牛（渦巻の塔）へ（開いている）。水が満ちていくような低い音がする'
                  : sg.id === 'coch_summit' && FLOORS.every((f) => e.flags[`cbell${f.n}`])
                    ? '東の扉：塔のてっぺん（頂の部屋）へ（開いている）'
                  : sg.id === 'smg_east' && e.flags.ch8Clear
                    ? '東の扉：首の横（側頸）へ（開いている）'
                  : sg.id === 'lat_down' && e.flags.cystDefeated
                    ? '下の扉：甲状腺へ（開いている）'
                  : sg.id === 'duct_top' && e.flags.ch8Clear
                    ? '舌下小丘：管の出口。口の中へ出られる（口峡の広間へ）'
                  : sg.id === 'or_hypo' && e.flags.part3Clear
                    ? '下の扉：第3部 咽喉 クリア ── 第4部 頭頸部へは、扁桃の裏の東の「外への扉」から' // v0.8.0：準備中の文を差し替え
                    : sg.id === 'or_hypo' && e.flags.ch6Clear
                      ? '下の扉：下咽頭・喉頭へ（第7章）'
                      : sg.text;
      bus.emit('toast', { text, kind: sg.id === 'tegmen' && !e.flags.gameClear ? 'warn' : 'info' });
    } else if (!sg) this.tympSignNear = null;
  }

  // ---------------- 再建と第2章のクリア（v0.4.6：設計レビュー84 SS3〜SS5） ----------------

  /** 選ぶ問いかけを出す。同じ場所では、いったん離れるまでもう一度は出さない */
  private ask(id: string, question: string, choices: string[], cb: (i: number) => void, speaker = 'ヒビキ'): void {
    if (this.askedAt === id) return;
    this.askedAt = id;
    (this.player.body as Body).setVelocity(0, 0);
    bus.emit('dialog', { speaker, lines: [question], choices, onChoice: cb });
  }

  /** 上鼓室の門・架け橋の台に近づいたとき */
  private checkReconstruction(): void {
    const p = this.player;
    const e = ear();
    const near = (x: number, y: number, r: number) => Phaser.Math.Distance.Between(p.x, p.y, x, y) < r;
    const gateX = (ATTIC.gate.xs[0] + 1) * TILE;
    const gateY = ATTIC.gate.row * TILE + 8;
    const atGate = near(gateX, gateY + 10, 22) && p.y > gateY;
    const atPedestal = near(BRIDGE_PEDESTAL.tx * TILE + 8, BRIDGE_PEDESTAL.ty * TILE + 8, 14);
    // 離れたら、また問いかけを出せる
    if (this.askedAt === 'wall' && !atGate) this.askedAt = null;
    if (this.askedAt?.startsWith('bridge') && !atPedestal) this.askedAt = null;
    if (this.askedAt === 'flap' && Phaser.Math.Distance.Between(p.x, p.y, TYMP_DOOR.tx * TILE + 8, TYMP_DOOR.ty * TILE + 8) > 24) this.askedAt = null;
    // 上鼓室の壁を作り直す（耳珠の軟骨があるとき）
    if (atGate && e.flags.tragusCartilage && !e.flags.atticRebuilt) {
      this.ask('wall', '耳珠の軟骨で、上鼓室の壁を作り直す？（作り直すと、もう上鼓室には入れない）', ['はい（壁を作り直す）', 'まだ'], (i) => {
        if (i !== 0) return;
        if (p.y <= gateY + 8) return; // 門の上にいるときは作らない（閉じ込めない）
        e.flags.atticRebuilt = true;
        this.buildCartilageWall(true);
        bus.emit('toast', { text: '上鼓室の壁を、耳珠の軟骨で作り直した！', kind: 'good' });
        this.reconstructMemo(false);
        void this.save(false);
      });
      return;
    }
    // 伝音の架け橋を直す（真珠竜を倒したあと）
    // （続きの問いは bridgeStep が出す。ここでは最初の1回だけ）
    if (atPedestal && e.flags.dragonDefeated && !e.flags.bridgeRebuilt && !this.askedAt) {
      bus.emit('dialog', { speaker: 'ヒビキ', lines: ['耳小骨の橋が侵食されて欠け、音が伝わらなくなっている。', '教授から預かった架け橋の部品を、鼓膜の側から順に置こう。'] });
      this.bridgeStep(0);
    }
  }

  /** 架け橋の部品を置く（step 番目。0から） */
  private bridgeStep(step: number): void {
    const choices = bridgeChoices(step);
    this.askedAt = null; // 続けて問う
    this.ask(`bridge${step}`, `鼓膜の側から ${step + 1} つ目に置くのは？`, choices, (i) => {
      if (!isRightPart(step, choices[i])) {
        bus.emit('dialog', { speaker: 'ヒビキ', lines: ['……音が伝わらない。置き方が違うようだ。もう一度、台に触れて最初からやり直そう。'] });
        this.askedAt = 'bridgeWrong';
        return;
      }
      this.puff(BRIDGE_PEDESTAL.tx * TILE + 8, BRIDGE_PEDESTAL.ty * TILE, 0xfff2a8);
      if (step + 1 < BRIDGE_ORDER.length) {
        this.time.delayedCall(150, () => this.bridgeStep(step + 1));
        return;
      }
      this.fixBridge();
    });
  }

  /** 架け橋が直った：光と、鼓膜の側から奥へ流れる音の波 */
  private fixBridge(): void {
    const e = ear();
    e.flags.bridgeRebuilt = true;
    this.drawBridge();
    const x = (TYMP.bridge[0] + 1) * TILE;
    for (let i = 0; i < 4; i++) {
      const r = this.add.circle(x, (TYMP.chasmBottom + 1) * TILE, 6, 0xfff2a8, 0).setStrokeStyle(2, 0xfff2a8, 0.9).setDepth(19998);
      this.tweens.add({ targets: r, y: TYMP.chasmTop * TILE - 8, scale: 2.2, alpha: 0, delay: i * 220, duration: 900, onComplete: () => r.destroy() });
    }
    bus.emit('toast', { text: '伝音の架け橋が直った！ 音が奥へ伝わっていく', kind: 'good' });
    this.reconstructMemo(true);
    void this.save(false);
  }

  /** 再建の医学メモ（等級Aだけ：台帳 MED-SUR-05・MED-ME-03） */
  private reconstructMemo(bridge: boolean): void {
    const e = ear();
    if (e.flags.reconstructMemo && !bridge) return;
    const lines: string[] = [];
    if (bridge) lines.push('ツチ骨は鼓膜に付き、振動をキヌタ骨、アブミ骨へと伝えます。');
    if (!e.flags.reconstructMemo) {
      e.flags.reconstructMemo = true;
      lines.push('真珠腫の手術の終わりには、耳小骨のつながり（耳小骨連鎖）と上鼓室の外側の壁を作り直し、最後に皮弁を戻します。上鼓室の再建に耳珠の軟骨を使う報告があります。');
    }
    lines.push(
      '※部品の置き方・軟骨の壁の見た目・音の波は演出です。実際の再建の方法や材料は、このゲームでは説明しません。このゲームは医師の監修を受けていません。出典：StatPearls「Ear Ossicles」、Beckmann ほか（JoVE 2022）、Bae ほか（PMC6453796）',
    );
    bus.emit('dialog', { speaker: '医学メモ', lines });
  }

  /** 皮弁を戻して第2章クリア */
  private clearChapter2(): void {
    const e = ear();
    if (e.flags.chapter2Clear) return;
    e.flags.chapter2Clear = true;
    this.cameras.main.flash(500, 255, 240, 230);
    this.cameras.main.shake(200, 0.003);
    const titles = store.data!.series.titles;
    if (!titles.includes(CLEAR_REWARD.title)) titles.push(CLEAR_REWARD.title);
    e.money += CLEAR_REWARD.money;
    bus.emit('questExp', { amount: CLEAR_REWARD.exp });
    bus.emit('dialog', { speaker: 'ヒビキ', lines: ['皮弁を戻した。……右耳の手術が、終わった。'] });
    bus.emit('dialog', {
      speaker: '教授（伝声管）',
      lines: [
        'よくやった。最後まで、丁寧な手術だった。',
        '逃げた欠片のことは、忘れずにいよう。',
        '次は、耳管を下って上咽頭へ向かう。準備ができたら知らせる。',
      ],
    });
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        // 台帳 MED-ME-04（等級A）
        '耳管は、中耳と上咽頭（鼻の奥）をつなぎ、中耳の換気や圧の調整を担っています。',
        '※このゲームは医師の監修を受けていません。出典：StatPearls（中耳）',
      ],
      onClose: () => {
        bus.emit('toast', { text: `第2章 クリア！ 称号「${CLEAR_REWARD.title}」・研究費${CLEAR_REWARD.money}`, kind: 'good' });
        bus.emit('hud');
        // 皮弁を戻したので、外耳道へ出る
        this.teleport(GATE_RETURN.tx, GATE_RETURN.ty);
        this.gateShown = false;
        void this.save(false);
      },
    });
  }

  /** 上鼓室に初めて入ったときの医学メモ（等級Aだけ：台帳 MED-ME-02） */
  private atticMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '鼓室は、上の部分（上鼓室）と、下の部分に分けられます。',
        '※ゲームの中の部屋の形・骨の壁は演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Anatomy, Head and Neck, Ear」、AnatomyZone「Middle ear」',
      ],
    });
  }

  /** 真珠竜の子に初めて会ったときの医学メモ（等級Aだけ：台帳 MED-CHO-01・03） */
  private pearlMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '真珠腫は、角化する重層扁平上皮からなる病変です。良性ですが、大きくなりながら周りを壊していきます。',
        '後天性の真珠腫の一つは、鼓膜のへこんだポケットに角化物がたまって生じ、多くは鼓膜の上の方（弛緩部）の領域に起こります。',
        '※「真珠竜」の姿や強さは演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Middle Ear Cholesteatoma」、後天性真珠腫の総説（PMC4381684）',
      ],
    });
    bus.emit('dialog', { speaker: 'ヒビキ', lines: ['白く光る、小さな竜……。これが真珠腫の芽か。殻が硬そうだ。'] });
  }

  /** 鼓室に初めて入ったときの医学メモ（等級Aだけ：台帳 MED-ME-01・03・04・06） */
  private tympanumMemo(): void {
    bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '中耳腔（鼓室）は、側頭骨の中にある、空気の入った空間です。',
        '耳小骨（ツチ骨・キヌタ骨・アブミ骨）は、鼓膜の振動を順に伝え、アブミ骨の底が内耳の液を動かします。',
        '耳管は、中耳と上咽頭をつなぎ、中耳の換気と圧の調整を担います。',
        '鼓室の天井（鼓室天蓋）は薄い骨の板で、その上は中頭蓋窩の硬膜です。床の下には頸静脈球があります。',
        '※ゲームの中の地形（橋・谷・扉など）は演出です。このゲームは医師の監修を受けていません。出典：StatPearls「Ear Ossicles」・中耳（Point-of-Care）、Radiopaedia「Middle ear」',
      ],
    });
    bus.emit('dialog', { speaker: 'ヒビキ', lines: ['ここが鼓室……。天井の向こうは、脳を包む膜なのか。'] });
  }

  /** 洞窟の入口・出口（設計レビュー46 V2）。入るのは Lv5 から */
  private checkCaveDoors(): void {
    const p = this.player;
    const e = ear();
    const at = (t: { tx: number; ty: number }) => Phaser.Math.Distance.Between(p.x, p.y, t.tx * TILE + 8, t.ty * TILE + 8) < 9;
    const go = (t: { tx: number; ty: number }) => {
      p.setPosition(t.tx * TILE + 8, t.ty * TILE + 8);
      (p.body as Body).setVelocity(0, 0);
      this.cameras.main.flash(180, 20, 10, 0);
    };
    if (at(this.mapData.caveMouth)) {
      if (e.level < CAVE_MIN_LEVEL) {
        go(this.mapData.caveReturn);
        bus.emit('toast', { text: `教授「その奥はまだ危ない。Lv${CAVE_MIN_LEVEL} になってからにしなさい」`, kind: 'warn' });
      } else {
        go(this.mapData.caveEntry);
        // 挑む前の目安（v0.2.12 設計レビュー49 X4）
        if (!e.flags.caveProfHint) {
          e.flags.caveProfHint = true;
          bus.emit('dialog', { speaker: '教授（伝声管）', lines: ['最奥の主は、第1章で一番の難所だ。じゅうぶん鍛えてから行きなさい。'] });
        }
      }
    } else if (at(this.mapData.caveExit)) {
      go(this.mapData.caveReturn);
    }
  }

  private checkProximity(): void {
    const p = this.player;
    this.checkCaveDoors();
    this.checkDreamObjects();
    this.checkTympObjects();
    this.checkHill(); // 耳珠の丘（v0.4.5）
    this.checkNasopharynx(); // 上咽頭（v0.5.1）
    this.checkNose(); // 鼻腔（v0.6.0）
    this.checkSinus(); // 副鼻腔（v0.6.2）
    this.checkThroat(); // 中咽頭（v0.7.0）
    const dProf = Phaser.Math.Distance.Between(p.x, p.y, this.professor.x, this.professor.y);
    if (dProf < 22 && !this.nearProfessor) {
      this.nearProfessor = true;
      this.professorTalk();
    } else if (dProf > 40) {
      this.nearProfessor = false;
    }
    // 医療材料室（器械室の入口）と、器械の手入れ（診療所の入口）。設計レビュー24 F2・F3
    // 交換できる NPC（近づくと、その NPC の品が並ぶ画面が開く）
    if (this.atTrader) {
      const t = TRADERS.find((v) => v.id === this.atTrader)!;
      if (Phaser.Math.Distance.Between(p.x, p.y, t.tx * TILE + 8, t.ty * TILE + 8) > 40) this.atTrader = null;
    } else {
      for (const t of TRADERS) {
        if (t.hidden) continue;
        if (Phaser.Math.Distance.Between(p.x, p.y, t.tx * TILE + 8, t.ty * TILE + 8) < 26) {
          this.atTrader = t.id;
          // 届け物の依頼（設計レビュー44）：渡す物を持っていれば先に渡す
          const e = ear();
          for (const id of onVisit(e.questLog, t.id, (k) => this.haveThing(k), (k, n) => this.takeThing(k, n))) {
            bus.emit('toast', { text: `依頼「${questDef(id)!.name}」：${t.name}に届けた！掲示板で報告`, kind: 'good' });
          }
          bus.emit('shop', { kind: 'exchange', trader: t.id });
          break;
        }
      }
    }
    const dBoard = Phaser.Math.Distance.Between(p.x, p.y, BOARD_POS.x, BOARD_POS.y);
    if (dBoard < 22 && !this.atBoard) {
      this.atBoard = true;
      bus.emit('shop', { kind: 'board' });
    } else if (dBoard > 38) {
      this.atBoard = false;
    }
    const dShop = Phaser.Math.Distance.Between(p.x, p.y, SHOP_DOOR.x, SHOP_DOOR.y);
    if (dShop < 14 && !this.atShop) {
      this.atShop = true;
      bus.emit('shop', { kind: 'shop' });
    } else if (dShop > 30) {
      this.atShop = false;
    }
    const dSmith = Phaser.Math.Distance.Between(p.x, p.y, SMITH_DOOR.x, SMITH_DOOR.y);
    if (dSmith < 12 && !this.atSmith) {
      this.atSmith = true;
      bus.emit('shop', { kind: 'smith' });
    } else if (dSmith > 28) {
      this.atSmith = false;
    }
    const dDesk = Phaser.Math.Distance.Between(p.x, p.y, this.desk.x, this.desk.y);
    if (dDesk < 20 && !this.onDesk) {
      this.onDesk = true;
      ear().hp = derived().maxHp;
      ear().sp = derived().maxSp; // 処置ポイントも満タン（設計レビュー37 O1）
      void this.save(true);
      bus.emit('hud');
    } else if (dDesk > 36) {
      this.onDesk = false;
    }
  }

  private introDialog(): void {
    const name = store.data!.series.name;
    bus.emit('dialog', {
      speaker: '教授',
      lines: [
        `おお、${name}君。今日からコンカ診療所の一員だね。`,
        '外耳道の奥で、病態の化身「パトス」たちが暴れているらしい。',
        '鼓膜の門まで行って、様子を見てきなさい。',
        '途中の峡部は狭くて詰まりやすい。吸引の杖も忘れずにな。',
        '……それと、わしは時々突然質問するから、勉強もしておくように。',
      ],
      onClose: () => {
        ear().flags.intro = true;
        bus.emit('toast', { text: '左下をなぞって移動。敵に近づくと自動で攻撃します' });
        void this.save(false);
      },
    });
  }

  /** Lv3 になったら、教授が切開線を教えてくれることを知らせる（1回だけ） */
  private hintIncision(): void {
    const e = ear();
    if (e.level < INCISION_LEVEL || e.skills.includes('incision') || e.flags.incisionHint) return;
    e.flags.incisionHint = true;
    bus.emit('toast', { text: '教授が新しい技を教えてくれるらしい。集落の診療所へ', kind: 'good' });
  }

  /** 教授が魔法「切開線」を教える（Lv3 以上。設計レビュー37 O4） */
  private teachIncision(): void {
    const e = ear();
    bus.emit('dialog', {
      speaker: '教授',
      lines: [
        'だいぶ腕が上がってきたな。そろそろ剪刀の使い方を教えよう。',
        '剪刀、つまり手術用のはさみだ。',
        'この世界では、振るえば目の前を扇形に切り払える。切られた相手はしばらく傷つきやすくなる。',
        '魔法は処置ポイントを使う。ポイントは時間で戻るし、机に触れれば満タンだ。',
      ],
      onClose: () => {
        if (learnSpell(e.skills, e.magicSlots, 'incision')) {
          e.sp = derived().maxSp;
          bus.emit('toast', { text: '魔法「切開線」を覚えた！（右下の丸いボタン）', kind: 'good' });
          bus.emit('hud');
          void this.save(false);
        }
      },
    });
  }

  /** 教授が魔法「鋭匙」を教える（上鼓室の骨の壁に触れたあと。v0.4.3：設計レビュー77 PP3） */
  private teachCurette(): void {
    const e = ear();
    bus.emit('dialog', {
      speaker: '教授',
      lines: [
        '上鼓室の壁か。あそこは骨でふさがっている。これを持っていけ。',
        'ボーンキュレット、つまり鋭匙だ。骨を少しずつえぐり取る小さなさじだ。',
        'この世界では、目の前を強くえぐり、硬い殻の相手にもよく効く。骨の壁も削れるぞ。',
        '薬剤部の調合師に頼めば、ドリルの技術書もある。骨を削るのがずっと速くなる。',
      ],
      onClose: () => {
        if (learnSpell(e.skills, e.magicSlots, 'curette')) {
          bus.emit('toast', { text: '魔法「鋭匙」を覚えた！（枠がいっぱいなら、メニューの「魔法」で入れ替え）', kind: 'good' });
          bus.emit('dialog', {
            speaker: '医学メモ',
            lines: [
              '真珠腫の手術では、真珠腫を包む膜を、鼓膜や鼓索神経からはがします。上鼓室の外側の骨を少しずつ除いて、上鼓室を開くことがあります。',
              '骨を除くには、ノミと槌、ボーンキュレット（鋭匙）を回す操作、ドリル、超音波の機器が使われます。',
              '※魔法の効果と骨の壁の耐久は演出で、実際の器具の性能・手術の手順を表すものではありません。このゲームは医師の監修を受けていません。出典：JoVE（Beckmann S ほか：Endoscopic Cholesteatoma Surgery）、Bae MR ほか（PMC6453796）',
            ],
          });
          bus.emit('hud');
          void this.save(false);
        }
      },
    });
  }

  private professorTalk(): void {
    const e = ear();
    if (!e.flags.intro) return;
    // Lv100 になったら、または転生したことがあれば、教授の部屋（転生・クラス）を開く（v0.3.0）
    if (e.level >= REBIRTH_LEVEL || rebirths() > 0) {
      bus.emit('shop', { kind: 'professor' });
      return;
    }
    if (e.level >= INCISION_LEVEL && !e.skills.includes('incision')) {
      this.teachIncision();
      return;
    }
    if (e.flags.atticSeen && !e.skills.includes('curette')) {
      this.teachCurette();
      return;
    }
    let lines: string[];
    if (e.flags.bulgeDefeated) {
      lines = ['よく膨隆の主を鎮めたな。', 'だが、鼓膜の上の方のへこみ……あれは放っておけない。手術の準備を進めている。'];
    } else if (e.areasCleared.includes('a1')) {
      lines = ['鼓膜の門が赤く膨らんでいた？ 中に膿がたまって押しているんだ。', '膨らみが強くなったら、鼓膜切開刀で膿を出せ。'];
      // 準備が足りなければ出直しを勧める（設計レビュー24 F1）
      if (e.level < 6 || !e.equipment.armor) {
        lines.push('……だが今のままでは厳しい。Lv6 くらいまで鍛えて、器械室で術衣を揃えてから行け。診療所の入口では器械の手入れもできるぞ。');
      }
    } else if (!e.flags.isthmusOpen) {
      lines = ['峡部の耳垢は刃では取れん。「持替」で吸引の杖だ。', '机に触れるとセーブとHP回復ができるぞ。'];
    } else {
      lines = ['峡部を抜けたか。その先の骨部は皮膚が薄い。気をつけて進みなさい。', '敵を倒して集めた研究費は、器械室で装備に換えられる。診療所の入口では器械の手入れ（武器の強化）もできるぞ。'];
    }
    if (e.level >= 30) lines.push(`Lv${REBIRTH_LEVEL} まで鍛えたら、また来なさい。研修を最初からやり直す「転生」の話をしよう。`);
    bus.emit('dialog', { speaker: '教授', lines });
  }

  // ---------------- 仲間のスキル（v0.3.3：設計レビュー61 GG4） ----------------

  private regenT = 0;

  /** 時間で効くスキル：5秒ごとの回復（アエルギ）・拾う範囲（大耳垢） */
  private updateSkillTicks(dt: number): void {
    const t = petSkills();
    if (t.regenPct > 0) {
      this.regenT += dt;
      if (this.regenT >= SKILL_REGEN_SEC) {
        this.regenT = 0;
        const e = ear();
        const max = derived().maxHp;
        if (e.hp < max) {
          const n = Math.max(1, Math.round(max * t.regenPct));
          e.hp = Math.min(max, e.hp + n);
          this.popNumber(this.player.x, this.player.y - 12, `+${fmtNum(n)}`, '#7dff9a');
          bus.emit('hud');
        }
      }
    } else this.regenT = 0;
    if (t.pickupPct > 0) {
      // ふつうは体が触れたら拾う。範囲が広がると、少し離れたおにぎりも拾う
      const r = PICKUP_BASE * (1 + t.pickupPct);
      for (const it of this.drops.getChildren() as Phaser.GameObjects.Image[]) {
        if (it.active && Phaser.Math.Distance.Between(it.x, it.y, this.player.x, this.player.y) < r) this.pickUp(it);
      }
    }
  }

  /** 追加ダメージ（小さな炎）。会心・押し返しはない */
  private heatHit(s: Sprite, amount: number): void {
    const st = s.getData('st') as EnemyState;
    if (st.hp <= 0) return;
    this.puff(s.x + (this.fxRand() - 0.5) * 8, s.y - 4, 0xff7a3a);
    this.applyHit(s, amount, false, '#ff9a5a', 0);
  }

  // ---------------- クラスの技（v0.3.4：設計レビュー52 E3） ----------------

  private classCd = 0; // 待ち時間の残り（秒）
  private partyT = 0; // パーティータイムの残り（秒）
  private classUiT = 0;
  private classUiKey = '';

  private updateClassSkill(dt: number): void {
    this.classCd = Math.max(0, this.classCd - dt);
    this.partyT = Math.max(0, this.partyT - dt);
    if (this.partyT > 0) {
      // パーティータイムの間は、紙吹雪がこぼれ続ける
      if (this.fxRand() < dt * 12) this.confetti(this.player.x, this.player.y, 30);
    }
    this.classUiT -= dt;
    if (this.classUiT > 0) return;
    this.classUiT = 0.2;
    const def = classSkillOf(curClass().id);
    const ui = { id: def?.id ?? null, short: def?.short ?? '', cd: def ? this.classCd / def.cooldown : 0, active: this.partyT > 0 };
    const key = JSON.stringify(ui);
    if (key === this.classUiKey) return;
    this.classUiKey = key;
    bus.emit('classSkillUi', ui);
  }

  private useClassSkill(): void {
    if (this.dead) return;
    const def = classSkillOf(curClass().id);
    if (!def) return;
    if (this.classCd > 0) {
      bus.emit('toast', { text: `${def.name}はまだ使えない（あと ${Math.ceil(this.classCd)} 秒）` });
      return;
    }
    this.classCd = def.cooldown;
    if (def.id === 'rounds') this.grandRounds();
    else this.partyTime();
    this.classUiT = 0;
  }

  /** 総回診：画面の中の敵すべてに攻撃し、出している仲間の体力を半分回復する */
  private grandRounds(): void {
    const v = this.cameras.main.worldView;
    const px = this.player.x;
    const py = this.player.y;
    // 見た目：白い輪が画面いっぱいに広がる
    const ring = this.add.circle(px, py, 10).setStrokeStyle(3, 0xffffff, 0.9).setDepth(19999);
    this.tweens.add({ targets: ring, scale: Math.max(v.width, v.height) / 10, alpha: 0, duration: 600, onComplete: () => ring.destroy() });
    this.popNumber(px, py - 22, '総回診！', '#ffffff');
    for (const t of this.targets()) {
      if (!v.contains(t.x, t.y)) continue;
      this.spellHit(t, ROUNDS.mult, ROUNDS.push);
    }
    const e = ear();
    for (const kind of e.petsOut) {
      const c = this.compOf(kind);
      if (!c || c.down) continue;
      const max = petMaxHpOf(c);
      c.hp = Math.min(max, petHpOf(c) + Math.round(max * ROUNDS.petHealPct));
    }
    bus.emit('toast', { text: '総回診だ。全員、ついてきなさい！', kind: 'good' });
  }

  /** パーティータイム：10秒の間、主人公と仲間の攻撃が速くなる。ミラーボールの光と紙吹雪 */
  private partyTime(): void {
    this.partyT = PARTY_TIME.sec;
    this.popNumber(this.player.x, this.player.y - 22, 'パーティータイム！', '#ff9ad8');
    for (let i = 0; i < 24; i++) this.time.delayedCall(i * 30, () => this.confetti(this.player.x, this.player.y, 40));
    const cols = [0xff4fa0, 0xffd23a, 0x6fe0d0, 0x8fd8ff, 0xa080e0];
    const lights = cols.map((c) => this.add.circle(this.player.x, this.player.y, 10, c, 0.35).setDepth(19998).setBlendMode(Phaser.BlendModes.ADD));
    const t0 = this.time.now;
    const ev = this.time.addEvent({
      delay: 30, loop: true, callback: () => {
        const t = (this.time.now - t0) / 1000;
        lights.forEach((l, i) => l.setPosition(this.player.x + Math.cos(t * 4 + i * 1.26) * 28, this.player.y + Math.sin(t * 4 + i * 1.26) * 18));
        if (this.partyT <= 0 || this.dead) {
          ev.remove();
          lights.forEach((l) => l.destroy());
        }
      },
    });
    bus.emit('toast', { text: 'パーティータイム！ みんなノッていこう！（10秒）', kind: 'good' });
  }

  // ---------------- 当直明けの夢回廊（v0.3.1：設計レビュー58） ----------------

  private inDream(): boolean {
    return store.dreamFloor > 0;
  }

  /** 生きている夢回廊の幻 */
  private dreamEnemies(): Sprite[] {
    return this.aliveEnemies().filter((s) => {
      const g = (s.getData('st') as EnemyState).group;
      return g >= DREAM_GI0 && g < DRAGON_GI0; // 真珠竜の子（v0.4.4）は数えない
    });
  }

  private clearDreamEnemies(): void {
    for (const s of this.dreamEnemies()) {
      this.tweens.killTweensOf(s);
      s.destroy();
    }
  }

  /** 主人公と、出している仲間を場所（タイル）へ移す */
  private teleport(tx: number, ty: number): void {
    const x = tx * TILE + 8;
    const y = ty * TILE + 8;
    this.player.setPosition(x, y);
    (this.player.body as Body).setVelocity(0, 0);
    this.gatherPets();
  }

  /** 仲間を主人公のそばに集める（瞬間移動・画面の切り替えのとき） */
  private gatherPets(): void {
    const x = this.player.x;
    const y = this.player.y;
    let i = 0;
    for (const p of this.pets.values()) {
      p.s.setPosition(x + (i++ - 1) * 12, y + 12);
      (p.s.body as Body).setVelocity(0, 0);
      // 不動の仲間も一緒に移す（置き場所を新しい場所に）
      p.ax = p.s.x;
      p.ay = p.s.y;
    }
  }

  // ---------------- 画面（エリア）の切り替え（v0.4.3.1：設計レビュー79 QQ1） ----------------

  /** 主人公の位置が別のエリアに入ったら画面を切り替える。歩いて入ったときは暗転、瞬間移動のときはすぐ */
  private updateArea(): void {
    const py = this.player.y;
    const jumped = Math.abs(py - this.lastAreaCheckY) > 2 * TILE;
    this.lastAreaCheckY = py;
    if (this.areaFading && !jumped) return;
    const a = areaAtRow(Math.floor(py / TILE));
    if (a.id === this.areaId) return;
    // 境目のすぐそばでは切り替えない（境目で立ち止まっても、行ったり来たりの暗転が続かないように）
    const inside = areaAtRow(Math.floor((py - AREA_EDGE_PX) / TILE)).id === a.id && areaAtRow(Math.floor((py + AREA_EDGE_PX) / TILE)).id === a.id;
    if (!inside && !jumped && this.areaId) return;
    if (jumped || !this.areaId) {
      this.applyArea(a, false);
      return;
    }
    this.areaFading = true;
    const cam = this.cameras.main;
    cam.fadeOut(AREA_FADE_OUT_MS, 0, 0, 0);
    this.time.delayedCall(AREA_FADE_OUT_MS + 10, () => {
      this.areaFading = false;
      if (this.dead) {
        cam.fadeIn(AREA_FADE_IN_MS, 0, 0, 0);
        return;
      }
      this.applyArea(areaAtRow(Math.floor(this.player.y / TILE)), true);
      cam.fadeIn(AREA_FADE_IN_MS, 0, 0, 0);
    });
  }

  /** エリアを切り替える：カメラの範囲・外を覆う幕・場所の名前・仲間を集める */
  private applyArea(a: Area, toast: boolean): void {
    const first = !this.areaId;
    this.areaId = a.id;
    const cam = this.cameras.main;
    const viewH = cam.height / cam.zoom;
    const cy = areaCameraY(a, TILE, viewH);
    cam.setBounds(0, cy.y, MAP_W * TILE, cy.h);
    // 外を黒い幕で覆う（夢回廊は夢の空・下の覆いが別にあるので使わない）
    const [above, below] = this.areaCovers;
    const dream = a.id === 'dream';
    above.setPosition(-TILE, -AREA_COVER_PAD).setSize((MAP_W + 2) * TILE, a.y0 * TILE + AREA_COVER_PAD).setVisible(!dream);
    below.setPosition(-TILE, (a.y1 + 1) * TILE).setSize((MAP_W + 2) * TILE, (MAP_H - a.y1 - 1) * TILE + AREA_COVER_PAD).setVisible(!dream);
    if (!first) this.gatherPets();
    // 画面上の場所の名前（夢回廊は階の番号つきの名前を夢に入ったときに出す）
    if (!dream) {
      store.area = { name: a.name, en: a.en };
      bus.emit('areaChanged', { name: a.name, en: a.en });
      if (toast) bus.emit('toast', { text: a.name, kind: 'info' });
    }
  }

  /** 夢回廊の状態を消す（敵・階段・階の番号） */
  private leaveDream(): void {
    this.clearDreamEnemies();
    store.dreamFloor = 0;
    this.stairsShown = false;
    this.dreamStairs.setVisible(false);
    this.dreamSky.setVisible(false);
    this.dreamBelow.setVisible(false);
  }

  /** floor 階の夢を見る（ベッドの画面から・階段から） */
  private enterDream(floor: number): void {
    if (this.dead) return;
    const e = ear();
    if (e.level < DREAM.minLevel || floor < 1) return;
    const first = !this.inDream();
    this.clearDreamEnemies();
    this.clearBurns();
    store.dreamFloor = floor;
    this.stairsShown = false;
    this.dreamStairs.setVisible(false);
    this.dreamSky.setVisible(true);
    this.dreamBelow.setVisible(true);
    this.teleport(DREAM_START.tx, DREAM_START.ty);
    this.atClock = false;
    this.regionId = 'dream'; // 場所の名前は下で階の番号つきで出す
    this.cameras.main.flash(first ? 500 : 250, 120, 90, 200);
    this.spawnDreamFloor(floor);
    const name = `夢回廊 ${floor}階${isBossFloor(floor) ? '（主）' : ''}`;
    store.area = { name, en: 'Dream corridor' };
    bus.emit('areaChanged', { name, en: 'Dream corridor' });
    const newBest = reachFloor(dreamRecord(e), floor);
    if (first && !e.flags.dreamIntro) {
      e.flags.dreamIntro = true;
      bus.emit('dialog', {
        speaker: '当直明けの夢',
        lines: [
          '当直明けのベッドに横になると、すぐに眠ってしまった……。',
          '夢の中に、見覚えのある病の精の「幻」がいる。部屋の幻をすべて倒すと、奥へ続く階段が現れるようだ。',
          `${DREAM.checkpointEvery} 階ごとに目覚まし時計が鳴り、次はそこから見られる。左下の目覚まし時計に触れると、いつでも目を覚ませる。`,
          '※夢の中の幻と出来事は演出です。実際の病気の性質を表すものではありません。',
        ],
      });
    } else if (newBest && floor % DREAM.checkpointEvery === 0) {
      bus.emit('toast', { text: `目覚まし時計が鳴った。次からは ${floor} 階から見られる`, kind: 'good' });
    }
    if (isBossFloor(floor)) this.time.delayedCall(300, () => bus.emit('toast', { text: '大きな幻の気配……！', kind: 'warn' }));
    bus.emit('hud');
  }

  /** 部屋の上の方の床から、重ならない場所を n か所選ぶ（主人公から離れた所） */
  private dreamSpots(n: number): { tx: number; ty: number }[] {
    const out: { tx: number; ty: number }[] = [];
    for (let i = 0; i < 200 && out.length < n; i++) {
      const tx = DREAM_ROOM.left + 1 + Math.floor(Math.random() * (DREAM_ROOM.right - DREAM_ROOM.left - 1));
      const ty = DREAM_ROOM.top + 1 + Math.floor(Math.random() * 6);
      if (!WALKABLE.has(this.mapData.tiles[ty]?.[tx] ?? -1)) continue;
      if (out.some((o) => Math.abs(o.tx - tx) + Math.abs(o.ty - ty) < 2)) continue;
      if (Math.hypot(tx * TILE + 8 - this.player.x, ty * TILE + 8 - this.player.y) < 64) continue;
      out.push({ tx, ty });
    }
    return out;
  }

  /** その階の幻を出す（主の階は主＋お供） */
  private spawnDreamFloor(floor: number): void {
    const boss = isBossFloor(floor);
    let gi = DREAM_GI0;
    if (boss) {
      this.spawnGroup(gi++, { kind: 'plug', tx: DREAM_STAIRS.tx, ty: DREAM_STAIRS.ty + 2, zone: -1 }, 1, dreamBossDef(ENEMIES.plug, floor));
    }
    const n = boss ? BOSS_ESCORT : enemyCount(Math.random);
    for (const at of this.dreamSpots(n)) {
      const kind = DREAM_KINDS[Math.floor(Math.random() * DREAM_KINDS.length)];
      this.spawnGroup(gi++, { kind, tx: at.tx, ty: at.ty, zone: -1 }, 1, dreamDef(ENEMIES[kind], floor));
    }
    for (const s of this.dreamEnemies()) {
      // 幻の絵（紫の濃淡。設計レビュー58 EE1）に差し替える
      // 2コマで動いている敵は、幻の2コマに切り替える（v0.4.1）
      const dk = dreamTextureKey(s.texture.key.replace(/_f1$/, ''));
      if (!this.playEnemyAnim(s, dk) && this.textures.exists(dk)) s.setTexture(dk);
      s.setAlpha(0);
      this.tweens.add({ targets: s, alpha: 0.92, duration: 500 }); // ふわっと現れる
    }
  }

  /** 幻を倒したとき：主を初めて倒したら夢のかけらをまとめて。部屋の幻が全部いなくなったら階段 */
  private onDreamKill(st: EnemyState, x: number, y: number): void {
    if (!this.inDream()) return;
    if (st.def.dreamBoss) {
      const n = bossFirstShards(dreamRecord(ear()), store.dreamFloor);
      if (n > 0) {
        addMaterial(ear(), DREAM_SHARD, n - 1);
        this.gainMaterial(DREAM_SHARD, x, y); // 絵は1つだけ出す（数は n）
        bus.emit('toast', { text: `幻の主を初めて鎮めた！ 夢のかけら×${n}`, kind: 'good' });
      }
      bus.emit('boss', { show: false });
    }
    if (this.dreamEnemies().length === 0 && !this.stairsShown) {
      this.stairsShown = true;
      this.dreamStairs.setVisible(true).setAlpha(0);
      this.tweens.add({ targets: this.dreamStairs, alpha: 1, duration: 600 });
      this.puff(this.dreamStairs.x, this.dreamStairs.y, 0xd8c8ff);
      bus.emit('toast', { text: '部屋の奥に、次の階への階段が現れた', kind: 'good' });
    }
  }

  /** 目を覚ます（目覚まし時計の画面から）。集落の当直室のベッドのそばに戻る */
  private wakeUp(byDeath: boolean): void {
    if (!this.inDream() || this.dead) return;
    this.leaveDream();
    this.clearBurns();
    this.teleport(BED_WAKE.tx, BED_WAKE.ty);
    this.atBed = true; // その場でベッドの画面を開き直さない
    this.cameras.main.flash(300, 255, 255, 255);
    bus.emit('boss', { show: false });
    bus.emit('toast', { text: '目が覚めた。当直室のベッドの上だ', kind: 'good' });
    if (!byDeath && Math.random() < WAKE_LINE_CHANCE) {
      bus.emit('dialog', { speaker: '教授（伝声管）', lines: [WAKE_LINES[Math.floor(Math.random() * WAKE_LINES.length)]] });
    }
    bus.emit('hud');
    void this.save(false);
  }

  /** ベッド・目覚まし時計・階段に触れたか調べる */
  private checkDreamObjects(): void {
    const p = this.player;
    const dist = (t: { tx: number; ty: number }) => Phaser.Math.Distance.Between(p.x, p.y, t.tx * TILE + 8, t.ty * TILE + 8);
    if (!this.inDream()) {
      const d = dist(BED_TILE);
      if (d < 12 && !this.atBed) {
        this.atBed = true;
        bus.emit('shop', { kind: 'dream' });
      } else if (d > 28) this.atBed = false;
      return;
    }
    const dc = dist(DREAM_CLOCK);
    if (dc < 12 && !this.atClock) {
      this.atClock = true;
      bus.emit('shop', { kind: 'dream' });
    } else if (dc > 28) this.atClock = false;
    if (this.stairsShown && dist(DREAM_STAIRS) < 10) this.enterDream(store.dreamFloor + 1);
  }

  // ---------------- 転生・クラスチェンジの演出（v0.3.0） ----------------

  private popT = 0;

  /** 転生したとき：主人公のまわりに白い光 */
  private rebirthFx(): void {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const d = this.add.circle(this.player.x, this.player.y, 2, 0xffffff).setDepth(19999);
      this.tweens.add({ targets: d, x: this.player.x + Math.cos(a) * 26, y: this.player.y + Math.sin(a) * 26, alpha: 0, duration: 700, onComplete: () => d.destroy() });
    }
    this.popNumber(this.player.x, this.player.y - 18, '転生！', '#ffffff');
  }

  /** 紙吹雪を1つ */
  private confetti(x: number, y: number, spread = 18): void {
    const cols = [0xff4fa0, 0xffd23a, 0x6fe0d0, 0x8fd8ff, 0xffffff, 0xa080e0];
    const c = this.add.rectangle(x + (this.fxRand() - 0.5) * spread, y - 10 - this.fxRand() * 6, 2, 3, cols[Math.floor(this.fxRand() * cols.length)]).setDepth(19999);
    this.tweens.add({
      targets: c, y: c.y + 18 + this.fxRand() * 12, x: c.x + (this.fxRand() - 0.5) * 10, angle: 180, alpha: 0,
      duration: 700 + this.fxRand() * 400, onComplete: () => c.destroy(),
    });
  }

  /** クラスが上がったとき：紙吹雪。開業医はミラーボールの光も（ポップ・パリピの演出） */
  private classChangeFx(pop: boolean): void {
    for (let i = 0; i < 30; i++) this.time.delayedCall(i * 30, () => this.confetti(this.player.x, this.player.y, 40));
    this.popNumber(this.player.x, this.player.y - 22, `${curClass().name}になった！`, '#ffe9a0');
    if (!pop) return;
    // ミラーボール：色の光がくるくる回る（3秒）
    const cols = [0xff4fa0, 0xffd23a, 0x6fe0d0, 0x8fd8ff, 0xa080e0];
    const lights = cols.map((c) => this.add.circle(this.player.x, this.player.y, 10, c, 0.35).setDepth(19998).setBlendMode(Phaser.BlendModes.ADD));
    const t0 = this.time.now;
    const ev = this.time.addEvent({
      delay: 30, loop: true, callback: () => {
        const t = (this.time.now - t0) / 1000;
        lights.forEach((l, i) => l.setPosition(this.player.x + Math.cos(t * 4 + i * 1.26) * 28, this.player.y + Math.sin(t * 4 + i * 1.26) * 18));
        if (t > 3) {
          ev.remove();
          lights.forEach((l) => l.destroy());
        }
      },
    });
    bus.emit('dialog', { speaker: '教授（伝声管）', lines: ['……君はもう医局には戻らないのだな。', '自由に生きなさい。たまには顔を見せに来るんだぞ。'] });
  }

  /** 開業医が歩くと、紙吹雪と音符がこぼれる（v0.3.0） */
  private updatePopTrail(dt: number, moving: boolean): void {
    if (!curClass().pop || !moving) return;
    this.popT -= dt;
    if (this.popT > 0) return;
    this.popT = 0.18;
    this.confetti(this.player.x, this.player.y + 4, 10);
    if (this.fxRand() < 0.35) {
      const n = this.add.image(this.player.x + (this.fxRand() - 0.5) * 10, this.player.y - 8, 'fx_note').setDepth(19999).setScale(0.7);
      this.tweens.add({ targets: n, y: n.y - 14, alpha: 0, duration: 800, onComplete: () => n.destroy() });
    }
  }

  // ---------------- 演出 ----------------

  /** 明かりの半径・場所の暗さ・向きに合わせて暗幕を更新する */
  private updateLight(): void {
    const e = ear();
    const r = lightRadius(e.stats.luk, equipmentLight(e.equipment, gearLightWithLevel(GEARS, e.accLv)));
    if (r !== this.drawnRadius) this.drawDarkness(r);
    let d = darknessAtRow(this.player.y / TILE);
    // 戦いの間は膨隆の主の赤い光で広間が少し明るい（部屋全体が見えるように。演出）
    // 撃破後も、光錐の戻った鼓膜が見えるように明るさを保つ
    if (this.inArena() && ((this.bossActive && this.boss?.active) || ear().flags.bulgeDefeated)) d = Math.min(d, ARENA_DARK);
    this.darkness.setVisible(d > 0.01).setAlpha(d);
    this.darkness.setPosition(this.player.x + this.facing.x * LIGHT_FORWARD, this.player.y + this.facing.y * LIGHT_FORWARD);
  }

  /** 中央に明かりの穴（ふちをぼかした円）がある暗幕を描く */
  private drawDarkness(radius: number): void {
    this.drawnRadius = radius;
    const ctx = this.darkTex.getContext();
    const c = DARK_SIZE / 2;
    ctx.clearRect(0, 0, DARK_SIZE, DARK_SIZE);
    const g = ctx.createRadialGradient(c, c, radius * 0.45, c, c, radius);
    g.addColorStop(0, `rgba(${DARK_COLOR}, 0)`);
    g.addColorStop(0.6, `rgba(${DARK_COLOR}, 0.55)`);
    g.addColorStop(1, `rgba(${DARK_COLOR}, 1)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, DARK_SIZE, DARK_SIZE);
    this.darkTex.refresh();
  }

  private resetFlake(f: Phaser.GameObjects.Image, anywhere: boolean): void {
    const cam = this.cameras.main;
    const view = cam.worldView;
    const y = anywhere ? view.y + this.fxRand() * Math.max(1, view.height) : view.y - 4;
    const row = Math.floor(y / TILE);
    const cols: number[] = [];
    if (row >= 0 && row < MAP_H) {
      for (let x = 0; x < MAP_W; x++) if (WALKABLE.has(this.mapData.tiles[row][x])) cols.push(x);
    }
    const r = regionAtRow(Math.max(0, Math.min(MAP_H - 1, row)));
    if (!r.canal || cols.length === 0) {
      f.setVisible(false);
      f.setPosition(-100, y);
      return;
    }
    f.setVisible(true);
    const cx = cols[Math.floor(this.fxRand() * cols.length)];
    f.setPosition(cx * TILE + this.fxRand() * TILE, y);
  }

  private updateFlakes(dt: number): void {
    const view = this.cameras.main.worldView;
    for (const f of this.flakes) {
      f.y += CONVEYOR_SPEED * 1.5 * dt;
      if (f.y > view.bottom + 4 || f.y < view.y - 40 || !f.visible) {
        if (this.fxRand() < 0.05 || f.y > view.bottom + 4 || f.y < view.y - 40) this.resetFlake(f, f.y < view.y - 40);
      }
    }
  }

  /** 響きの粒：画面内の通れる場所に現れ、ゆらぎながら奥（上）へ進み、消える */
  private updateNotes(dt: number): void {
    const view = this.cameras.main.worldView;
    for (const n of this.notes) {
      let life = n.getData('life') as number;
      if (life <= 0) {
        // 出現：画面内のランダムな位置（通れる床の上）を探す
        if (this.fxRand() > 0.03) continue;
        const x = view.x + this.fxRand() * view.width;
        const y = view.y + this.fxRand() * view.height;
        const tx = Math.floor(x / TILE);
        const ty = Math.floor(y / TILE);
        if (ty < 0 || ty >= MAP_H || tx < 0 || tx >= MAP_W || !WALKABLE.has(this.mapData.tiles[ty][tx])) continue;
        if (regionAtRow(ty).id === 'cave') continue; // 音の通り道ではない洞窟には出さない（v0.2.10）
        n.setPosition(x, y).setData('x0', x).setData('phase', this.fxRand() * 6);
        life = 3 + this.fxRand() * 2;
        n.setData('max', life);
      }
      life -= dt;
      n.setData('life', life);
      const max = n.getData('max') as number;
      const age = max - life;
      n.y -= NOTE_SPEED * dt;
      n.x = (n.getData('x0') as number) + Math.sin(age * 2.2 + (n.getData('phase') as number)) * 3;
      // 出てくるときと消えるときはゆっくり
      const fade = Math.min(1, age / 0.6, Math.max(0, life) / 0.8);
      n.setAlpha(0.75 * fade);
    }
  }

  private puff(x: number, y: number, tint: number): void {
    const p = this.add.image(x, y, 'fx_puff').setDepth(19998).setTint(tint);
    this.tweens.add({ targets: p, scale: 1.8, alpha: 0, duration: 300, onComplete: () => p.destroy() });
  }

  private popNumber(x: number, y: number, text: string, color: string): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'ui-monospace, Menlo, monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color,
        stroke: '#1b1020',
        strokeThickness: 3,
        resolution: 4,
      })
      .setOrigin(0.5)
      .setDepth(20000);
    this.tweens.add({ targets: t, y: y - 14, alpha: 0, duration: 700, ease: 'Cubic.easeOut', onComplete: () => t.destroy() });
  }

  private applyZoom(): void {
    // 描画は端末の画素単位。1ドット＝整数画素で、論理サイズで約1.33倍に見える倍率（設計レビュー13 M8）
    const dpr = (this.registry.get('dpr') as number | undefined) ?? 1;
    this.cameras.main.setZoom(pixelZoom(dpr));
  }

  // ---------------- セーブ ----------------

  async save(showToast: boolean): Promise<void> {
    if (!store.data || this.dead) return;
    const e = ear();
    // 夢回廊の中では、ベッドのそばの位置で保存する（読み込んだら起きている。v0.3.1）
    const [sx, sy] = this.inDream() ? [BED_WAKE.tx * TILE + 8, BED_WAKE.ty * TILE + 8] : [this.player.x, this.player.y];
    e.position = { map: 'ear-a01', x: Math.round(sx), y: Math.round(sy) };
    await writeSave(store.data);
    if (showToast) bus.emit('toast', { text: 'セーブしました（HP回復）', kind: 'good' });
  }
}
