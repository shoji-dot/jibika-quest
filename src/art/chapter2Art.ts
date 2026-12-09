// 第2章 鼓室（v0.4.0：設計レビュー63）の絵：中耳の菌（元の絵を赤みがかった色に）・滲出のしずく（32×32）・扉・看板・骨の壁（16×16）。
// すべて演出で、菌や構造の実際の形・色を表すものではない。
import type Phaser from 'phaser';
import { drawRows } from './art';

const ART: Record<string, { palette: Record<string, string>; rows: string[] }> = {
  // 滲出のしずく（中耳の分泌物） → ウーズ。48×48・斜め・低く横に広い（v0.4.2.3：設計レビュー72・73。塗ってから縮める描き方：docs/mockups/72_paint.py）
  effusion: {
    palette: { a: '#1a0408', b: '#cf6b37', c: '#fff6b2', d: '#fdd672', e: '#e58617', f: '#9a4e33', g: '#fffef4', h: '#be4e15', i: '#faab2d', j: '#d66b05', k: '#8c3112', l: '#a13b10', m: '#5f1520', n: '#8a2113', o: '#3e0726', p: '#22041a', q: '#721b1b', r: '#4c1522', s: '#080009', t: '#2b051f', u: '#000000', v: '#27041e', w: '#25001a', x: '#480c20', y: '#22021c', z: '#e9a136', A: '#160117', B: '#290c17', C: '#000009' },
    rows: [
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '.................aaaaaa.........................',
      '...............aabcddefaa.......................',
      '.............aaggggcdeeehaa.....................',
      '............afggggcciejjklma....................',
      '...........afggggccdeejhlnloa...................',
      '...........aggcgccddejjlklompa..................',
      '..........adgccccdiijjqmkmrooa..................',
      '..........addccdffiijstmumrvrtaa................',
      '.........afdiiiswxuijumluotythjmaa..............',
      '.........abeeeiuxnujzbusAArmnejejkaa............',
      '........adciizeesBqmcdkwBBxnhejehhhkaaaaaa......',
      '.......aggggdieejqmhiikqwxmuejjjhhhlqgdeemaa....',
      '......agggggcdieejjhkqAmsmnuhjjhhhhmjgdjijhxa...',
      '.....aggggcccdiejjhhqBBnksBqrjjhhhndicdeehlnqa..',
      '....agccgccddiiejjhhknnklkmqljhhhlddzzdeehqlooa.',
      '...adcgcdcddiieejjhlknnkklhhhhhhhneiehzejkloora.',
      '...accccdiiieejjjhhlknnkkllhhhlhklhhhkkellmxxrra',
      '..afddddiizezdzjhhllknnkklllllllklhhmqjjkqmoyofa',
      '..abeeeeiieecddzhllknnnnkklllllklhjjeeelmottyvfa',
      '..aeiiiejjjddzzijkknqqqnnkkknnnnlllkqrtAyyyyAoba',
      '..ajlkklllnbizzehtmmmqqmmmmBbccbAAAAAAyyyppyAmba',
      '..aqlhllkqxqieeirwmmmmmmmxobcdddeAyyyypvvvvpsffa',
      '..amnqqmxxmomhhrsorrxrrxxoycddzziByvvvvvvvyAobra',
      '...axmxxrmtooAsApxoooxooooAdzzzeeByvvvvpyyAAbfa.',
      '...axooocdoooooooooooootttAbieeeeCyvvypAAsrbba..',
      '....aooriipottottttttottttyAjiiepCyvyAprmfbfa...',
      '....aptyAsCyvttttvttvtvvvvyACBBCCAvyAobbbfaa....',
      '.....asfrAsypvvvvpvvvvpvvvvyyAsApyAsmbfaaa......',
      '......aafmrsAyyppppppvppvvvvvvvyysofbfa.........',
      '........afbfrAAyAAAAAAAAAAAAAAAAofbbaa..........',
      '.....aaaaarffqmmmqqqqqqqqqqqqqmqqqqBBBaaaaa.....',
      '....amnqqmmxxxooxxoooooooooooooxoooommmqmmra....',
      '...apyyxxAyAyyxxyvvvvvvvvyxryvyyyyxxAyAyyyyAa...',
      '....aaaaxsAAAAxxAyyyyyyypAxxAyyyyAxxsAAsaaaa....',
      '........aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa........',
    ],
  },
  // effusion の2コマ目（v0.4.2.3：上の部分を1ドット下げる。鬼火は炎をゆらす）
  effusion_f1: {
    palette: { a: '#1a0408', b: '#cf6b37', c: '#fff6b2', d: '#fdd672', e: '#e58617', f: '#9a4e33', g: '#fffef4', h: '#be4e15', i: '#faab2d', j: '#d66b05', k: '#8c3112', l: '#a13b10', m: '#5f1520', n: '#8a2113', o: '#3e0726', p: '#22041a', q: '#721b1b', r: '#4c1522', s: '#080009', t: '#2b051f', u: '#000000', v: '#27041e', w: '#25001a', x: '#480c20', y: '#22021c', z: '#e9a136', A: '#160117', B: '#290c17', C: '#000009' },
    rows: [
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '.................aaaaaa.........................',
      '...............aabcddefaa.......................',
      '.............aaggggcdeeehaa.....................',
      '............afggggcciejjklma....................',
      '...........afggggccdeejhlnloa...................',
      '...........aggcgccddejjlklompa..................',
      '..........adgccccdiijjqmkmrooa..................',
      '..........addccdffiijstmumrvrtaa................',
      '.........afdiiiswxuijumluotythjmaa..............',
      '.........abeeeiuxnujzbusAArmnejejkaa............',
      '........adciizeesBqmcdkwBBxnhejehhhkaaaaaa......',
      '.......aggggdieejqmhiikqwxmuejjjhhhlqgdeemaa....',
      '......agggggcdieejjhkqAmsmnuhjjhhhhmjgdjijhxa...',
      '.....aggggcccdiejjhhqBBnksBqrjjhhhndicdeehlnqa..',
      '....agccgccddiiejjhhknnklkmqljhhhlddzzdeehqlooa.',
      '...adcgcdcddiieejjhlknnkklhhhhhhhneiehzejkloora.',
      '...accccdiiieejjjhhlknnkkllhhhlhklhhhkkellmxxrra',
      '..afddddiizezdzjhhllknnkklllllllklhhmqjjkqmoyofa',
      '..abeeeeiieecddzhllknnnnkklllllklhjjeeelmottyvfa',
      '..aeiiiejjjddzzijkknqqqnnkkknnnnlllkqrtAyyyyAoba',
      '..aqlhllkqxqieeirwmmmmmmmxobcdddeAyyyypvvvvpsffa',
      '..amnqqmxxmomhhrsorrxrrxxoycddzziByvvvvvvvyAobra',
      '...axmxxrmtooAsApxoooxooooAdzzzeeByvvvvpyyAAbfa.',
      '...axooocdoooooooooooootttAbieeeeCyvvypAAsrbba..',
      '....aooriipottottttttottttyAjiiepCyvyAprmfbfa...',
      '....aptyAsCyvttttvttvtvvvvyACBBCCAvyAobbbfaa....',
      '.....asfrAsypvvvvpvvvvpvvvvyyAsApyAsmbfaaa......',
      '......aafmrsAyyppppppvppvvvvvvvyysofbfa.........',
      '........afbfrAAyAAAAAAAAAAAAAAAAofbbaa..........',
      '.....aaaaarffqmmmqqqqqqqqqqqqqmqqqqBBBaaaaa.....',
      '....amnqqmmxxxooxxoooooooooooooxoooommmqmmra....',
      '...apyyxxAyAyyxxyvvvvvvvvyxryvyyyyxxAyAyyyyAa...',
      '....aaaaxsAAAAxxAyyyyyyypAxxAyyyyAxxsAAsaaaa....',
      '........aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa........',
    ],
  },
  // 皮弁の扉（鼓室側）：めくれた皮膚の弧。触れると外耳道へ戻る
  tymp_door: {
    palette: { k: '#5a2a2a', s: '#f0b8a8', d: '#d08878', l: '#ffd8cc', g: '#a8c8e8' },
    rows: [
      '................',
      '.....kkkkkk.....',
      '...kkssssssk....',
      '..kslllllllsk...',
      '..kslggggggsk...',
      '.kslgggggggslk..',
      '.ksggggggggggsk.',
      '.ksggggggggggsk.',
      '.ksggggggggggsk.',
      '.kdggggggggggdk.',
      '.kdggggggggggdk.',
      '.kdddggggggdddk.',
      '..kkdddddddddk..',
      '....kkkkkkkkk...',
      '................',
      '................',
    ],
  },
  // 閉じた紺の扉（脳神経外科の領域の予告）。金の札
  nsg_door: {
    palette: { k: '#0a0a20', n: '#1e2a5a', m: '#2e3e7a', g: '#ffd24a', l: '#4a5aa0' },
    rows: [
      '................',
      '...kkkkkkkkkk...',
      '..knnnnnnnnnnk..',
      '..knmmmmmmmmnk..',
      '..knmggggggmnk..',
      '..knmgkkkkgmnk..',
      '..knmggggggmnk..',
      '..knmmmmmmmmnk..',
      '..knmmmmmmmmnk..',
      '..knmmmmmmlgnk..',
      '..knmmmmmmlgnk..',
      '..knmmmmmmmmnk..',
      '..knmmmmmmmmnk..',
      '..knnnnnnnnnnk..',
      '..kkkkkkkkkkkk..',
      '................',
    ],
  },
  // 上鼓室をふさぐ骨の壁（象牙色のかたまり）
  bone_wall: {
    palette: { k: '#6a5a40', i: '#f0e6c8', l: '#fffaf0', d: '#c8b890' },
    rows: [
      '................',
      '..kkkkkkkkkkkk..',
      '.kiiiilliiiiidk.',
      '.kiilliiiiidiik.',
      '.kiiiiiiddiiiik.',
      '.kdiiiliiiiiidk.',
      '.kiiiiiiiliiiik.',
      '.kiiddiiiiiiiik.',
      '.kiiiiiiiiddiik.',
      '.kiliiiiiiiiidk.',
      '.kiiiiddiiliiik.',
      '.kdiiiiiiiiiidk.',
      '.kddiiiiiiiiddk.',
      '..kkkkkkkkkkkk..',
      '................',
      '................',
    ],
  },
  // 小さな看板（近づくと説明が出る）
  tymp_sign: {
    palette: { k: '#3a2410', w: '#c89058', l: '#e8b878', p: '#8a5a30', t: '#3a2410' },
    rows: [
      '................',
      '................',
      '..kkkkkkkkkkkk..',
      '..kllllllllllk..',
      '..kltttlttttlk..',
      '..kllllllllllk..',
      '..klttttlttllk..',
      '..kwwwwwwwwwwk..',
      '..kkkkkkkkkkkk..',
      '.......kp.......',
      '.......kp.......',
      '.......kp.......',
      '.......kp.......',
      '......kkpk......',
      '................',
      '................',
    ],
  },
};

