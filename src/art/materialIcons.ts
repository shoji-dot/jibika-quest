// 素材の絵（12×12。設計レビュー34 N1）。絵は演出で、菌の実際の形を表すものではない。
// Phaser のテクスチャ（拾うときの演出）と、メニュー用の画像（data URL）の両方を作る。

const ICONS: Record<string, { palette: Record<string, string>; rows: string[] }> = {
  // 熱のかけら：橙色の小さな炎の欠片
  m_heat: {
    palette: { k: '#5a1e10', o: '#f08a2a', y: '#ffd25a', r: '#d0462a' },
    rows: [
      '.....k......', '....kok.....', '....koyk....', '...kooyk....', '..kooyyok...', '..koyyyok...',
      '.kroyyyook..', '.kroyyyork..', '.krooyoork..', '..krrooork..', '...krrrrk...', '....kkkk....',
    ],
  },
  // 青い殻のかけら：青紫の丸い殻の破片
  m_shell: {
    palette: { k: '#241a4a', b: '#6a5ad0', l: '#a89af0', d: '#43369a' },
    rows: [
      '............', '...kkkkk....', '..kllbbbk...', '.klbbbbbbk..', '.klbbbbbdk..', '.kbbbbbddk..',
      '.kbbbbddk...', '.kdbbdddk...', '..kddddk.k..', '...kkkk.kdk.', '........kk..', '............',
    ],
  },
  // 小さな羽根：白い小さな羽根
  m_feather: {
    palette: { k: '#3a4a5a', w: '#ffffff', g: '#cfdce8', s: '#8a9aaa' },
    rows: [
      '.........kk.', '........kwk.', '.......kwgk.', '......kwwgk.', '.....kwwgk..', '....kwwgsk..',
      '...kwwgsk...', '..kwwgsk....', '..kwgsk.....', '.kgsk.......', '.ks.........', 'ks..........',
    ],
  },
  // 桃色の粒：桃色の粒が3つ寄り合った形
  m_grain: {
    palette: { k: '#5a1a3a', p: '#f08ab8', l: '#ffc8e0', d: '#c04a80' },
    rows: [
      '............', '....kkk.....', '...klppk....', '...kppdk....', '..kkkdkkk...', '.klppkklppk.',
      '.kppdkkppdk.', '.kpddkkpddk.', '..kkk..kkk..', '............', '............', '............',
    ],
  },
  // 耳垢のかたまり：黄土色のかたまり
  m_cerumen: {
    palette: { k: '#4a3010', y: '#d8a24a', l: '#f0c878', d: '#a8742a' },
    rows: [
      '............', '............', '....kkkk....', '..kkllyyk...', '.klyyyyydk..', '.kyyyydyyk..',
      'kyyydyyyydk.', 'kdyyyyydyyk.', '.kddyyyyddk.', '..kkdddddk..', '....kkkkk...', '............',
    ],
  },
  // 緑のぬめり：緑のしずく
  m_slime: {
    palette: { k: '#1a3a1a', g: '#3aa05a', l: '#9ae89a', d: '#2a7a3a' },
    rows: [
      '.....kk.....', '....kgk.....', '....kggk....', '...kgglgk...', '..kgglllgk..', '..kgggllgk..',
      '.kggggggggk.', '.kdggggggdk.', '.kddggggddk.', '..kddddddk..', '...kkkkkk...', '............',
    ],
  },
  // 黄色い粒：黄色い粒の小さな房
  m_cluster: {
    palette: { k: '#5a4010', y: '#e8b830', l: '#ffe680' },
    rows: [
      '............', '....kkk.....', '...klyyk....', '...kyyyk....', '.kkkkkkkkk..', 'klyyk.klyyk.',
      'kyyyk.kyyyk.', '.kkkkkkkk...', '...klyyk....', '...kyyyk....', '....kkk.....', '............',
    ],
  },
  // 黒い胞子：黒い小さな粒がいくつか
  m_spore: {
    palette: { k: '#0a0a10', b: '#3a3a48', l: '#8a8a9a' },
    rows: [
      '............', '..kk....kk..', '.kblk..kblk.', '.kbbk..kbbk.', '..kk.kk.kk..', '.....kblk...',
      '.....kbbk...', '.kk...kk..kk', 'kblk.....kbl', 'kbbk......kk', '.kk.........', '............',
    ],
  },
  // 膨隆の核：赤く光る丸い核
  m_core: {
    palette: { k: '#4a0a18', r: '#d02a48', l: '#ff8a9a', w: '#ffe0e4', d: '#901830' },
    rows: [
      '....kkkk....', '..kkrrrrkk..', '.krrllrrrrk.', '.krlwlrrrrk.', 'krrllrrrrrdk', 'krrrrrrrrrdk',
      'krrrrrrrrddk', 'krrrrrrrdddk', '.krrrrrdddk.', '.kdrrrdddk..', '..kkddddkk..', '....kkkk....',
    ],
  },
  // 濁ったしずく（v0.4.0）：薄い黄色の、少し濁ったしずく
  m_drop: {
    palette: { k: '#5a4a20', y: '#e8d890', l: '#fff4c8', d: '#b8a050', w: '#ffffff' },
    rows: [
      '.....kk.....', '....kyyk....', '....kyyk....', '...kyyyyk...', '...kylyyk...', '..kylwyyyk..',
      '..kyllyyyk..', '.kyyyyyyddk.', '.kyyyyyddk..', '.kdyyyydddk.', '..kddddddk..', '...kkkkkk...',
    ],
  },
  // 真珠のうろこ（v0.4.3）：白く光る、うろこの形のかけら
  m_pearl: {
    palette: { k: '#3a3048', w: '#ffffff', p: '#f0e8f6', l: '#d0c4e0', d: '#9a8cb4', s: '#ffc8e8' },
    rows: [
      '....kkkk....', '..kkppppkk..', '.kppwwpppdk.', '.kpwwppppdk.', 'kppwpsppppdk', 'kpppppppppdk',
      'klpppppppddk', '.klpppppddk.', '.kllpppdddk.', '..kllpdddk..', '...kklldk...', '.....kkk....',
    ],
  },
  // 真珠の核（v0.4.4）：殻のかけらに抱かれた、大きな光る真珠
  m_pearlcore: {
    palette: { k: '#2a2036', w: '#ffffff', p: '#f4eefa', l: '#d4c8e4', d: '#9a8cb4', s: '#c8b898', h: '#7a6a50' },
    rows: [
      '............', '....kkkk....', '...kwwppk...', '..kwwpppdk..', '..kwppppdk..', '..kpppppdk..',
      '.kklppddkkk.', 'kshklddkhhsk', 'kssskkkkhssk', '.kssshhhssk.', '..kkkssskk..', '....kkkk....',
    ],
  },
  // 夢のかけら（v0.3.1）：紫に光るとがった欠片と、小さな星
  m_dream: {
    palette: { k: '#2a1a4a', p: '#9a7ae0', l: '#d8c8ff', w: '#ffffff', d: '#5a3aa0', s: '#ffe9a0' },
    rows: [
      '.........s..', '.....k..sws.', '....klk..s..', '....klpk....', '...klppk....', '...kllppk...',
      '..klwlppdk..', '..kllppddk..', '.klppppddk..', '.kdpppdddk..', '..kddddkk...', '...kkkk.....',
    ],
  },
};

function draw(id: string, scale = 1): HTMLCanvasElement {
  const def = ICONS[id];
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

/** Phaser のテクスチャ「mat_<id>」を登録する */
export function registerMaterialIcons(scene: { textures: { exists(k: string): boolean; addCanvas(k: string, c: HTMLCanvasElement): unknown } }): void {
  for (const id of Object.keys(ICONS)) {
    const key = `mat_${id}`;
    if (!scene.textures.exists(key)) scene.textures.addCanvas(key, draw(id));
  }
}

const urlCache: Record<string, string> = {};
/** メニュー用の画像（data URL）。ドットがにじまないよう4倍で描く */
export function materialIconURL(id: string): string {
  if (!ICONS[id]) return '';
  urlCache[id] ??= draw(id, 4).toDataURL();
  return urlCache[id];
}

export const MATERIAL_ICON_IDS = Object.keys(ICONS);
