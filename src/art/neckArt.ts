// 第4部 頭頸部（v0.8.0：設計レビュー111）の敵の絵。小さな唾石（32×32・2コマ）。姿は演出
// 描き方：docs/mockups/112_draw_pebble.py
import type Phaser from 'phaser';
import { drawRows } from './art';

const ART: Record<string, { palette: Record<string, string>; rows: string[] }> = {
  pebble: {
    palette: { a: '#1e1a10', b: '#baa97c', c: '#fefdf3', d: '#f8efb3', e: '#8c7d58', f: '#ddd2b8', g: '#cabd9b', h: '#393125', i: '#a1926a', j: '#776a53', k: '#0e0b07', l: '#584c37', m: '#645843', n: '#443b2b', o: '#514531', p: '#26211a', q: '#000000' },
    rows: [
      '................................',
      '................................',
      '................................',
      '................................',
      '................................',
      '................................',
      '................................',
      '............aaaaaaaa............',
      '..........aabbcccdbeaaa.........',
      '........aacccccfdgdgfdha........',
      '.......afccccgedfiegbibia.......',
      '......accccccgbdgbiggegeja......',
      '.....acccckcfflgfmgegnejeja.....',
      '....aicccccgidjigoeijbjeejja....',
      '....accgbbieligjiejmmmjilmla....',
      '...aedfbiccddbeeiecdddbmlllja...',
      '...agffffdbbiemeigdibiellomba...',
      '...afdgigeeeeeheiieeeeoplolga...',
      '...abejlblnlmkhmjeonohpponnfa...',
      '...aiebiiijnkhnjmjjhppppohjfa...',
      '...aljeeeloemlmjmmommolhohgga...',
      '....aeemlomnmmmpknlnnonnolfma...',
      '....aljomljonkqppqkpophoqiga....',
      '.....ahoohohppopkpkkpohpifa.....',
      '......anhmnnhhkpnlppknnifa......',
      '.......aegelkpnhhhhhpjgfa.......',
      '........angfgejmlmebffia........',
      '.........aaaefgffffgjaa.........',
      '............aaaaaaaaa...........',
      '................................',
      '................................',
      '................................',
    ],
  },
  pebble_f1: {
    palette: { a: '#1e1a10', b: '#807456', c: '#71644e', d: '#f5eac4', e: '#fffde0', f: '#d9ceb4', g: '#8e7f5a', h: '#cbbe9c', i: '#9f906b', j: '#594c36', k: '#b6a474', l: '#4e4432', m: '#443a2b', n: '#625742', o: '#373025', p: '#1f1b14', q: '#000000' },
    rows: [
      '................................',
      '................................',
      '................................',
      '................................',
      '................................',
      '................................',
      '..............aaaa..............',
      '...........aaabbbcaaa...........',
      '.........aadeeedefdegaa.........',
      '.......aaeeeeeeffhffhdiaa.......',
      '......aheeeedicdfijhiikila......',
      '.....aeeeeheeffdhhkhhbkchca.....',
      '....aheeefmdfhmhhjhbhnniccla....',
      '....aeeeedegifkkhciijigbbcca....',
      '...afedbhiibciicgnbbcncijnnla...',
      '...aeffkheeddhggigedddkcnjmia...',
      '...aeffffhkkkbngikhkkgbllllia...',
      '..anhfikhcggbbobiigggbjpnjmfna..',
      '..aoignckjljnqonbblmloppmlqfna..',
      '...akgkigibmpombnccopppolmlfa...',
      '...aicgggmjgcjccnnlcnljologda...',
      '...ambglnnnmncnppmjlmlmljohia...',
      '....abnjclcjmqqppqqpjpolqcfa....',
      '....aolcomlopplopppqplmpcfba....',
      '.....ajkmommoopoljppplonfha.....',
      '......apihbopommommoqnhfba......',
      '.......abgdfgnlopocbhffaa.......',
      '......aagaaifdffffffkaa.........',
      '.....aiaa..aaalnjnaaa...........',
      '......a.......aaaa..............',
      '................................',
      '................................',
    ],
  },
};

export function registerNeckArt(scene: Phaser.Scene): void {
  for (const [key, def] of Object.entries(ART)) {
    if (scene.textures.exists(key)) continue;
    const c = document.createElement('canvas');
    c.width = def.rows[0].length;
    c.height = def.rows.length;
    drawRows(c.getContext('2d')!, def.rows, def.palette);
    scene.textures.addCanvas(key, c);
  }
}
