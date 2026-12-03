// 仲間の絵（12×12。設計レビュー39 Q2）。すべて自作。
// 敵と見分けがつくように、目を閉じた丸くおだやかな姿にする。絵は演出で、菌の実際の形を表すものではない。
// Phaser のテクスチャ（ついて歩く姿）と、メニュー用の画像（data URL）の両方を作る。

import type { CompanionKind } from '../systems/companions';

const ART: Record<CompanionKind, { palette: Record<string, string>; rows: string[] }> = {
  // おだやかなホテリ：丸い小さな炎。閉じた目と頬
  hoteri: {
    palette: { k: '#5a1e10', o: '#f08a2a', y: '#ffd25a', K: '#5a1e10', r: '#ff7a6a' },
    rows: [
      '.....kk.....',
      '....kook....',
      '...koyyok...',
      '..koyyyyok..',
      '.koyyyyyyok.',
      '.koKKyyKKok.',
      '.koyyyyyyok.',
      '.koryyyyrok.',
      '..koyyyyok..',
      '...kooook...',
      '....kkkk....',
      '............',
    ],
  },
  // おだやかなニューモ：紫の丸いしずく形
  pneumo: {
    palette: { k: '#2a1840', v: '#7a4cc8', V: '#a98be8', K: '#2a1840', r: '#e88ac8' },
    rows: [
      '............',
      '.....kk.....',
      '....kVVk....',
      '...kVVVVk...',
      '..kvVVVVvk..',
      '.kvVVVVVVvk.',
      '.kvKKVVKKvk.',
      '.kvVVVVVVvk.',
      '.kvrVVVVrvk.',
      '..kvvvvvvk..',
      '...kkkkkk...',
      '............',
    ],
  },
  // おだやかなヘモフィ：桃色の短い棒を丸くした形
  hflu: {
    palette: { k: '#5a1a2a', p: '#e86a8a', P: '#f6a6bb', K: '#5a1a2a', r: '#ff5a7a' },
    rows: [
      '............',
      '............',
      '............',
      '..kkkkkkkk..',
      '.kpPPPPPPpk.',
      'kpPKKPPKKPpk',
      'kpPPPPPPPPpk',
      'kprPPPPPPrpk',
      '.kppppppppk.',
      '..kkkkkkkk..',
      '............',
      '............',
    ],
  },
  // おだやかなモラクセ：寄り添う2つの豆
  morax: {
    palette: { k: '#5a1a2a', m: '#d9607a', M: '#f19aae', K: '#5a1a2a' },
    rows: [
      '............',
      '............',
      '............',
      '.kkkk..kkkk.',
      'kMMMMkkMMMMk',
      'kKKMMkkMKKMk',
      'kMMMMkkMMMMk',
      'kmmmmkkmmmmk',
      '.kkkk..kkkk.',
      '............',
      '............',
      '............',
    ],
  },
  // しずまった膨隆の主：平らに戻った小さな鼓膜の円盤。光の三角（光錐）つき
  bulge: {
    palette: { k: '#4a2030', g: '#c8b4b8', G: '#e2d4d6', K: '#4a2030', w: '#ffffff', r: '#f0a0a8' },
    rows: [
      '............',
      '...kkkkkk...',
      '..kGGGGGGk..',
      '.kGGGGGGGGk.',
      '.kGKKGGKKGk.',
      '.kGGGGGGGGk.',
      '.kGrGGGGrGk.',
      '.kgGGGGwwgk.',
      '..kgggwwgk..',
      '...kkkkkk...',
      '............',
      '............',
    ],
  },
};

function draw(kind: CompanionKind, scale = 1): HTMLCanvasElement {
  const def = ART[kind];
  const c = document.createElement('canvas');
  c.width = 12 * scale;
  c.height = 12 * scale;
  const ctx = c.getContext('2d')!;
  def.rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      const col = def.palette[ch];
      if (!col) return;
      ctx.fillStyle = col;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }),
  );
  return c;
}

/** Phaser のテクスチャ「pet_<種類>」を登録する */
export function registerCompanionArt(scene: { textures: { exists(k: string): boolean; addCanvas(k: string, c: HTMLCanvasElement): unknown } }): void {
  for (const kind of Object.keys(ART) as CompanionKind[]) {
    const key = `pet_${kind}`;
    if (!scene.textures.exists(key)) scene.textures.addCanvas(key, draw(kind));
  }
}

const urlCache: Partial<Record<CompanionKind, string>> = {};
/** メニュー用の画像（data URL）。ドットがにじまないよう4倍で描く */
export function companionIconURL(kind: CompanionKind): string {
  urlCache[kind] ??= draw(kind, 4).toDataURL();
  return urlCache[kind]!;
}

/** テスト用：絵の行がすべて12文字・12行か */
export const COMPANION_ART_ROWS = Object.fromEntries(Object.entries(ART).map(([k, v]) => [k, v.rows]));
