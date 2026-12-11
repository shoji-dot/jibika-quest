// 耳珠の丘（v0.4.5：設計レビュー84 SS2）の絵：「耳珠の軟骨」の結晶（16×22・3段階）と、集落の「丘への小道」の目印。
// 結晶の形・色は演出で、実際の軟骨の見た目を表すものではない。
import type Phaser from 'phaser';

/** 軟骨の結晶。段階 0：無傷、1：欠けはじめ、2：あと少し */
function drawCrystal(stage: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 22;
  const g = c.getContext('2d')!;
  const px = (x: number, y: number, w: number, h: number, col: string) => {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
  };
  // 台座の草と土
  px(1, 18, 14, 4, '#3a2a20');
  px(2, 18, 12, 2, '#6a8a4a');
  // 結晶の外の線と本体（半透明の青白い軟骨。左が明るい）
  const top = stage >= 2 ? 9 : stage === 1 ? 5 : 1;
  px(4, top, 8, 18 - top, '#1c2a3a');
  px(5, top + 1, 3, 17 - top, '#e8f4ff');
  px(8, top + 1, 3, 17 - top, '#a8c8e0');
  px(6, top + 2, 1, 6, '#ffffff');
  if (stage === 0) {
    px(3, 6, 2, 11, '#1c2a3a'); // 左の小さな結晶
    px(3, 7, 1, 9, '#c8e0f4');
    px(11, 8, 2, 9, '#1c2a3a'); // 右の小さな結晶
    px(12, 9, 1, 7, '#8ab0d0');
  }
  if (stage >= 1) {
    // 切り口
    px(5, top, 6, 1, '#ffffff');
    px(9, top + 3, 1, 4, '#5a7a9a');
  }
  return c;
}

/** 丘への小道の目印（16×16）：小さな石段と草 */
function drawPath(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const g = c.getContext('2d')!;
  for (let i = 0; i < 3; i++) {
    g.fillStyle = '#5a3a2a';
    g.fillRect(3 + i, 11 - i * 4, 10 - i * 2, 4);
    g.fillStyle = '#c89a7a';
    g.fillRect(4 + i, 11 - i * 4, 8 - i * 2, 2);
  }
  g.fillStyle = '#5aa05a';
  g.fillRect(1, 13, 2, 3);
  g.fillRect(13, 12, 2, 4);
  return c;
}

export function registerHillArt(scene: Phaser.Scene): void {
  for (let st = 0; st < 3; st++) if (!scene.textures.exists(`tragus_crystal${st}`)) scene.textures.addCanvas(`tragus_crystal${st}`, drawCrystal(st));
  if (!scene.textures.exists('hill_path')) scene.textures.addCanvas('hill_path', drawPath());
}
