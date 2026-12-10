// 奥の上鼓室（v0.4.4：設計レビュー82）の絵：中盤ボス「真珠竜」（64×64・正面。2コマ目は口を開く）・殻の板（16×12）・骨の柱・ご褒美の箱。
// 真珠竜の姿・殻の板・柱・箱はすべて演出で、真珠腫や構造の実際の形・色を表すものではない。
// 描き方：docs/mockups/82_draw_dragon.py（大きく塗ってから縮める。設計レビュー72）
import type Phaser from 'phaser';
import { drawRows } from './art';

const ART: Record<string, { palette: Record<string, string>; rows: string[] }> = {
  pearlking: {
    palette: { a: '#160e20', b: '#767487', c: '#5a4d6e', d: '#2e283e', e: '#3b3c55', f: '#c5bac5', g: '#bdaabd', h: '#4e4266', i: '#a78aa7', j: '#716083', k: '#8a718f', l: '#fffefe', m: '#e2dae5', n: '#73507f', o: '#2f2146', p: '#f3ecf2', q: '#392955', r: '#58417b', s: '#cfcad9', t: '#483564', u: '#8c839e', v: '#ab74a7', w: '#9e9fb6', x: '#221d36', y: '#100c1b', z: '#32102c', A: '#634e77', B: '#1b102b', C: '#090211', D: '#3a2f50', E: '#000413', F: '#000000', G: '#000009' },
    rows: [
      '...............abcdedcaa................aafghdigca..............',
      '.aa.............ahjehkkea..............ablmbcgiaa.............aa',
      'anoaaa...........aabcebkka............appgekgca...........aaaanq',
      'arrjnoaaa..........ahecbkba..........alsidiiaa..........aatuvwka',
      'aoqrrjrjna..........ajbcceha........aufkhcga...........ajgvgjbra',
      '.arxrrrqrya.........adjcceca........amijziia..........auAjkkBwxa',
      '.aroqrrorxBa.........akjccehaaaaaaa.afkcdgca.........agrrAkChja.',
      '.aqqqtqotqqBa........abjcceeaslllswafgbecga.........agvttnyybta.',
      '..arxqqqtrxqBa.......acbhddzblpmsusmfbdzbfa........awwkrdqCywoa.',
      '..arorrqorxoqBa.......abkigicmuwukcfkibbiba.......awvurrDBydja..',
      '..ajqtrtorxqqoBa......aijdcjbwlbjcbuAjDefa.......awukjrtxByora..',
      '..anthrrttqooqoBaaa...ajcyEEEEdscxEEEEyyya...aa.agvvjnrqxxBttxa.',
      '.ajurqnrtqrootqqtdbaa.apgvzzzzdgfuzzznzxda.aaijarvuvnnrBooBnxda.',
      '.auujqrrqorBqqBBnazibaalgnvkzzzAwvzzzkzyjoaifzaBrhkkrntBotorCda.',
      '.akjntqrqorxqooBraazjkbsmzzzzzhbuAzzzzzBAffbzaarrtkrrroooxroFqea',
      'akkrtrooootqBoxBrBaazdzjwwzzDedcjbhBzzBEnhzzaaejttrtnrxxxBjyCDha',
      'axoxxqqBoqqrxxoBtqa.aaadewAxyxDtotxxGFEBghaa.aurhjjrrqyByqrGCuwa',
      '.aooqxrBtqqrBqoBoqBa..akkmllllsllmllllfhga...aurorntnxBxyrxFhwa.',
      '..axxorxqoqtxqBBotBa..axDcummpeppjfpphBnva..auurdrrrryBxynyywja.',
      '..aBxxtqxtttqqooxnxxa..atewuwffgffgwoxeca...akrtqjtrtCxxttFbwa..',
      '...aoBorBrqtrBxxoryqa...aAFfmFfmFffgmFca...ajvnhqrtrqCoCrBBwa...',
      '....aotrxtqtrBqoxrCea....abzcFdcFdczcCa....aukrttrqrByxBnCbba...',
      '....akrttqqtrxooxtoyoa....ajFFFCFFFFCGa...ahvurDtrqrBBxtqGca....',
      '...ahwknrorottxxqqqBha....abCCyyyBByxa....akujtxrtttyBxrxCxoa...',
      '...awkjrroroxrBoxotyxxa...afcddByyCBBa...aowkjtxrrnqBqonBBxxa...',
      '..atvjjjrtqqxrBxqxnCxta...albbbcDhdxAa...arvnjqxtqrooottyxBBxa..',
      '..awujjrtrxooroxtoryBqxa..apmmutAAucvta..avjnnqotqryBBroBoxoya..',
      '.arktxxBBtoooqtooxrxBxoa.awlpcoDtDDeckaaajkujrqtqttCBxnCyBByeea.',
      '.adeedBxyqtBoorBooroBxeFallmAxdDDteDAjAcaujkjrotoroyBtqGyBybwba.',
      '..aacqDyxBrxxBrBxtoqBBGfllgnvvvvvvvvvvhwtvjjntooyryCyrBCCBuwaa..',
      '....ahDhByqoBBqoBxxtGEslllmikkkbjbAAAhcujABottBBBrCCxnGGewua....',
      '.....axhDdxrCBBtBxBnFbllllluuuuubbbcccxjcthxroyBttGCtqFbwba.....',
      '......aahxerCByrCBytBllllplllllpmmfwwwuuhkeDroBBrxGCrBhwaa......',
      '........aebboxCtBBBosllplmmmmswfggugwuujjcherByyrCyerbba........',
      '.........aaheuurxCyhllslppsmmmplpmguuAcdubDDhyCyrduwbaa.........',
      '...........aaybwceEsllfpmpmfllllmpmfjujDtexthGhuuecaa...........',
      '.............aaaecwlpppmmssllllpmmsggAchjeDcAhwuaaa.............',
      '................aacssmspfsplllppmsfffihAADeekcaa................',
      '.................aulmmsfssllppppmffgwwbxhDoenna.................',
      '.................absgmsfspllpppmsffgwuihotteAga.................',
      '.................allpmusglpfffffggggwuucDcDxhna.................',
      '.................assssugppppiiuubbbjjAbkoDDDefa.................',
      '.................aswwwgfsppmmmmsffgwwuuuyeDxDga.................',
      '.................auuuwwwppmmsssfggwiuuuuxooDcga.................',
      '................amufuugjmmmmmssfggwwuukudDDDAgja................',
      '................albuuukummmgggggggwwwukudodBkvhda....aaa........',
      '................amijuuwjfffskuukbbjcchbudxDovjDha...amlja.......',
      '...............acpmAbukhsmssssssgwwuukkuFDxdghDka...afuja.......',
      '...............aisfthAhhwssfffffwwukkkkuGDBniyDja...auuja.......',
      '...............akpguDjjjAwffffffwukbbbucyDogkBcfa...aewjAa......',
      '...............apfsgABcDcfggggggwwwwwuuBBxkveyhka....awbja......',
      '...............aligfjDehAjgwbjbAchhhhcjCxDvkxdhga....aukva......',
      '...............aspsuweeDtxuwuwiukkkkuiBGdvvedjcAea...albea......',
      '...............awwibutxDxxxuuukbbkkkuDGBvvcDthdvha..alujva......',
      '..............ahpgfgbADxknxBuukkkkuudEdvvjeckbhnka.aluAva.......',
      '..............aulfgiuhcdtnvcEhuuuujByhvvAcbjbcojnaaluAva........',
      '..............aumfwbbjctcxkgvcBxdBBDngjbcbwubDhAgdluAva.........',
      '..............alkAthjchckkaanggvnkvvaaEjwpbhtxxjnAunva..........',
      '..............aztnxtbceheva.aaaaaaaa.aulpuBhDBnvvDAva...........',
      '...............aaDjAexoBAga..........awfoyoxoigtadaa............',
      '...............aaaojrvkvvva..........apvvvvAvvaaaa..............',
      '..............agfkaigjnigba..........ajgbnkgkabfia..............',
      '..............adhaadhaadha............aczaaczaacza..............',
      '...............ada.ada.ada.............aa..aa..aa...............',
    ],
  },
  pearlking_f1: {
    palette: { a: '#160e20', b: '#766b7a', c: '#3b3b52', d: '#4e4661', e: '#c4b9c5', f: '#bda7ba', g: '#34294b', h: '#a688a3', i: '#fffefe', j: '#e2d9e2', k: '#6f5f82', l: '#2e2146', m: '#f3edf1', n: '#8b7a95', o: '#3a2f53', p: '#58417a', q: '#734f7d', r: '#483563', s: '#a973a4', t: '#9b9eb3', u: '#777890', v: '#211c34', w: '#110c1c', x: '#5a4c6e', y: '#330d25', z: '#634e77', A: '#1b1029', B: '#0a020f', C: '#cec9d9', D: '#4d3c6b', E: '#000413', F: '#000000', G: '#000009' },
    rows: [
      '...............abbcdcbaa................aaefdghfba..............',
      '.aa.............adbcdbhda..............abijbbfhaa.............aa',
      'aklaaa...........aabdcbbba............ammfdnfda...........aaaako',
      'appkqgaaa..........adcdbbba..........aijhchhaa..........aarsstua',
      'aggppkpkqa..........abbbbcda........anenddfa...........akfsfkupa',
      '.apvpppopwa.........acbbdcxa........ajhbyhha..........aszkunAtva',
      '.aplgpplpvAa.........abbxdcdaaaaaaa.aehdyfda.........afppzuBdua.',
      '.aoogrogrggAa........abbbdccaCiiiCfaefbcdfa.........afsrrzwwura.',
      '..apvoogrDvoAa.......adbdygybimjChCjebgybea........attuploBwtla.',
      '..aplDpolpvlgAa.......abbhfhbjtthnxenhbbhba.......atssppoAwlua..',
      '..augDprlpvoolAa......ahbldbbtiukxuhzbodea.......afsnkprvAwlpa..',
      '..akrDpDrrollogAaaa...abdwEEEElCxvEEEEwwEa...aa.afsskkDovvADrva.',
      '.aknpokDDopllrogDcbaa.amfsyyyygfCnyyyqyvga.aahbapsssqkpAllAqvva.',
      '.asnkgppolpAogvAkayhbaaifysbyyyztsyyynyyklaheyaApDunpzrvlrlpBla.',
      '.aukkDrpolDvgllApaaybhbCjyyyyydunzyyyyyAzfebyaapDruppplllvplFoda',
      'anupDpllllrovlvADAaaycybttyyocgxkudyyyvEqdyyaaokrrpDqpvvvAkwBgda',
      'avlvvooAlggpvvgvroa.aaagctzvwvorgrvvGFEAfdaa.anpDkkppowAwoDGButa',
      '.allgvpArogpAolAloAa..annjiiiiCiijiiiiexfa...anDlpkrqlAvwpvFdta.',
      '..avvlDvgloDvoAAlrAa..avoztjmmdmmuejjDAqsa..annplppppwAvwkwwtka.',
      '..aAvvrovrrrogllvqvva..ardyjeBjeBjfejBoxa...auzDokrpDBvvrrFuta..',
      '...alAlpADorpAvllpwoa...aqybbBbbBbbqbFca...akszDoprpoBlBpAAta...',
      '....alrpvroDpAollpBca....azycBycBygFgBa....annprrpopvwvAkBuua...',
      '....aupDroorDvllvDlwga....aBBByBByBFBBa...aDsnDgrpopAAvrrGxa....',
      '...aDtuqplpgrrvvoooADa....agByBBByBBBa....aunkDvprDrwAvpvBvla...',
      '...atukpplDlvpAlllrwvla...abobFFcbFBwa...agtnkDvpDqoAolqAAvva...',
      '..aDskkkproolpAvovqBvra...aCfeFFjCFBya...apskkovropgllDDwvAAla..',
      '..atnkkprpvllplvrlpwAova..amebwwdcAvdva..asuqqolropwvAplAlvlwa..',
      '.apnrvvAADllloDllvpvAvla.atimEwvvEwlgkaaakunkporoDrBAvkBwvAwcca.',
      '.avcclAvwoDAllpAlgDlAvcFaiijzloooDroqkzxanknkplrgplwADrGwAwutua.',
      '..aaxoowvApvvvpAvrlovAGCiifqssssssssssdtrskkkDllwpwBwpABBAttaa..',
      '....adodAwrlAvolAvvrGECiiijhnnnubuzzkddnkzAlrrAAApBBvzGGdtta....',
      '.....avDolvpBAADAvAqFuiiiiinnnnhuubxxxvkxrDvpgwArrGBrgFutka.....',
      '......aadvcpBAwpBAwrviiiimiiiiimjjettthnducoplAApvGBpvdtaa......',
      '........acuugvBrAAAlCiimijjjjCfeefhftnnkkxdcpAwwpBwdpuua........',
      '.........aadduupvBwDiiCimmCjjjmimjfntkxlnuooDwBwpgttuaa.........',
      '...........aawutkcECiiemjmjeiiiijmjeknkorcvrrGdutcxaa...........',
      '.............aaacxtimmmjjCCiiiimjjCffzxdkcoxzdtuaaa.............',
      '................aaxCCjCmeCmiiimmjCeeetxzzgrcnxaa................',
      '.................ahimjCeCjiimmmmjeeettbvdogoqqa.................',
      '.................auCfjCeCmiimmmjCeefthhdgrrczfa.................',
      '.................aiimjhCeimeeeeeffffthnxoxovdqa.................',
      '.................aCCCChfmmmmhhhnuubbbzunlooocea.................',
      '.................aCffffeCmmjjjjCeefttnnhwcovofa.................',
      '.................ahnhtttmmjjCCCeefttnnnhvlgoxfa.................',
      '................ajnehnfkjjjjjCCeeftthnunvggozfba................',
      '................aiunnnunjjjffeeefffttnunlglAnsdga....aaa........',
      '................ajtknntkeeeCnnnnubkxddbnlvolsbgda...ajika.......',
      '...............axmjzunuDCjCCCCCCetthnnnhFgvgfdona...aenka.......',
      '...............atCerDzDdtCCeeeeettnnuunnGgAqfwoka...annka.......',
      '...............aumfhokkkkfeeeeeetnnuuunxwggfnAxea...actkza......',
      '...............ameCezAxgxefffffftttttnhAAvnfcwdua....afuka......',
      '...............aitfekorxzkftbbbzxddddxkBvosbvldfa....anusa......',
      '...............aCmCntccorvhththnnnnnntAGlsscgkxzca...aiuca......',
      '...............atttunrvovvvnnnuuuuunhcGAssdcrdlsda..aitksa......',
      '..............admfefuzovbqlvnnuuuunhgEvssbcxuudqna.aitzsa.......',
      '..............aniefthDxlrqsxEdnnnnkAwdsszxbkuxgkqaaitzsa........',
      '..............anjetuukxrxvbfsxAvlAAcqfbbdbtnuodzfcitzsa.........',
      '..............aiuzrdkxdxnbaaqffsqbssaaEbtmuDrvvkqznqsa..........',
      '..............aArqvruxrDcsa.aaaaaaaa.ahimnAdgAqssczsa...........',
      '...............aagkzcvgAqfa..........atelwlvlhfdalaa............',
      '...............aaagkpsssssa..........amsssszssaaaa..............',
      '..............afenahfbqhfba..........abfbqbfnabeha..............',
      '..............agdaagdaayda............axyaaxyaabya..............',
      '...............aya.aya.aya.............aa..aa..aa...............',
    ],
  },
  pearl_plate: {
    palette: { a: '#1a1224', b: '#fefcff', c: '#55495f', d: '#b2a5bb', e: '#e3d7eb', f: '#80728c', g: '#d6b7d5', h: '#91859f', i: '#61556d', j: '#70637d', k: '#342e3d' },
    rows: [
      '....aaaaaaaaa...',
      '...abbbbbbbbca..',
      '..adbeeeebeffa..',
      '..abeeedgdhijja.',
      '.adgdhhdddffhia.',
      '.abbddhhhffjijca',
      'adbegdhffhijcdea',
      'aifjjhifjfikiea.',
      '.aicjckkcckkdha.',
      '..ahjiiccijfga..',
      '...adgggggggja..',
      '....aaaaaaaaa...',
    ],
  },
};

