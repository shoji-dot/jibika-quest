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
  add('fx_pus', drawPus());
  add('fx_dripmark', drawDripMark());
  add('fx_drop', drawDrop());
  add('fx_pocket', drawPocket());
}
