// 終章 内耳の後半：蝸牛「渦巻の塔」とラスボス「内リンパ水腫」（v0.9.2：設計レビュー128）。Phaser に依存しない純粋ロジック。数値はすべて仮（ハードル高めで良い）。
// 医学的な背景：
// - 蝸牛は2回転半のらせん（台帳 MED-INE-02）。頂の有毛細胞は低い音に、基部（前庭窓の近く）は高い音に応じる（MED-INE-03）。
// - メニエール病の主な組織の変化は内リンパ水腫で、膜迷路に内リンパがたまりすぎ、蝸牛と前庭のはたらきが発作のように乱れる。原因はまだよく分かっていない（MED-MEN-01）。
// 塔を折り返しの5階（1つの階＝半回転）として描くこと、上の階ほど細くすること、音の高さを5段に分けること、
// 水が満ちる・引く・発作の波は、ゲームの演出で、病気の実際の進み方や治療を表すものではない。

/** 塔の階（下から1階＝基部 … 5階＝頂）。y0〜y1 が通路の行、x0〜x1 が横の範囲。up は次の階への上り口（2マス幅の x） */
export interface TowerFloor {
  n: number;
  y0: number;
  y1: number;
  x0: number;
  x1: number;
  up: { x0: number; x1: number }; // 上の階へつらぬく2マス（5階は、てっぺんの扉）
  bell: { tx: number; ty: number }; // 音の鈴（上り口の手前）
  pitch: string; // 鈴の音の高さ（5段に分けるのは演出）
  wave: number; // 壁ぎわの波の模様の波長 px（下ほど細かい＝高い音）
}

export const TOWER_TOP = 990;
export const TOWER_BOTTOM = 1029;

export const FLOORS: TowerFloor[] = [
  { n: 1, y0: 1020, y1: 1025, x0: 1, x1: 18, up: { x0: 16, x1: 17 }, bell: { tx: 13, ty: 1021 }, pitch: 'とても高い音', wave: 6 },
  { n: 2, y0: 1013, y1: 1016, x0: 2, x1: 17, up: { x0: 3, x1: 4 }, bell: { tx: 6, ty: 1014 }, pitch: '高い音', wave: 10 },
  { n: 3, y0: 1006, y1: 1009, x0: 3, x1: 16, up: { x0: 14, x1: 15 }, bell: { tx: 12, ty: 1007 }, pitch: '中くらいの音', wave: 16 },
  { n: 4, y0: 999, y1: 1002, x0: 4, x1: 15, up: { x0: 5, x1: 6 }, bell: { tx: 8, ty: 1000 }, pitch: '低い音', wave: 24 },
  { n: 5, y0: 992, y1: 995, x0: 5, x1: 14, up: { x0: 14, x1: 14 }, bell: { tx: 11, ty: 993 }, pitch: 'とても低い音', wave: 34 },
];

export const COCHLEA = {
  entry: { tx: 10, ty: 1027 }, // 1階の下の端の扉：前庭へ戻る（くぼみは2行：1026〜1027）
  arrive: { tx: 10, ty: 1024 }, // 前庭から来たときに立つ場所
  summitDoor: { tx: 15, ty: 993 }, // 5階の東の端の扉：頂の部屋へ（くぼみは2行：993〜994）。鈴を5つ鳴らすと開く
  fromSummit: { tx: 13, ty: 993 }, // 頂の部屋から戻ったときに立つ場所
} as const;

/** 頂の部屋（丸い部屋。中心は (10, 1040.5) マス、半径8マス） */
export const APEX = {
  y0: 1030,
  y1: 1049,
  cx: 10,
  cy: 1040,
  r: 8,
  door: { tx: 1, ty: 1040 }, // 西の端の扉：塔の5階へ戻る（くぼみは2行：1040〜1041）
  arrive: { tx: 3, ty: 1040 },
} as const;

/** 部屋の中心 px */
export const APEX_PX = { x: APEX.cx * 16, y: (APEX.cy + 0.5) * 16 } as const;

/** 階と階の間の壁をつらぬく上り口の行（下の階の y0-3 〜 y0-1） */
export function stairRows(f: TowerFloor): number[] {
  return [f.y0 - 3, f.y0 - 2, f.y0 - 1];
}

/** マス (x,y) が塔の通路か（階の通路・上り口・入口のくぼみ・てっぺんの扉のくぼみ） */
export function inTowerTile(x: number, y: number): boolean {
  for (let i = 0; i < FLOORS.length; i++) {
    const f = FLOORS[i];
    if (y >= f.y0 && y <= f.y1 && x >= f.x0 && x <= f.x1) return true;
    if (i < FLOORS.length - 1 && stairRows(FLOORS[i]).includes(y) && x >= f.up.x0 && x <= f.up.x1) return true;
  }
  if (x === COCHLEA.entry.tx && (y === COCHLEA.entry.ty || y === COCHLEA.entry.ty - 1)) return true;
  if (x === COCHLEA.summitDoor.tx && (y === COCHLEA.summitDoor.ty || y === COCHLEA.summitDoor.ty + 1)) return true;
  return false;
}

/** マス (x,y) が頂の部屋の床か（丸い部屋＋西の扉のくぼみ） */
export function inApexTile(x: number, y: number): boolean {
  if (y < APEX.y0 || y > APEX.y1) return false;
  if (x === APEX.door.tx && (y === APEX.door.ty || y === APEX.door.ty + 1)) return true;
  return Math.hypot(x + 0.5 - APEX.cx, y + 0.5 - (APEX.cy + 0.5)) <= APEX.r;
}