/** 骨の柱（16×28）：上が欠けた白っぽい骨の柱。段階（0〜2）で、ひびが増える */
function drawPillar(stage: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 28;
  const g = c.getContext('2d')!;
  // 外の線
  g.fillStyle = '#2a2018';
  g.fillRect(2, 2, 12, 26);
  g.fillRect(1, 24, 14, 4);
  // 柱の本体（左が明るく、右が暗い）
  const cols = ['#f2ead8', '#ddd2b8', '#c4b694', '#a0906c'];
  for (let x = 3; x <= 12; x++) {
    g.fillStyle = cols[Math.min(3, Math.floor(((x - 3) / 10) * 4))];
    g.fillRect(x, 3, 1, 21);
  }
  g.fillStyle = '#c4b694';
  g.fillRect(2, 24, 12, 3);
  // 上の欠け
  g.clearRect(9, 2, 5, 2);
  g.fillStyle = '#2a2018';
  g.fillRect(9, 4, 4, 1);
  // 骨の細かい穴
  g.fillStyle = '#8a7a5a';
  for (const [x, y] of [[5, 8], [9, 12], [6, 17], [10, 20], [7, 5]]) g.fillRect(x, y, 1, 1);
  // ひび（段階ごと）
  g.fillStyle = '#3a2c1c';
  const cracks: [number, number][][] = [
    [[6, 6], [7, 7], [7, 8], [8, 9], [8, 10]],
    [[10, 13], [9, 14], [9, 15], [8, 16], [8, 17], [7, 18]],
    [[4, 19], [5, 20], [6, 21], [11, 7], [11, 8], [12, 9]],
  ];
  for (const seg of cracks.slice(0, stage * 2 > 3 ? 3 : stage * 2)) for (const [x, y] of seg) g.fillRect(x, y, 1, 1);
  return c;
}

