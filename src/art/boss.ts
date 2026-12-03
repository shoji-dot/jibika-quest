// 中ボス「膨隆の主」と関連する効果の絵（設計レビュー21 3-2）。
// 姿：赤く膨らみ、光錐が消えた鼓膜の門（急性中耳炎の鼓膜所見：発赤・膨隆・光錐の減弱。S43）。
// 顔のある「病気の精」として描く。患者の姿にはしない。
import Phaser from 'phaser';

type RGB = [number, number, number];

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, c: RGB | string): void {
  ctx.fillStyle = typeof c === 'string' ? c : `rgb(${c[0]},${c[1]},${c[2]})`;
  ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
}

// 色（赤く腫れた膜）
const RIM: RGB = [236, 170, 178]; // 鼓膜輪（縁）
const DEEP: RGB = [128, 34, 50]; // 外側の暗い赤
const RED: RGB = [178, 52, 66];
const BRIGHT: RGB = [214, 92, 98];
const SHINE: RGB = [246, 160, 150]; // 膨らみの頂点のつや
const OUTLINE: RGB = [70, 18, 30];

/**
 * 膨隆の主（96×64）。frame 0 と 1 で膨らみを少し変えて、脈打つように見せる。
 */
function drawBulge(frame: 0 | 1): HTMLCanvasElement {
  const W = 96;
  const H = 64;
  const [c, ctx] = canvas(W, H);
  const cx = 48;
  const cy = 30;
  const rx = 45 + frame;
  const ry = 28 + frame;
  // 足元の影
  for (let x = -40; x <= 40; x++) {
    for (let y = -3; y <= 3; y++) {
      if ((x / 40) ** 2 + (y / 3) ** 2 <= 1) px(ctx, cx + x, 60 + y, 'rgba(40,10,20,0.35)');
    }
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const e = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (e > 1) continue;
      let col: RGB;
      if (e > 0.93) col = OUTLINE;
      else if (e > 0.82) col = RIM;
      else {
        // 膨らみの頂点（中心よりやや上）から外側へ明るさが下がる。ドットらしく段階で塗る
        const d = Math.hypot((x - cx) / rx, (y - (cy - 6)) / ry);
        const checker = (x + y) % 2 === 0;
        if (d < 0.22) col = checker || d < 0.14 ? SHINE : BRIGHT;
        else if (d < 0.45) col = BRIGHT;
        else if (d < 0.62) col = checker ? BRIGHT : RED;
        else if (d < 0.78) col = RED;
        else col = checker ? RED : DEEP;
      }
      px(ctx, x, y, col);
    }
  }
  // 顔（怒った目と口）。frame 1 は目を細める
  const eye = (ex: number, ey: number, flip: number) => {
    const h = frame === 0 ? 5 : 3;
    for (let y = 0; y < h; y++) for (let x = 0; x < 7; x++) px(ctx, ex + x, ey + y + (frame === 0 ? 0 : 1), [255, 244, 236]);
    for (let y = 0; y < h - 1; y++) for (let x = 0; x < 3; x++) px(ctx, ex + 2 + x, ey + 1 + y + (frame === 0 ? 0 : 1), [40, 10, 20]);
    // つり上がった眉
    for (let i = 0; i < 9; i++) px(ctx, ex - 1 + i, ey - 2 - Math.round((flip > 0 ? i : 8 - i) * 0.35), OUTLINE);
  };
  eye(31, 24, 1);
  eye(58, 24, -1);
  // ぎざぎざの口
  for (let i = 0; i < 22; i++) {
    const y = 40 + (i % 4 < 2 ? 0 : 1) + frame;
    px(ctx, 37 + i, y, OUTLINE);
    px(ctx, 37 + i, y + 1, [96, 20, 34]);
  }
  return c;
}

/**
 * 洞窟の主「固まった大耳垢」（48×48。v0.2.11 設計レビュー46 V4）。
 * 硬い殻の耳垢のかたまり。表面に黒いカビと緑のぬめり。顔のある「病気の精」として描く（演出）。
 * cracked = 1 は殻が割れて、中のやわらかい耳垢が見える姿。
 */