/** 行 y がどの階か（通路の行でなければ 0） */
export function floorAtRow(y: number): number {
  return FLOORS.find((f) => y >= f.y0 && y <= f.y1)?.n ?? 0;
}

// ---------------- ラスボス「内リンパ水腫」 ----------------

export const HYDROPS = {
  name: '内リンパ水腫', // 名前は仮
  hp: 48000, // 設計レビュー128 では 64000。自動プレイで倒しきれなかったので下げた（レポート129）
  def: 24,
  atk: 46,
  exp: 5000,
  money: 1500,
  // 満ちる → 満ちきる → 引く（秒）。満ちる長さは体力が 2/3・1/3 を切ると短くなる
  fillSec: [7, 6, 5],
  fullSec: 2,
  ebbSec: 5,
  dryMax: 128, // 乾いた円の半径 px（引ききったとき。部屋の半径8マス＝128）
  dryMin: 56, // 満ちきったとき
  scaleMax: 1.5, // ボスの絵の大きさ（満ちきったとき）
  swellDmg: 0.5, // 満ちる・満ちきる間のダメージ倍率（設計レビュー128 では 0.4。レポート129）
  waterSlow: 0.55, // 水の中の動きの速さ
  waterTick: 0.6, // 水の中で体力が減る間隔（秒）
  waterDmg: 6,
  waveAtk: 52, // 発作の波
  waveGrow: 1.1, // 波が広がる長さ（秒）
  waveR0: 24,
  waveWidth: 12,
  waveGap: Math.PI / 3, // 切れ目の広さ（60°）
  dropsPerFull: 1, // 満ちきるたびに出す内リンパのしずく（設計レビュー128 では 2・同時に4。レポート129）
  dropsMax: 2,
} as const;

export type HydropsPhase = 'fill' | 'full' | 'ebb';

/** 残り体力の割合 hpFrac での、満ちる長さ */
export function fillSecFor(hpFrac: number): number {
  if (hpFrac <= 1 / 3) return HYDROPS.fillSec[2];
  if (hpFrac <= 2 / 3) return HYDROPS.fillSec[1];
  return HYDROPS.fillSec[0];
}

/** 1回りの長さ */
export function cycleSec(hpFrac: number): number {
  return fillSecFor(hpFrac) + HYDROPS.fullSec + HYDROPS.ebbSec;
}

/** 1回りの中の経過 u 秒の段階と、その段階の中の進み具合（0〜1） */
export function hydropsPhase(u: number, hpFrac: number): { phase: HydropsPhase; k: number } {
  const fill = fillSecFor(hpFrac);
  const t = Math.max(0, u);
  if (t < fill) return { phase: 'fill', k: t / fill };
  if (t < fill + HYDROPS.fullSec) return { phase: 'full', k: (t - fill) / HYDROPS.fullSec };
  return { phase: 'ebb', k: Math.min(1, (t - fill - HYDROPS.fullSec) / HYDROPS.ebbSec) };
}

/** 段階と進み具合から、乾いた円の半径 px（これより外は水） */
export function dryRadius(phase: HydropsPhase, k: number): number {
  const span = HYDROPS.dryMax - HYDROPS.dryMin;
  if (phase === 'fill') return HYDROPS.dryMax - span * k;
  if (phase === 'full') return HYDROPS.dryMin;
  return HYDROPS.dryMin + span * k;
}

/** ボスの絵の大きさ（乾いた円が小さいほどふくらむ） */
export function hydropsScale(dryR: number): number {
  const k = (HYDROPS.dryMax - dryR) / (HYDROPS.dryMax - HYDROPS.dryMin);
  return 1 + (HYDROPS.scaleMax - 1) * Math.max(0, Math.min(1, k));
}

/** 段階ごとの、ボスへのダメージ（引く間だけ、そのまま通る） */
export function hydropsDamage(amount: number, phase: HydropsPhase): number {
  return phase === 'ebb' ? amount : Math.max(1, Math.round(amount * HYDROPS.swellDmg));
}

/** 発作の波が始まってから t 秒の輪の半径 */
export function hydropsWaveRadius(t: number): number {
  const k = Math.max(0, Math.min(1, t / HYDROPS.waveGrow));
  return HYDROPS.waveR0 + (HYDROPS.dryMax - HYDROPS.waveR0) * k;
}

/** 角度の差（-π〜π） */
function angDiff(a: number, b: number): number {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/** ボスから見て距離 dist・角度 ang の主人公が、半径 r・切れ目の向き gapAng の波に当たるか */
export function hydropsWaveHits(dist: number, ang: number, r: number, gapAng: number): boolean {
  if (Math.abs(dist - r) > HYDROPS.waveWidth / 2) return false;
  return Math.abs(angDiff(ang, gapAng)) > HYDROPS.waveGap / 2;
}

/** n 回目の波の切れ目の向き（毎回変わる。乱数は使わず、黄金角で回す） */
export function waveGapAngle(n: number): number {
  return (n * 2.399963) % (Math.PI * 2);
}

/** クリアのご褒美（仮） */
export const GAME_CLEAR_REWARD = { title: '響きを届けた者', money: 10000, exp: 30000 } as const;