/** 中耳の菌の絵：元の絵を、少し赤みがかった濃い色にする（中耳の炎症の中にいる、という演出） */
function makeInflamed(scene: Phaser.Scene, src: string, out: string): void {
  if (scene.textures.exists(out) || !scene.textures.exists(src)) return;
  const img = scene.textures.get(src).getSourceImage() as HTMLCanvasElement | HTMLImageElement;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 0, c.width, c.height);
  const p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] === 0) continue;
    p[i] = Math.min(255, Math.round(p[i] * 0.75 + 70));
    p[i + 1] = Math.round(p[i + 1] * 0.7);
    p[i + 2] = Math.round(p[i + 2] * 0.75);
  }
  ctx.putImageData(d, 0, 0);
  scene.textures.addCanvas(out, c);
}

/** Phaser のテクスチャを登録する（すでにあれば何もしない）。元の敵の絵のあとに呼ぶ */
export function registerChapter2Art(scene: Phaser.Scene): void {
  for (const [key, def] of Object.entries(ART)) {
    if (scene.textures.exists(key)) continue;
    const c = document.createElement('canvas');
    c.width = def.rows[0].length; // 大きさは行のデータから（滲出のしずくは32×32：v0.4.2）
    c.height = def.rows.length;
    drawRows(c.getContext('2d')!, def.rows, def.palette);
    scene.textures.addCanvas(key, c);
  }
  makeInflamed(scene, 'pneumo', 'me_pneumo');
  makeInflamed(scene, 'hflu', 'me_hflu');
  makeInflamed(scene, 'morax', 'me_morax');
  // 2コマ目も同じ色替えにする（v0.4.1：設計レビュー65 II4。大きな絵の2コマ目は v0.4.2.1）
  makeInflamed(scene, 'pneumo_f1', 'me_pneumo_f1');
  makeInflamed(scene, 'hflu_f1', 'me_hflu_f1');
  makeInflamed(scene, 'morax_f1', 'me_morax_f1');
}