function drawPlug(cracked: 0 | 1): HTMLCanvasElement {
  const W = 48;
  const H = 48;
  const [c, ctx] = canvas(W, H);
  const cx = 24;
  const cy = 24;
  const CRUST: RGB = [118, 72, 26]; // 殻（暗い茶色）
  const CRUST2: RGB = [150, 96, 38];
  const SOFT: RGB = [222, 168, 80]; // 中のやわらかい耳垢
  const SOFT2: RGB = [244, 206, 128];
  const EDGE: RGB = [58, 34, 12];
  // 決まった模様（毎回同じ形）
  const noise = (x: number, y: number) => {
    const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return n - Math.floor(n);
  };
  // 足元の影
  for (let x = -20; x <= 20; x++) {
    for (let y = -2; y <= 2; y++) {
      if ((x / 20) ** 2 + (y / 2) ** 2 <= 1) px(ctx, cx + x, 45 + y, 'rgba(30,16,6,0.4)');
    }
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      // でこぼこの輪郭（角度で半径を変える）
      const a = Math.atan2(y - cy, x - cx);
      const r = 20 + 1.6 * Math.sin(a * 5) + 1.2 * Math.sin(a * 3 + 1);
      const d = Math.hypot(x - cx, (y - cy) * 1.08);
      if (d > r) continue;
      let col: RGB;
      if (d > r - 1.2) col = EDGE;
      else if (cracked && d < r - 5) col = noise(x, y) < 0.3 ? SOFT2 : SOFT; // 割れて中が見える
      else col = noise(x, y) < 0.35 ? CRUST2 : CRUST;
      px(ctx, x, y, col);
    }
  }
  // 黒いカビの点（アスペルギルスの黒い胞子の演出）と緑のぬめり
  const spots: [number, number, number][] = [[12, 14, 2], [34, 12, 2], [38, 30, 2], [9, 30, 1], [28, 38, 1]];
  for (const [sx, sy, sr] of spots) {
    for (let y = -sr; y <= sr; y++) for (let x = -sr; x <= sr; x++) {
      if (x * x + y * y <= sr * sr) px(ctx, sx + x, sy + y, [26, 26, 32]);
    }
    px(ctx, sx, sy - sr - 1, [200, 200, 210]); // 白い糸
  }
  for (const [gx, gy, gw] of [[16, 36, 6], [30, 8, 4]] as const) {
    for (let i = 0; i < gw; i++) {
      px(ctx, gx + i, gy, [70, 170, 90]);
      if (i % 2 === 0) px(ctx, gx + i, gy + 1, [40, 120, 60]);
    }
  }
  // 割れ目（殻が割れた姿）
  if (cracked) {
    const crack = [[24, 5], [23, 8], [25, 11], [22, 14], [10, 22], [13, 24], [16, 23], [38, 21], [35, 24], [33, 23]];
    for (const [x, y] of crack) {
      px(ctx, x, y, EDGE);
      px(ctx, x + 1, y + 1, EDGE);
    }
  }
  // 顔：硬いうちはむっとした目、割れたら困った目
  const eye = (ex: number) => {
    for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) px(ctx, ex + x, 20 + y, [255, 240, 220]);
    for (let y = 0; y < 3; y++) for (let x = 0; x < 2; x++) px(ctx, ex + 2 + x, 21 + y, [30, 16, 6]);
    for (let i = 0; i < 7; i++) {
      const tilt = cracked ? (ex < 24 ? -1 : 1) : ex < 24 ? 1 : -1;
      px(ctx, ex - 1 + i, 18 - Math.round(((tilt > 0 ? i : 6 - i) * 0.3)), EDGE);
    }
  };
  eye(15);
  eye(27);
  for (let i = 0; i < 10; i++) px(ctx, 19 + i, cracked ? 30 + (i % 3 === 0 ? 1 : 0) : 30, EDGE);
  return c;
}

/** 膿の水たまり（踏むと遅くなる） */
function drawPus(): HTMLCanvasElement {
  const [c, ctx] = canvas(18, 10);
  for (let y = 0; y < 10; y++) {
    for (let x = 0; x < 18; x++) {
      const e = ((x - 8.5) / 8.5) ** 2 + ((y - 4.5) / 4.5) ** 2;
      if (e > 1) continue;
      px(ctx, x, y, e > 0.7 ? [168, 146, 70] : e < 0.15 ? [250, 238, 170] : [220, 200, 110]);
    }
  }
  return c;
}

/** しずくが落ちてくる場所の印（影） */
function drawDripMark(): HTMLCanvasElement {
  const [c, ctx] = canvas(14, 8);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 14; x++) {
      const e = ((x - 6.5) / 6.5) ** 2 + ((y - 3.5) / 3.5) ** 2;
      if (e <= 1) px(ctx, x, y, e > 0.6 ? 'rgba(60,20,30,0.75)' : 'rgba(60,20,30,0.4)');
    }
  }
  return c;
}

/** 落ちてくるしずく */
function drawDrop(): HTMLCanvasElement {
  const [c, ctx] = canvas(5, 7);
  const rows = ['..y..', '..y..', '.yyy.', 'yyYyy', 'yyYyy', 'yyyyy', '.yyy.'];
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === 'y') px(ctx, x, y, [226, 204, 108]);
    else if (ch === 'Y') px(ctx, x, y, [252, 244, 190]);
  }));
  return c;
}

/** 弛緩部の小さなへこみ（陥凹ポケット）。撃破後に鼓膜の上の方に表示する */
function drawPocket(): HTMLCanvasElement {
  const [c, ctx] = canvas(7, 4);
  const rows = ['.ddddd.', 'dDDDDDd', 'dDDDDDd', '.ddddd.'];
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === 'd') px(ctx, x, y, [150, 120, 132]);
    else if (ch === 'D') px(ctx, x, y, [92, 64, 80]);
  }));
  return c;
}

export function registerBossArt(scene: Phaser.Scene): void {
  const add = (key: string, c: HTMLCanvasElement) => {
    if (!scene.textures.exists(key)) scene.textures.addCanvas(key, c);
  };
  add('bulge0', drawBulge(0));
  add('bulge1', drawBulge(1));
  add('plug0', drawPlug(0));
  add('plug1', drawPlug(1));
  add('fx_pus', drawPus());
  add('fx_dripmark', drawDripMark());
  add('fx_drop', drawDrop());
  add('fx_pocket', drawPocket());
}
