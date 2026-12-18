// クリア後の左耳「乳突の迷宮」（v0.10.0：設計レビュー132）。Phaser に依存しない純粋ロジック。数値はすべて仮。
// 医学的な背景：
// - 乳突洞は上鼓室と乳突洞口でつながり、そこから乳突蜂巣へ含気が広がる。蜂巣は上前方が大きく、下（先端）へ行くほど小さい（台帳 MED-MAS-01・ME-05）。
// - 乳突削開術は、蜂巣の間の薄い骨の仕切りを取り除いて蜂巣を開く手術（MED-DRL-01）。ゲームで仕切りを崩して進むのは演出。
// 部屋の並び・数・仕切りの位置・光る仕切りは、ゲームの演出。

export interface Cell {
  id: string;
  y0: number;
  y1: number;
  x0: number;
  x1: number;
}

/** 乳突洞（上の大きい部屋） */
export const ANTRUM: Cell = { id: 'antrum', y0: 1071, y1: 1077, x0: 4, x1: 15 };

/** 蜂巣の段（上ほど大きく、下ほど小さい：MED-MAS-01） */
export const BANDS: Cell[][] = [
  [
    { id: 'A', y0: 1079, y1: 1086, x0: 1, x1: 6 },
    { id: 'B', y0: 1079, y1: 1086, x0: 8, x1: 12 },
    { id: 'C', y0: 1079, y1: 1086, x0: 14, x1: 18 },
  ],
  [
    { id: 'a', y0: 1088, y1: 1094, x0: 1, x1: 4 },
    { id: 'b', y0: 1088, y1: 1094, x0: 6, x1: 9 },
    { id: 'c', y0: 1088, y1: 1094, x0: 11, x1: 14 },
    { id: 'd', y0: 1088, y1: 1094, x0: 16, x1: 18 },
  ],
  [
    { id: 'al', y0: 1096, y1: 1101, x0: 1, x1: 3 },
    { id: 'be', y0: 1096, y1: 1101, x0: 5, x1: 8 },
    { id: 'ga', y0: 1096, y1: 1101, x0: 10, x1: 13 },
    { id: 'de', y0: 1096, y1: 1101, x0: 15, x1: 18 },
  ],
  [
    { id: 't1', y0: 1103, y1: 1108, x0: 1, x1: 2 },
    { id: 't2', y0: 1103, y1: 1108, x0: 4, x1: 6 },
    { id: 't3', y0: 1103, y1: 1108, x0: 8, x1: 11 },
    { id: 't4', y0: 1103, y1: 1108, x0: 14, x1: 17 },
  ],
];

export const ALL_CELLS: Cell[] = [ANTRUM, ...BANDS.flat()];

export function cellById(id: string): Cell {
  const c = ALL_CELLS.find((v) => v.id === id);
  if (!c) throw new Error(`cell ${id}`);
  return c;
}

/** 崩せる薄い骨の仕切り（2マス幅）。上の部屋 up と下の部屋 down の間の行 ty、x は tx〜tx+1。hot は奥の炎へ続く道（かすかに赤く光る） */
export interface Septum {
  id: string;
  up: string;
  down: string;
  tx: number;
  ty: number;
  hot: boolean;
}

export const SEPTA: Septum[] = [
  { id: 'mas_A', up: 'antrum', down: 'A', tx: 4, ty: 1078, hot: false },
  { id: 'mas_B', up: 'antrum', down: 'B', tx: 9, ty: 1078, hot: true },
  { id: 'mas_C', up: 'antrum', down: 'C', tx: 14, ty: 1078, hot: false },
  { id: 'mas_Aa', up: 'A', down: 'a', tx: 2, ty: 1087, hot: false },
  { id: 'mas_Bb', up: 'B', down: 'b', tx: 8, ty: 1087, hot: false },
  { id: 'mas_Bc', up: 'B', down: 'c', tx: 11, ty: 1087, hot: true },
  { id: 'mas_Cd', up: 'C', down: 'd', tx: 16, ty: 1087, hot: false },
  { id: 'mas_aal', up: 'a', down: 'al', tx: 1, ty: 1095, hot: false },
  { id: 'mas_bbe', up: 'b', down: 'be', tx: 6, ty: 1095, hot: false },
  { id: 'mas_cga', up: 'c', down: 'ga', tx: 11, ty: 1095, hot: true },
  { id: 'mas_dde', up: 'd', down: 'de', tx: 16, ty: 1095, hot: false },
  { id: 'mas_alt1', up: 'al', down: 't1', tx: 1, ty: 1102, hot: false },
  { id: 'mas_bet2', up: 'be', down: 't2', tx: 5, ty: 1102, hot: false },
  { id: 'mas_gat3', up: 'ga', down: 't3', tx: 10, ty: 1102, hot: true },
  { id: 'mas_det4', up: 'de', down: 't4', tx: 15, ty: 1102, hot: false },
];

export const SEPTUM_HP = 6; // 篩骨洞と同じ（ドリル1回）

