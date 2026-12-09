// 仲間の絵（v0.4.2.4：設計レビュー71 LL2・73 NN3）。
// 仲間は「穏やかにしない・小さくしない」（2026-12-09 ユーザー）：敵と同じ絵・同じ大きさで連れて歩く。
// ボスから仲間になった2種（耳垢の主・鼓膜の膨隆の主）だけは、48×48 にまとめた絵を持つ。
// 以前の 12×12 の「目を閉じた丸い姿」は使わない（控え：docs/backup/v0.4.2.4/companionArt.ts）。
// 絵は演出で、菌の実際の形を表すものではない。

import type { CompanionKind } from '../systems/companions';
import { ENEMIES } from '../data/gameData';
import { SPRITES, expandRows, type SpriteDef } from './sprites';

/** ボスから仲間になった姿（48×48）。2コマ目は キー_f1 */
const BIG: Record<string, { palette: Record<string, string>; rows: string[] }> = {
  // 耳垢のゴーレム（耳垢栓塞の主から）。48×48（設計レビュー73 NN3）
  plug: {
    palette: { a: '#140800', b: '#936938', c: '#c2822c', d: '#dda95a', e: '#a96b23', f: '#84521d', g: '#c79755', h: '#f7d07c', i: '#965718', j: '#7d4510', k: '#5c2f09', l: '#552a07', m: '#452104', n: '#6a3a0f', o: '#5f340f', p: '#190800', q: '#3b1f07', r: '#1e0c00', s: '#361903', t: '#090000', u: '#000000', v: '#49280b', w: '#271000', x: '#291809', y: '#281403', z: '#a87c42', A: '#0e0501', B: '#67431d', C: '#1c1005' },
    rows: [
      '................................................',
      '................................................',
      '.....................aaaaaa.....................',
      '...................aabcddefaa...................',
      '..................aghhddeciija..................',
      '.................ahhdccgeeiijja.................',
      '................adhdcgcciijjklma................',
      '................addcceefniinonpqa...............',
      '...............aihcoqeinjnomrsqba...............',
      '...............acctneukjkjtjcuvfa...............',
      '...............aiiucduwomnucduxda...............',
      '...............aljjuurrqqmmuuuxga...............',
      '...............atqkmrpylwmsyuubza...............',
      '...............aaswvkmsyrppppbgxa...............',
      '..............adhhouutttAAAuAgfrkaa.............',
      '............aahhhhzvxuuuuuuuzosvijya............',
      '...........azhhhhhhzBxvBBBvByyljnkfqa...........',
      '..........aghhhhddhdzlqvqqqyskijloqosaa.........',
      '.........afhhddddgcccceinoljiiifnlknmqBa........',
      '........ahvhhhdgccceecieieijijiomswssbea........',
      '.......adgwggcgecgeieejefeifinnrrrAwscika.......',
      '......aehfpogddcceceeeiifionjfoyrpwAvdelva......',
      '.....aBhhjwvgccincceijjijkjjvnnsyswufcelkqa.....',
      '.....ahgcvtvBcksyAjeiijjjmnnknnllmsydcikmoqa....',
      '....ahdccsrqoeAApulijlnnjjplnojmlswogeenllqa....',
      '...azdccjlswqieCrwvnojlnljomknmmmywcdeijkkqna...',
      '..azdceinvrBbojlqsqnoknvkkkmlvqswrrmeqnoklnlla..',
      '.aBhdciflwpBgwjnkvomoqvmlltvlssqrmAvjnnooovkjsa.',
      '.aeceejjsruzbrjmknkmskmmykqmvlmsrsAojjjnnlokvza.',
      '.aklnnokvwugBwkvqllykqvvylmsolmyqrAwfjnnjvsufda.',
      '.akfnjnllrxgowllmmslqqqlsmrswrrppyprfijjomsAzba.',
      '..aiijnnlwBgxqlqsslsslqyysrrsApApywAknfjnlspgBa.',
      '..ajjjnlywfgusqmssyynlmyryrytwAttpswknlnnluqga..',
      '..anjinqyuzbAyympwrywrrprsrpwrrrrrpubijnsmwoga..',
      '..amjjprtAgBurpyywyyrApAAypyywsyrpAzzjltpswbda..',
      '..asjmCvbggaubqAryrsrpAtpywtwrppAxggaodzfCubba..',
      '...aizggzBa.aqbbqptrwwwwrpyrrpppbgza.aqbgdggBa..',
      '...azbaaaa...aabgbvAttwAtpppAwbggBa...aaaaBza...',
      '....aa........afBbggbBvxqqBbgggbxa........aa....',
      '..............adjrxBzggdggggbfvtrxa.............',
      '.............aecijAxBaaaaaatysusmfa.............',
      '.............acejoszba....askjnkqva.............',
      '............afcejlrzba....aqjjjnksoa............',
      '............adcksmsgva.....aijwwlmoa............',
      '............adksxxqgBa.....ajlqqqvwya...........',
      '...........aczgggggga......afggggggba...........',
      '............aaaaaaaa........aaaaaaaa............',
      '................................................',
    ],
  },
  // plug の2コマ目
  plug_f1: {
    palette: { a: '#140800', b: '#936938', c: '#c2822c', d: '#dda95a', e: '#a96b23', f: '#84521d', g: '#c79755', h: '#f7d07c', i: '#965718', j: '#7d4510', k: '#5c2f09', l: '#552a07', m: '#452104', n: '#6a3a0f', o: '#5f340f', p: '#190800', q: '#3b1f07', r: '#1e0c00', s: '#361903', t: '#090000', u: '#000000', v: '#49280b', w: '#271000', x: '#291809', y: '#281403', z: '#a87c42', A: '#0e0501', B: '#67431d', C: '#1c1005' },
    rows: [
      '................................................',
      '................................................',
      '................................................',
      '.....................aaaaaa.....................',
      '...................aabcddefaa...................',
      '..................aghhddeciija..................',
      '.................ahhdccgeeiijja.................',
      '................adhdcgcciijjklma................',
      '................addcceefniinonpqa...............',
      '...............aihcoqeinjnomrsqba...............',
      '...............acctneukjkjtjcuvfa...............',
      '...............aiiucduwomnucduxda...............',
      '...............aljjuurrqqmmuuuxga...............',
      '...............atqkmrpylwmsyuubza...............',
      '...............aaswvkmsyrppppbgxa...............',
      '..............adhhouutttAAAuAgfrkaa.............',
      '............aahhhhzvxuuuuuuuzosvijya............',
      '...........azhhhhhhzBxvBBBvByyljnkfqa...........',
      '..........aghhhhddhdzlqvqqqyskijloqosaa.........',
      '.........afhhddddgcccceinoljiiifnlknmqBa........',
      '........ahvhhhdgccceecieieijijiomswssbea........',
      '.......adgwggcgecgeieejefeifinnrrrAwscika.......',
      '......aehfpogddcceceeeiifionjfoyrpwAvdelva......',
      '.....aBhhjwvgccincceijjijkjjvnnsyswufcelkqa.....',
      '.....ahgcvtvBcksyAjeiijjjmnnknnllmsydcikmoqa....',
      '....ahdccsrqoeAApulijlnnjjplnojmlswogeenllqa....',
      '...azdccjlswqieCrwvnojlnljomknmmmywcdeijkkqna...',
      '..azdceinvrBbojlqsqnoknvkkkmlvqswrrmeqnoklnlla..',
      '.aBhdciflwpBgwjnkvomoqvmlltvlssqrmAvjnnooovkjsa.',
      '.aeceejjsruzbrjmknkmskmmykqmvlmsrsAojjjnnlokvza.',
      '.aklnnokvwugBwkvqllykqvvylmsolmyqrAwfjnnjvsufda.',
      '.akfnjnllrxgowllmmslqqqlsmrswrrppyprfijjomsAzba.',
      '..aiijnnlwBgxqlqsslsslqyysrrsApApywAknfjnlspgBa.',
      '..ajjjnlywfgusqmssyynlmyryrytwAttpswknlnnluqga..',
      '..amjjprtAgBurpyywyyrApAAypyywsyrpAzzjltpswbda..',
      '..asjmCvbggaubqAryrsrpAtpywtwrppAxggaodzfCubba..',
      '...aizggzBa.aqbbqptrwwwwrpyrrpppbgza.aqbgdggBa..',
      '...azbaaaa...aabgbvAttwAtpppAwbggBa...aaaaBza...',
      '....aa........afBbggbBvxqqBbgggbxa........aa....',
      '..............adjrxBzggdggggbfvtrxa.............',
      '.............aecijAxBaaaaaatysusmfa.............',
      '.............acejoszba....askjnkqva.............',
      '............afcejlrzba....aqjjjnksoa............',
      '............adcksmsgva.....aijwwlmoa............',
      '............adksxxqgBa.....ajlqqqvwya...........',
      '...........aczgggggga......afggggggba...........',
      '............aaaaaaaa........aaaaaaaa............',
      '................................................',
    ],
  },
  // 膿の大スライムの王（鼓膜の膨隆の主から）。48×48（設計レビュー73 NN3）
  bulge: {
    palette: { a: '#1a0206', b: '#66481f', c: '#ad8c4f', d: '#f6ca71', e: '#ac4623', f: '#4e1c1e', g: '#311514', h: '#1d0007', i: '#f57e3a', j: '#fef7bb', k: '#e54a33', l: '#c2292c', m: '#520113', n: '#37000c', o: '#e99d61', p: '#80101f', q: '#d63230', r: '#73061a', s: '#a71727', t: '#5b0415', u: '#080001', v: '#550011', w: '#000000', x: '#2d000a', y: '#110004', z: '#2d030b', A: '#270008', B: '#32000c', C: '#000002' },
    rows: [
      '................................................',
      '................................................',
      '................................................',
      '........................a.......................',
      '.......................aba......................',
      '......................acba......................',
      '.............aa....aa.adea.aa....aa.............',
      '............acea..aceaadeaacea..acea............',
      '............adea..adeabdefadea..adea............',
      '............adega.adehciebadega.adega...........',
      '...........adieeaadiebdiebdieeaadieea...........',
      '...........aiffbbjeggeeggecffbekcfbbga..........',
      '............afccbjjbcbbfbfbfbbfllmnaa...........',
      '..........aajccccojccecdopbfeeepqrprga..........',
      '.........adjjjjjjjjjjijddioiiikqkqqsqra.........',
      '........ajjjjjjjjjdddioddcikkkqkllslpsta........',
      '.......ajjjjjjjjjdoooiiiitbkkklqlllssrpsa.......',
      '......adjjjjjjjddooiiiikffkkkkqllslspplmta......',
      '.....aojjjjjjjddoiiiiiiikkkqqlqlslsspsmrrta.....',
      '.....ajjjjjjjddiiiiiikkkqkqqqllllssssrppmmma....',
      '....adjjjjjdueioiiikkkqkqqqlllllllrntprtvvma....',
      '...abdddjdddwwwxeiikkkqqlqlllqlpmyywrrrtvnnfa...',
      '...aodddooiiizywwwxsqkqqllllpmuuwyAnBrrmmmnfa...',
      '...aoiiooiiiiebcbguwwsllsllwwwfbbtmnntttmnnbga..',
      '..abiiiiiiiiikddbgebzrllsslmccbgbbrrrrtmnnAbba..',
      '..asiiiiikkkkkccfhebmmssssssbbgheemrtvmnnnxfoa..',
      '..aoikkkkkkqqqqbeebrmssssssssbeebmAmvmnnBBxfba..',
      '..aqqkkikkkqqllpmmmmtsspppsssrBBzABtmmmmnnxfoa..',
      '..aqqqqqllllllllsppppppppppppprmmvtvmnnBBBAfoa..',
      '..aqqqqqqqllllsssssrrrppprrrrrrrrtvmmnnnBBAfoa..',
      '..aqqqqqqqlllllssstrrrrrrrrrrtrrttvmmnnnBBAfoa..',
      '..aqqqqqqqllllllsmtttrrrttttttttttvmmnnnBBAfoa..',
      '..aqqqqqqqlllllsnnvtvvttvvvmnnnnttvmmnnBBBAfoa..',
      '..aqqqqqllllllswjjhwjjhwjjhwjjjjuvtmmnAhABAfoa..',
      '..aqqqqqdollqsBxbcwubcwubcwubcbcwBmmnBdchAAfoa..',
      '..aqqqldddiqsAnnAfwyhfwyhfwyygwfwAnmnoddchAfoa..',
      '..aqqqqiddipABnnnuuyyuuyyuuyuwwyynnBxcddcyAfoa..',
      '..aqqqqqiimCxBBBnnuyyyyyyyyyuuyhxnBBAxccuyxfoa..',
      '..aqqqqqlnwABBBBBnAuuuuuuuuuuyhhnBBBBxhCuxxfoa..',
      '..aqqqqklhxBBBBBBBnhyhhhhhhhyhhnBBBBBBBBBBxfoa..',
      '..aqqqksyxBBBBBBBBBBhhhhhhhhhhxnBBBBBBBBBBAfoa..',
      '..aqqksyABBBBBBBBBBBnnnnnnnnnnBBBBBBBBBBBBAfoa..',
      '..aqqsuhAAAAxxxxxxxBBBBBBBBBBxxxxxxxxxxxAAAgoa..',
      '..aqsggfffffffffffzhhhhhhhhhhhffffffffffffgfoa..',
      '..alcooccccclssssspsssssssssssppssssecccccoooa..',
      '..afsssspsppprrrrprrrrrrrrrrrrrrrrprpprpprrpfa..',
      '..aAAAAAhAhhhmtttrttttttttttttttrrnhhhhAAAAAha..',
      '...aaaauuhyynvmmmmmmmmmmmmmmmmmmmnhhhyhyuaaaa...',
    ],
  },
  // bulge の2コマ目
  bulge_f1: {
    palette: { a: '#1a0206', b: '#66481f', c: '#ad8c4f', d: '#f6ca71', e: '#ac4623', f: '#4e1c1e', g: '#311514', h: '#1d0007', i: '#f57e3a', j: '#fef7bb', k: '#e54a33', l: '#c2292c', m: '#520113', n: '#37000c', o: '#e99d61', p: '#80101f', q: '#d63230', r: '#73061a', s: '#a71727', t: '#5b0415', u: '#080001', v: '#550011', w: '#000000', x: '#2d000a', y: '#110004', z: '#2d030b', A: '#270008', B: '#32000c', C: '#000002' },
    rows: [
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '........................a.......................',
      '.......................aba......................',
      '......................acba......................',
      '.............aa....aa.adea.aa....aa.............',
      '............acea..aceaadeaacea..acea............',
      '............adea..adeabdefadea..adea............',
      '............adega.adehciebadega.adega...........',
      '...........adieeaadiebdiebdieeaadieea...........',
      '...........aiffbbjeggeeggecffbekcfbbga..........',
      '............afccbjjbcbbfbfbfbbfllmnaa...........',
      '..........aajccccojccecdopbfeeepqrprga..........',
      '.........adjjjjjjjjjjijddioiiikqkqqsqra.........',
      '........ajjjjjjjjjdddioddcikkkqkllslpsta........',
      '.......ajjjjjjjjjdoooiiiitbkkklqlllssrpsa.......',
      '......adjjjjjjjddooiiiikffkkkkqllslspplmta......',
      '.....aojjjjjjjddoiiiiiiikkkqqlqlslsspsmrrta.....',
      '.....ajjjjjjjddiiiiiikkkqkqqqllllssssrppmmma....',
      '....adjjjjjdueioiiikkkqkqqqlllllllrntprtvvma....',
      '...abdddjdddwwwxeiikkkqqlqlllqlpmyywrrrtvnnfa...',
      '...aodddooiiizywwwxsqkqqllllpmuuwyAnBrrmmmnfa...',
      '...aoiiooiiiiebcbguwwsllsllwwwfbbtmnntttmnnbga..',
      '..abiiiiiiiiikddbgebzrllsslmccbgbbrrrrtmnnAbba..',
      '..asiiiiikkkkkccfhebmmssssssbbgheemrtvmnnnxfoa..',
      '..aoikkkkkkqqqqbeebrmssssssssbeebmAmvmnnBBxfba..',
      '..aqqkkikkkqqllpmmmmtsspppsssrBBzABtmmmmnnxfoa..',
      '..aqqqqqllllllllsppppppppppppprmmvtvmnnBBBAfoa..',
      '..aqqqqqqqllllsssssrrrppprrrrrrrrtvmmnnnBBAfoa..',
      '..aqqqqqqqlllllssstrrrrrrrrrrtrrttvmmnnnBBAfoa..',
      '..aqqqqqqqllllllsmtttrrrttttttttttvmmnnnBBAfoa..',
      '..aqqqqqqqlllllsnnvtvvttvvvmnnnnttvmmnnBBBAfoa..',
      '..aqqqqqdollqsBxbcwubcwubcwubcbcwBmmnBdchAAfoa..',
      '..aqqqldddiqsAnnAfwyhfwyhfwyygwfwAnmnoddchAfoa..',
      '..aqqqqiddipABnnnuuyyuuyyuuyuwwyynnBxcddcyAfoa..',
      '..aqqqqqiimCxBBBnnuyyyyyyyyyuuyhxnBBAxccuyxfoa..',
      '..aqqqqqlnwABBBBBnAuuuuuuuuuuyhhnBBBBxhCuxxfoa..',
      '..aqqqqklhxBBBBBBBnhyhhhhhhhyhhnBBBBBBBBBBxfoa..',
      '..aqqqksyxBBBBBBBBBBhhhhhhhhhhxnBBBBBBBBBBAfoa..',
      '..aqqksyABBBBBBBBBBBnnnnnnnnnnBBBBBBBBBBBBAfoa..',
      '..aqqsuhAAAAxxxxxxxBBBBBBBBBBxxxxxxxxxxxAAAgoa..',
      '..aqsggfffffffffffzhhhhhhhhhhhffffffffffffgfoa..',
      '..alcooccccclssssspsssssssssssppssssecccccoooa..',
      '..afsssspsppprrrrprrrrrrrrrrrrrrrrprpprpprrpfa..',
      '..aAAAAAhAhhhmtttrttttttttttttttrrnhhhhAAAAAha..',
      '...aaaauuhyynvmmmmmmmmmmmmmmmmmmmnhhhyhyuaaaa...',
    ],
  },
};

