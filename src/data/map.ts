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
export const MAP_H = 208; // v0.2.10：集落の下（行140〜189）に耳垢の洞窟（設計レビュー46）。v0.3.1：その下（行190〜207）に夢回廊の部屋（設計レビュー58）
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
        walls.push([x, y, r === 'cart' || r === 'village' ? T.SKIN_WALL : T.BONE_WALL]);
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