/** ご褒美の箱（16×14）：骨でできた小さな箱。開いた姿も */
function drawChest(open: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 14;
  const g = c.getContext('2d')!;
  g.fillStyle = '#2a1c10';
  g.fillRect(1, 4, 14, 10);
  g.fillStyle = '#c8a878';
  g.fillRect(2, 6, 12, 7);
  g.fillStyle = '#e8d0a0';
  g.fillRect(2, 6, 12, 2);
  g.fillStyle = '#7a5a30';
  g.fillRect(7, 8, 2, 3);
  if (open) {
    g.fillStyle = '#100804';
    g.fillRect(2, 4, 12, 2);
    g.fillStyle = '#ffffff';
    g.fillRect(6, 3, 1, 1);
    g.fillRect(9, 2, 1, 1);
  } else {
    g.fillStyle = '#2a1c10';
    g.fillRect(1, 1, 14, 5);
    g.fillStyle = '#dcbc88';
    g.fillRect(2, 2, 12, 3);
    g.fillStyle = '#f0f0ff';
    g.fillRect(7, 3, 2, 2); // 真珠の飾り
  }
  return c;
}

/** 白いはがれ（角化物の演出。8×6）：床に散る、白く薄いかけら */
function drawFlake(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 8;
  c.height = 6;
  const g = c.getContext('2d')!;
  g.fillStyle = '#6a6080';
  g.fillRect(0, 2, 8, 3);
  g.fillRect(2, 1, 5, 5);
  g.fillStyle = '#f4f0fa';
  g.fillRect(1, 2, 6, 2);
  g.fillRect(3, 1, 3, 4);
  g.fillStyle = '#ffffff';
  g.fillRect(3, 2, 2, 1);
  return c;
}

export function registerDeepAtticArt(scene: Phaser.Scene): void {
  if (!scene.textures.exists('pearl_flake')) scene.textures.addCanvas('pearl_flake', drawFlake());
  for (const [key, def] of Object.entries(ART)) {
    if (scene.textures.exists(key)) continue;
    const c = document.createElement('canvas');
    c.width = def.rows[0].length;
    c.height = def.rows.length;
    drawRows(c.getContext('2d')!, def.rows, def.palette);
    scene.textures.addCanvas(key, c);
  }
  for (let st = 0; st < 3; st++) if (!scene.textures.exists(`bone_pillar${st}`)) scene.textures.addCanvas(`bone_pillar${st}`, drawPillar(st));
  if (!scene.textures.exists('nook_chest0')) scene.textures.addCanvas('nook_chest0', drawChest(false));
  if (!scene.textures.exists('nook_chest1')) scene.textures.addCanvas('nook_chest1', drawChest(true));
}