const BOSS_PETS: ReadonlySet<CompanionKind> = new Set<CompanionKind>(['plug', 'bulge']);

/** 仲間の絵のテクスチャのキー（敵の種類と同じキー、ボス由来は petbig_種類） */
export function petTextureKey(kind: CompanionKind): string {
  return BOSS_PETS.has(kind) ? `petbig_${kind}` : kind;
}

/** 仲間の絵の大きさ（ドット・正方形） */
export function petArtSize(kind: CompanionKind): number {
  return BOSS_PETS.has(kind) ? 48 : (ENEMIES[kind].art ?? 16);
}

/** 仲間の絵の行（1コマ目）。メニューの画像とテストに使う */
function petRows(kind: CompanionKind): { palette: Record<string, string>; rows: string[] } {
  if (BOSS_PETS.has(kind)) return BIG[kind];
  const def = SPRITES[kind] as SpriteDef;
  return { palette: def.palette, rows: expandRows(def) };
}

function draw(def: { palette: Record<string, string>; rows: string[] }, scale = 1): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = def.rows[0].length * scale;
  c.height = def.rows.length * scale;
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

/** Phaser のテクスチャを登録する（ボス由来の仲間の絵と、その2コマ目）。普通の仲間は敵のテクスチャをそのまま使う */
export function registerCompanionArt(scene: { textures: { exists(k: string): boolean; addCanvas(k: string, c: HTMLCanvasElement): unknown } }): void {
  for (const [key, def] of Object.entries(BIG)) {
    const tex = `petbig_${key}`;
    if (!scene.textures.exists(tex)) scene.textures.addCanvas(tex, draw(def));
  }
}

const urlCache: Partial<Record<CompanionKind, string>> = {};
/** メニュー・仲間ボタン用の画像（data URL）。1コマ目を等倍で描き、表示は CSS で縮める */
export function companionIconURL(kind: CompanionKind): string {
  urlCache[kind] ??= draw(petRows(kind)).toDataURL();
  return urlCache[kind]!;
}

/** テスト用：仲間ごとの絵の行（1コマ目） */
export const COMPANION_ART_ROWS: Record<CompanionKind, string[]> = Object.fromEntries(
  (['hoteri', 'pneumo', 'hflu', 'morax', 'bulge', 'aeru', 'staph', 'niger', 'plug'] as CompanionKind[]).map((k) => [k, petRows(k).rows]),
) as Record<CompanionKind, string[]>;