/** 扉・着き場・箱 */
export const MASTOID = {
  // 上咽頭の広場の西の壁：左の耳管の口（クリア後だけ）。手前の床に立つと左耳の鼓室へ
  npDoor: { tx: 1, ty: 418 },
  npStand: { tx: 2, ty: 418 },
  npReturn: { tx: 4, ty: 418 },
  // 左耳の鼓室（行1050〜1069）
  ltymp: { y0: 1051, y1: 1068, x0: 2, x1: 17 },
  ltArrive: { tx: 14, ty: 1060 },
  ltBackDoor: { tx: 18, ty: 1060 }, // 東の壁の扉（手前 (17,1060) に立つと上咽頭へ）
  ltBackStand: { tx: 17, ty: 1060 },
  aditusDoor: { tx: 1, ty: 1052 }, // 西の壁の上：乳突洞口（手前 (2,1052) に立つと乳突洞へ）
  aditusStand: { tx: 2, ty: 1052 },
  fromAntrum: { tx: 4, ty: 1053 }, // 乳突洞から戻ったときに立つ場所
  // 乳突洞
  antArrive: { tx: 10, ty: 1073 },
  antBackDoor: { tx: 10, ty: 1070 }, // 上の壁の扉（手前 (10,1071) に立つと左耳の鼓室へ）
  antBackStand: { tx: 10, ty: 1071 },
  // いちばん深い蜂巣 t3 の床の、閉じた骨の扉（v0.10.1 でボスの部屋へ）
  deepDoor: { tx: 9, ty: 1109 },
  // 行き止まりの箱
  chests: [
    { id: 'masChestT1', tx: 2, ty: 1106, money: 3000, mat: 'm_drop', n: 4 },
    { id: 'masChestT2', tx: 5, ty: 1106, money: 3000, mat: 'm_drop', n: 4 },
    { id: 'masChestT4', tx: 16, ty: 1106, money: 5000, mat: 'm_drop', n: 6 },
  ],
} as const;

/** マス (x,y) が迷宮・左耳の鼓室の床か（仕切りの行は、崩せる仕切りの2マスだけ床：その上に骨の壁を置く） */
export function inMastoidTile(x: number, y: number): boolean {
  const L = MASTOID.ltymp;
  if (y >= L.y0 && y <= L.y1 && x >= L.x0 && x <= L.x1) return true;
  for (const c of ALL_CELLS) if (y >= c.y0 && y <= c.y1 && x >= c.x0 && x <= c.x1) return true;
  for (const s of SEPTA) if (y === s.ty && (x === s.tx || x === s.tx + 1)) return true;
  return false;
}

/** 崩した仕切り（id の集合）のもとで、部屋 from から行ける部屋 */
export function reachableCells(from: string, broken: Set<string>): Set<string> {
  const seen = new Set([from]);
  const q = [from];
  while (q.length) {
    const c = q.shift()!;
    for (const s of SEPTA) {
      if (!broken.has(s.id)) continue;
      const n = s.up === c ? s.down : s.down === c ? s.up : null;
      if (n && !seen.has(n)) {
        seen.add(n);
        q.push(n);
      }
    }
  }
  return seen;
}

/** マス (tx,ty) がどの部屋か */
export function cellAt(tx: number, ty: number): string | null {
  return ALL_CELLS.find((c) => ty >= c.y0 && ty <= c.y1 && tx >= c.x0 && tx <= c.x1)?.id ?? null;
}

// ---------------- 乳突の奥のボス「乳突炎」（v0.10.1：設計レビュー134） ----------------
// 急性融合性乳突炎は、粘膜の炎症が蜂巣の骨の仕切りを壊していく型（台帳 MED-MAS-02）。
// ボスが部屋の仕切りを溶かす・部屋を移る・熱の点は演出で、病気の実際の進み方や治療を表すものではない。

/** ボス部屋の6つの小部屋（2段×3列） */
export const ARENA_CELLS: Cell[] = [
  { id: 'Lt', y0: 1112, y1: 1119, x0: 1, x1: 5 },
  { id: 'Mt', y0: 1112, y1: 1119, x0: 7, x1: 12 },
  { id: 'Rt', y0: 1112, y1: 1119, x0: 14, x1: 18 },
  { id: 'Lb', y0: 1121, y1: 1128, x0: 1, x1: 5 },
  { id: 'Mb', y0: 1121, y1: 1128, x0: 7, x1: 12 },
  { id: 'Rb', y0: 1121, y1: 1128, x0: 14, x1: 18 },
];

/** ボス部屋の仕切り。vertical は縦向き（1マス×2マス：tx・ty〜ty+1）、横向きは2マス×1マス（tx〜tx+1・ty） */
export interface ArenaSeptum {
  id: string;
  a: string;
  b: string;
  tx: number;
  ty: number;
  vertical: boolean;
}

