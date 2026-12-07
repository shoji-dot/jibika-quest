// 当直明けの夢回廊（v0.3.1）の小物の絵：当直室のベッド・夢の階段・目覚まし時計（16×16）。すべて演出
import type Phaser from 'phaser';
import { drawRows } from './art';

const ART: Record<string, { palette: Record<string, string>; rows: string[] }> = {
  // 当直室のベッド：白い枕と青い掛け布団、木の枠。上に小さな「Z」
  dream_bed: {
    palette: { k: '#2a1a1a', w: '#ffffff', g: '#d8d8e0', b: '#5a8ad0', l: '#8ab4f0', d: '#3a5a9a', o: '#8a5a3a', z: '#c8b8ff' },
    rows: [
      '..........zzz...',
      '...........z....',
      '..........zzz...',
      '.kkkkkkkkkkkkkk.',
      '.kowwwwkbbbbbbok',
      '.kowgwwklllbbbok',
      '.kowwwgkbbbbbbok',
      '.kokkkkkbbbbllok',
      '.kobbbbbbbbbbbok',
      '.kollbbbbbbbbbok',
      '.kobbbbbbbbdddok',
      '.kodddddddddddok',
      '.kooooooooooooo.',
      '.ko..........ok.',
      '.kk..........kk.',
      '................',
    ],
  },
  // 夢の階段：光る紫の段が奥へ続く
  dream_stairs: {
    palette: { k: '#1a1030', a: '#e8d8ff', b: '#b898f0', c: '#8a6ad0', d: '#5a3aa0' },
    rows: [
      '................',
      '...kkkkkkkkkk...',
      '...kddddddddk...',
      '..kkkkkkkkkkkk..',
      '..kcccccccccck..',
      '.kkkkkkkkkkkkkk.',
      '.kbbbbbbbbbbbbk.',
      'kkkkkkkkkkkkkkkk',
      'kaaaaaaaaaaaaaak',
      'kaaaaaaaaaaaaaak',
      'kkkkkkkkkkkkkkkk',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  // 目覚まし時計：2つのベルのついた丸い時計
  dream_clock: {
    palette: { k: '#2a1a1a', r: '#e04a5a', w: '#ffffff', y: '#ffd24a', g: '#c8c8d0' },
    rows: [
      '................',
      '..kk........kk..',
      '.kyyk......kyyk.',
      '.kyk.kkkkkk.kyk.',
      '..kkrrrrrrrrkk..',
      '..krrwwwwwwrrk..',
      '.krwwwwkwwwwwrk.',
      '.krwwwwkwwwwwrk.',
      '.krwwwwkkkkwwrk.',
      '.krwwwwwwwwwwrk.',
      '..krwwwwwwwwrk..',
      '..krrwwwwwwrrk..',
      '...kkrrrrrrkk...',
      '...kg.kkkk.gk...',
      '..kk........kk..',
      '................',
    ],
  },
};

/** 幻の絵のキー（元の絵のキーから） */
export function dreamTextureKey(key: string): string {
  return `dream_${key}`;
}

/**
 * 幻の絵：元の絵の明るさだけを残して、紫の濃淡に置き換えた絵を作る（v0.3.1）。
 * 色をかけ合わせる方法では茶色・黄色の絵が紫に見えないため、絵そのものを作る
 */
function makePhantom(scene: Phaser.Scene, key: string): void {
  const out = dreamTextureKey(key);
  if (scene.textures.exists(out) || !scene.textures.exists(key)) return;
  const src = scene.textures.get(key).getSourceImage() as HTMLCanvasElement | HTMLImageElement;
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(src, 0, 0);
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  const dark = [34, 18, 70];
  const light = [214, 176, 255];
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const l = Math.min(1, (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255 * 1.15 + 0.08);
    for (let k = 0; k < 3; k++) d[i + k] = Math.round(dark[k] + (light[k] - dark[k]) * l);
  }
  ctx.putImageData(img, 0, 0);
  scene.textures.addCanvas(out, c);
}

/** Phaser のテクスチャを登録する（すでにあれば何もしない）。phantomKeys は幻の絵を作る元の絵 */
export function registerDreamArt(scene: Phaser.Scene, phantomKeys: string[] = []): void {
  for (const [key, def] of Object.entries(ART)) {
    if (scene.textures.exists(key)) continue;
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 16;
    const ctx = c.getContext('2d')!;
    drawRows(ctx, def.rows, def.palette);
    scene.textures.addCanvas(key, c);
  }
  for (const k of phantomKeys) makePhantom(scene, k);
}
