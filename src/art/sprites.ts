// ドット絵データ（すべて自作。外部素材は使わない）
// 16×16。左半分（8列）を書き、右半分は左右反転でつくる（mirror: true）。
// 主人公（16×24）は hero.ts で管理する。
// '.' は透明。文字ごとの色は palette で指定する。

export interface SpriteDef {
  palette: Record<string, string>;
  rows: string[];
  mirror?: boolean;
}

const OUTLINE = '#2a1a2a';

export const SPRITES: Record<string, SpriteDef> = {
  // 響きの民（音を運ぶ住人）：水色の音符の形の体（設計レビュー15 P3）。左右対称ではないため反転しない
  hibiki0: {
    palette: { k: '#2a1a2a', c: '#8fdcff', C: '#4aa8d8', w: '#ffffff' },
    rows: [
      '................',
      '..........kk....',
      '.........kCck...',
      '.........kccCk..',
      '.........kc.kCk.',
      '.........kc..kk.',
      '.........kc.....',
      '.........kc.....',
      '....kkkkkkc.....',
      '...kccccccck....',
      '..kcwkccwkcck...',
      '..kccccccccck...',
      '..kccCCCCcck....',
      '...kkkkkkkk.....',
      '................',
      '................',
    ],
  },
  hibiki1: {
    palette: { k: '#2a1a2a', c: '#8fdcff', C: '#4aa8d8', w: '#ffffff' },
    rows: [
      '..........kk....',
      '.........kCck...',
      '.........kccCk..',
      '.........kc.kCk.',
      '.........kc..kk.',
      '.........kc.....',
      '.........kc.....',
      '....kkkkkkc.....',
      '...kccccccck....',
      '..kcwkccwkcck...',
      '..kccccccccck...',
      '..kccCCCCcck....',
      '...kkkkkkkk.....',
      '................',
      '................',
      '................',
    ],
  },

  // 教授：白髪・眼鏡・ネクタイ
  // 薬剤部の調合師（v0.2.3）。白衣に緑の帽子、手に小瓶
  // 依頼の掲示板（v0.2.9：設計レビュー44）：木の板に貼り紙
  board: {
    mirror: false,
    palette: { k: OUTLINE, b: '#a8743a', d: '#7a5028', w: '#f4efe0', y: '#f6e08a', g: '#bfe6b0', r: '#c05a4a' },
    rows: [
      '................',
      '.kkkkkkkkkkkkkk.',
      '.kbbbbbbbbbbbbk.',
      '.kbwwwwbbyyyybk.',
      '.kbwrrwbbyyyybk.',
      '.kbwwwwbbyyyybk.',
      '.kbwwwwbbbbbbbk.',
      '.kbbbbbbwwwwwbk.',
      '.kbggggbwrrrwbk.',
      '.kbggggbwwwwwbk.',
      '.kbbbbbbbbbbbbk.',
      '.kkkkkkkkkkkkkk.',
      '....kdk..kdk....',
      '....kdk..kdk....',
      '....kdk..kdk....',
      '...kkkkkkkkkk...',
    ],
  },

  pharmacist: {
    mirror: false,
    palette: { k: OUTLINE, w: '#f4f4f0', s: '#f2c6a0', g: '#4a9a6a', b: '#7ac8e8', p: '#3a3a48', h: '#5a3a2a' },
    rows: [
      '................',
      '.....kkkkkk.....',
      '....kggggggk....',
      '...kggggggggk...',
      '...khhhhhhhhk...',
      '...khssssssshk..',
      '...kskkssskksk..',
      '...kssssssssk...',
      '....kssskssk....',
      '...kwwwwwwwwk...',
      '..kwwwwwwwwwwk..',
      '..kswwwwwwwwbk..',
      '...kwwwwwwwkbk..',
      '...kwwwwwwwwk...',
      '....kpk..kpk....',
      '....kk....kk....',
    ],
  },

  professor: {
    mirror: true,
    palette: { k: OUTLINE, w: '#f4f4f0', s: '#f2c6a0', g: '#d8d8e0', r: '#c03a3a', p: '#3a3a48' },
    rows: [
      '........',
      '....kkkk',
      '...kgggg',
      '..kggggg',
      '..kgssss',
      '..kskkks',
      '..ksssss',
      '..ksgggs',
      '...kssss',
      '..kwwwwr',
      '.kwwwwwr',
      '.kswwwww',
      '..kwwwww',
      '..kwwwww',
      '...kpk..',
      '...kk...',
    ],
  },

  // ホテリ（炎症）
  hoteri: {
    mirror: true,
    palette: { k: '#5a1a10', r: '#e0402a', o: '#ff8a2a', y: '#ffe066' },
    rows: [
      '........',
      '.......k',
      '......kr',
      '.....kro',
      '....kroo',
      '...kroyo',
      '...kroyy',
      '..kroyyy',
      '..krokyy',
      '..kroyyy',
      '..krooyy',
      '...krooo',
      '....krrr',
      '.....kkk',
      '........',
      '........',
    ],
  },

  // ニューモ（肺炎球菌モチーフ）：グラム陽性＝紫系。槍の穂先形
  pneumo: {
    mirror: true,
    palette: { k: '#2a1840', v: '#7a4cc8', V: '#a98be8' },
    rows: [
      '........',
      '........',
      '........',
      '.......k',
      '......kv',
      '.....kvV',
      '....kvVV',
      '....kvkV',
      '...kvvVV',
      '...kvvvv',
      '...kvvvv',
      '....kvvv',
      '.....kkk',
      '........',
      '........',
      '........',
    ],
  },

  // ヘモフィ（インフルエンザ菌モチーフ）：グラム陰性＝桃色系。小さな短い棒
  hflu: {
    mirror: true,
    palette: { k: '#5a1a2a', p: '#e86a8a', P: '#f6a6bb' },
    rows: [
      '........',
      '........',
      '........',
      '........',
      '........',
      '....kkkk',
      '...kpPPP',
      '..kpPkPP',
      '..kpppPP',
      '...kpppp',
      '....kkkk',
      '........',
      '........',
      '........',
      '........',
      '........',
    ],
  },

  // モラクセ（モラクセラ・カタラーリスモチーフ）：グラム陰性＝桃色系。豆形
  morax: {
    mirror: true,
    palette: { k: '#5a1a2a', m: '#d9607a', M: '#f19aae' },
    rows: [
      '........',
      '........',
      '........',
      '........',
      '....kkkk',
      '...kmMMM',
      '..kmMMMM',
      '..kmMkMM',
      '..kmmMMM',
      '..kmmmmm',
      '...kmmmm',
      '....kk..',
      '........',
      '........',
      '........',
      '........',
    ],
  },

  // ---- 耳垢の洞窟の敵（v0.2.10：設計レビュー46 V3）。見た目は演出で、菌の実際の形を表すものではない ----
  // アエルギ（緑膿菌モチーフ。外耳炎：台帳 MED-OE-01）：緑の短い棒とぬめり
  aeru: {
    mirror: false,
    palette: { k: '#1a3a1a', g: '#3aa05a', G: '#7ad87a', s: '#5ac06a' },
    rows: [
      '................',
      '................',
      '................',
      '................',
      '................',
      '.....kkkkkk.....',
      '...kkggGGGgkk...',
      '..kgGGGGGGGGgk..',
      '..kgGkGGGGkGgk..',
      '..kggGGGGGGggk..',
      '...kkggggggkk...',
      '.....kkkkkk.....',
      '....s......s....',
      '....s..s........',
      '.......s........',
      '................',
    ],
  },

  // スタフィ房（黄色ブドウ球菌モチーフ。外耳炎：MED-OE-01）：黄色い粒のかたまり
  staph: {
    mirror: false,
    palette: { k: '#5a4010', y: '#e8b830', Y: '#ffe680' },
    rows: [
      '................',
      '................',
      '................',
      '......kkkk......',
      '.....kyYYyk.....',
      '.....kykYkk.....',
      '...kkkyyyykkk...',
      '..kyYYkkkkYYyk..',
      '..kyyYykkyyYyk..',
      '..kyyykkkkyyyk..',
      '...kkkyYYykkk...',
      '.....kyyYyk.....',
      '.....kyyyyk.....',
      '......kkkk......',
      '................',
      '................',
    ],
  },

  // ニゲル（アスペルギルスモチーフ。外耳道真菌症：MED-OM-01）：白い糸の先に黒い丸
  niger: {
    mirror: false,
    palette: { k: '#0a0a10', b: '#2a2a34', B: '#5a5a6a', w: '#f0f0f0', s: '#b8b8c0' },
    rows: [
      '................',
      '......kkkk......',
      '.....kbbBbk.....',
      '....kbBbbbbk....',
      '....kbwbbwbk....',
      '....kbbbbbbk....',
      '.....kbbbbk.....',
      '......kkkk......',
      '.......ws.......',
      '.......ws.......',
      '.......ws.......',
      '.....w.wsw......',
      '......wws.w.....',
      '.....w.ws.w.....',
      '....w..ws..w....',
      '....ssssssss....',
    ],
  },

  // 耳垢の洞窟の入口（暗い穴）と出口（外の光が見える穴）。v0.2.10
  cave_hole: {
    mirror: false,
    palette: { k: '#3a2410', d: '#8a5a24', v: '#120a08' },
    rows: [
      '................',
      '....kkkkkkkk....',
      '..kkddddddddkk..',
      '.kddvvvvvvvvddk.',
      '.kdvvvvvvvvvvdk.',
      'kdvvvvvvvvvvvvdk',
      'kdvvvvvvvvvvvvdk',
      'kdvvvvvvvvvvvvdk',
      'kdvvvvvvvvvvvvdk',
      'kdvvvvvvvvvvvvdk',
      '.kdvvvvvvvvvvdk.',
      '.kddvvvvvvvvddk.',
      '..kkddddddddkk..',
      '....kkkkkkkk....',
      '................',
      '................',
    ],
  },
  cave_exit: {
    mirror: false,
    palette: { k: '#3a2410', l: '#c8a060', w: '#fff4d8', y: '#ffd24a' },
    rows: [
      '................',
      '....kkkkkkkk....',
      '..kkllllllllkk..',
      '.kllwwwwwwwwllk.',
      '.klwwwwyywwwwlk.',
      'klwwwwyyyywwwwlk',
      'klwwwyyyyyywwwlk',
      'klwwwwwyywwwwwlk',
      'klwwwwwyywwwwwlk',
      'klwwwwwyywwwwwlk',
      '.klwwwwwwwwwwlk.',
      '.kllwwwwwwwwllk.',
      '..kkllllllllkk..',
      '....kkkkkkkk....',
      '................',
      '................',
    ],
  },

  // 耳垢の塊（障害物）
  cerumen: {
    mirror: true,
    palette: { k: '#4a2a10', c: '#b07a2a', C: '#d8a24a', d: '#8a5a1a' },
    rows: [
      '........',
      '........',
      '.....kkk',
      '...kkCCC',
      '..kCCCCc',
      '.kCCcCCC',
      '.kCCCCcc',
      'kCcCCCcC',
      'kCCCccCC',
      'kcCCCCdc',
      'kccCCddc',
      '.kcdcccd',
      '.kdcccdd',
      '..kkdddd',
      '....kkkk',
      '........',
    ],
  },

  // 診療所の机（セーブ地点）
  desk: {
    mirror: true,
    palette: { k: OUTLINE, n: '#8a5a3a', N: '#b07a50', e: '#6ad0ff' },
    rows: [
      '........',
      '........',
      '........',
      '...kkkkk',
      '...keeee',
      '...keeee',
      '...kkkkk',
      '......kk',
      'kkkkkkkk',
      'kNNNNNNN',
      'knnnnnnn',
      'kk......',
      'kk......',
      'kk......',
      '........',
      '........',
    ],
  },

  // 当直のおにぎり（ドロップ品）
  onigiri: {
    mirror: true,
    palette: { k: OUTLINE, w: '#ffffff', n: '#1f3a2a' },
    rows: [
      '........',
      '........',
      '........',
      '.......k',
      '......kw',
      '.....kww',
      '....kwww',
      '...kwwww',
      '...kwwww',
      '..kwwwnn',
      '..kwwwnn',
      '..kkkknn',
      '........',
      '........',
      '........',
      '........',
    ],
  },
};

/** 左半分＋反転で16列の行を得る */
export function expandRows(def: SpriteDef): string[] {
  return def.rows.map((r) => (def.mirror ? r + [...r].reverse().join('') : r));
}