export const ARENA_SEPTA: ArenaSeptum[] = [
  { id: 'arena_LMt', a: 'Lt', b: 'Mt', tx: 6, ty: 1115, vertical: true },
  { id: 'arena_MRt', a: 'Mt', b: 'Rt', tx: 13, ty: 1115, vertical: true },
  { id: 'arena_LMb', a: 'Lb', b: 'Mb', tx: 6, ty: 1124, vertical: true },
  { id: 'arena_MRb', a: 'Mb', b: 'Rb', tx: 13, ty: 1124, vertical: true },
  { id: 'arena_L', a: 'Lt', b: 'Lb', tx: 2, ty: 1120, vertical: false },
  { id: 'arena_M', a: 'Mt', b: 'Mb', tx: 9, ty: 1120, vertical: false },
  { id: 'arena_R', a: 'Rt', b: 'Rb', tx: 15, ty: 1120, vertical: false },
];

export const ARENA = {
  y0: 1110,
  y1: 1129,
  // t3 の床の扉の手前 → ボス部屋
  deepStand: { tx: 9, ty: 1108 },
  arrive: { tx: 10, ty: 1114 },
  backDoor: { tx: 10, ty: 1111 }, // 上の壁の扉（手前 (10,1112) に立つと t3 へ）
  backStand: { tx: 10, ty: 1112 },
  backArrive: { tx: 9, ty: 1106 },
  startCell: 'Mb',
} as const;

/** マス (x,y) がボス部屋の床か（小部屋の中と、仕切りのマス） */
export function inArenaTile(x: number, y: number): boolean {
  for (const c of ARENA_CELLS) if (y >= c.y0 && y <= c.y1 && x >= c.x0 && x <= c.x1) return true;
  for (const s of ARENA_SEPTA) {
    if (s.vertical && x === s.tx && (y === s.ty || y === s.ty + 1)) return true;
    if (!s.vertical && y === s.ty && (x === s.tx || x === s.tx + 1)) return true;
  }
  return false;
}

/** 小部屋のまん中の px */
export function arenaCellCenter(id: string): { x: number; y: number } {
  const c = ARENA_CELLS.find((v) => v.id === id)!;
  return { x: ((c.x0 + c.x1 + 1) / 2) * 16, y: ((c.y0 + c.y1 + 1) / 2) * 16 };
}

/** px (x,y) がどの小部屋か */
export function arenaCellAtPx(x: number, y: number): string | null {
  const tx = Math.floor(x / 16);
  const ty = Math.floor(y / 16);
  return ARENA_CELLS.find((c) => ty >= c.y0 && ty <= c.y1 && tx >= c.x0 && tx <= c.x1)?.id ?? null;
}

export const MASTOIDITIS = {
  name: '乳突炎', // 名前は仮
  hp: 50000,
  def: 22,
  atk: 44,
  exp: 4500,
  money: 1300,
  erodeEvery: 9, // 仕切りを溶かす間隔（秒）
  erodeWarn: 1, // 溶ける前に赤く光る（秒）
  moveEvery: 15, // 部屋を移る間隔
  moveWarn: 1.2,
  heatEvery: 3.5, // 熱の点
  heatEveryFused: 2.5, // 仕切りが全部なくなったあと
  heatWindup: 0.9,
  heatR: 20,
  heatAtk: 40,
  bugsPerErode: 2,
  bugsMax: 4,
} as const;

/** 移る順番（乱数は使わない）。今いる部屋は飛ばす */
export const MOVE_ORDER = ['Lt', 'Rb', 'Rt', 'Lb', 'Mt', 'Mb'] as const;

/** n 回目に移る部屋（今いる部屋 cur は飛ばす） */
export function nextCell(n: number, cur: string): string {
  for (let k = 0; k < MOVE_ORDER.length; k++) {
    const c = MOVE_ORDER[(n + k) % MOVE_ORDER.length];
    if (c !== cur) return c;
  }
  return cur;
}

/** 次に溶かす仕切り：ボスのいる部屋に面した、残っている仕切りを先に。なければ残っているもののうち最初。全部なければ null */
export function erodeTarget(cell: string, intact: Set<string>): ArenaSeptum | null {
  const left = ARENA_SEPTA.filter((s) => intact.has(s.id));
  return left.find((s) => s.a === cell || s.b === cell) ?? left[0] ?? null;
}

/** 崩れた仕切り（id の集合）のもとで、小部屋 from から行ける小部屋 */
export function arenaReach(from: string, broken: Set<string>): Set<string> {
  const seen = new Set([from]);
  const q = [from];
  while (q.length) {
    const c = q.shift()!;
    for (const s of ARENA_SEPTA) {
      if (!broken.has(s.id)) continue;
      const n = s.a === c ? s.b : s.b === c ? s.a : null;
      if (n && !seen.has(n)) {
        seen.add(n);
        q.push(n);
      }
    }
  }
  return seen;
}

/** 左耳のクリアのご褒美（仮） */
export const LEFT_EAR_REWARD = { title: '乳突の踏破者', money: 8000, exp: 20000 } as const;
