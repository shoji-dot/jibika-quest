// クリア後の左耳「乳突の迷宮」（v0.10.0：設計レビュー132）の敵の絵。姿・色は演出
// - 連なり菌（化膿レンサ球菌がモチーフ。48×48・2コマ）・ボス「乳突炎」（v0.10.1）。描き方：docs/mockups/135_draw_mastoid.py
// - 乳突のニューモ（肺炎球菌）・緑の棒菌（緑膿菌）は、もとからある絵の色を替えて作る
import type Phaser from 'phaser';
import { drawRows } from './art';

const ART: Record<string, { palette: Record<string, string>; rows: string[] }> = {
  mas_strep: {
    palette: { a: '#2a0818', b: '#982e5a', c: '#f0cedb', d: '#fffeff', e: '#e37597', f: '#551334', g: '#d8517e', h: '#e697b1', i: '#c0396a', j: '#871d4d', k: '#110006', l: '#220a16', m: '#000000', n: '#731845', o: '#64153e' },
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
      '...................................aaaaaa.......',
      '..................................abcdcefa......',
      '.................................addcceeega.....',
      '.............................aaaaddcheecgiba....',
      '............................aeddcdccegdchbjfa...',
      '...........................ahdchhdklbidmmnnna...',
      '...........................accegghdnlbccllona...',
      '..........................abhegibiollbjlmlooa...',
      '...........................aiibbjbjonnoffoola...',
      '.....aaaaaa................abjnnofnoooffoofa....',
      '....aeddhhfa...........aaaaaaooofffooooonfa.....',
      '...aedcheggfa.........aeddhejllnnfaalfflaa......',
      '...adheegibba........aedchegilaaaa..aaaa........',
      '..abhegiibjnla.......adheegibba.................',
      '..afgibbbnfola......abhegiibjnla................',
      '...abbjjnffoaaa.....afgibbbnfola................',
      '...afnoofffkabbaa.aaaabbjjnffna.................',
      '....alooofkcddhejahdhbfoooffola.................',
      '.....aaaaacdchggeddceeiffooola..................',
      '.........adhegibdcheggbjaaaaa...................',
      '........anhegibghhgiibbna.......................',
      '.........aibbbjbgiibbjoola......................',
      '.........abbnnofbbbjnofoa.......................',
      '..........anooffjjooffofa.......................',
      '...........afnnfafooonfa........................',
      '............aaaa.aallaa.........................',
      '...................aa...........................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
    ],
  },
  mas_strep_f1: {
    palette: { a: '#2a0818', b: '#eccdd9', c: '#fffdff', d: '#e98daa', e: '#ca3e70', f: '#de5883', g: '#9b345d', h: '#5b1538', i: '#8e1e50', j: '#520f32', k: '#751945', l: '#67163f', m: '#1f000d', n: '#240a17', o: '#000000' },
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
      '................................................',
      '..............................aaaa..............',
      '.............................abcdeaaaaaaa.......',
      '............................accbffegbcbdha......',
      '...........................acbdfeeccbbddfea.....',
      '...........................abdfegccbddfbeeia....',
      '........................aaajeegidcbbdfcbdigja...',
      '.......................abcdggikldcmngecooklla...',
      '......................accbffkhhjfdbmngbgonkka...',
      '.....................acbdfeegjhjgekmnginonlha...',
      '.....................abdfeegilaahigliikljhlja...',
      '....................aheeggikhlnaaikkllhhhlla....',
      '.....................aeiiklhhla..ahlhhhhlla.....',
      '.....aaaaaa........aaankhlhhlja...anhkkhna......',
      '....agccddha.....aaggaajhlllna.....aaaaaa.......',
      '...abcbdffela...abccddeaaaaaa...................',
      '...abbdfeegka..abcbdffela.......................',
      '..agbffeegkjoaaacdffegiia.......................',
      '...aeegiilndccdddfeeggkkna......................',
      '...agikkhndcbdfegggiikhla.......................',
      '....akhhjhcddfeekikklhhla.......................',
      '.....ajkhgddfeegkhhhhhka........................',
      '......aaajegggikhnjkkja.........................',
      '.........aggiklhhlaaaa..........................',
      '.........ajkllhhlna.............................',
      '..........anllllna..............................',
      '...........aaaaaa...............................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
    ],
  },
  // 乳突の奥のボス「乳突炎」（v0.10.1：設計レビュー134。48×48・2コマ）
  mastoiditis: {
    palette: { a: '#2a0804', b: '#fef7cb', c: '#fdd08c', d: '#e59168', e: '#f6b873', f: '#863d2f', g: '#ea6248', h: '#892120', i: '#280807', j: '#520d10', k: '#d0342e', l: '#6b0f14', m: '#5e0a10', n: '#89151b', o: '#000000', p: '#260002', q: '#470709', r: '#611013', s: '#5e0d11' },
    rows: [
      '................................................',
      '................................................',
      '................................................',
      '.......................aa.......................',
      '......................abca......................',
      '.............aa......adceea......aa.............',
      '............abca.....abceea.....abca............',
      '...........adceea....aceeea....adceea...........',
      '...........abceea....adceea....abceea...........',
      '...........aceeea..aaaaeeaaaa..aceeea...........',
      '...........adceeaaafddcgffhgfaaadceea...........',
      '............aeefibbcbebdgfdgdggfjeea............',
      '............aaffdbbcbdbdegdgggggkhia............',
      '...........adbdfbbbbcdcddgdggggghkhla...........',
      '..........abbbbeflffgdeddggklmmmhkkkka..........',
      '.........abbbbbccbdbggddgggkbcbcnhkkkha.........',
      '........abbbbbcbboojbkgggggbjoobbkkkhhha........',
      '.......acbbbbbcbbooibggggggbfoobbnkkhhhna.......',
      '......adbcbbcceebbidopggggnjbjfdfqkkkhnnna......',
      '......acbbccceeoqdjopipggohkqiioohkkknnnlia.....',
      '.....adccdpqkeeogfdfggokgokhcdhlohkhqqlnlla.....',
      '.....aeeprgdqpdofcceegolgoreceekprqqnlpqlla.....',
      '....afdgqdedkpkpqgeefsprgpqgeefjpjqnddqpqlja....',
      '....agdgpdceesrgqprrojkjkkiprroqkjpdccgqijna....',
      '....addgpjeeqphgkhqjhkrhkkhriqnhjlqjeeqpijla....',
      '....aggggjporhophgkllhkkkkkkhllqiqmppopjijla....',
      '....aggggkhqoqkkqphkkkkkkhhhhnimnmqpiiiiqrla....',
      '....akkkkkkpkkhhnjphhhknnhhhnpnmjrqpqjsrssla....',
      '....akkkkkkqmdccgnqqhnqqjpnhnqpdccgqqissssla....',
      '....arkkkkhpmceeenjqqqnnjqpqlppceeeqqijsssja....',
      '.....akhhhhpmeeedqqqrnqjhljiqqpdeedpqijsslqa....',
      '.....annhhhlpmffponsqpdccdljiqpqffpomijssla.....',
      '......annnnnqppopllqpfceeehjiqippopjqisslqa.....',
      '......alnnnlnlirlijmpqeeedpqiqljiqjiqrssla......',
      '.......anlrlllnjqlllqqqffpoqqqrssqqssssla.......',
      '........alrlrllrllsljpppoojsiqsssssssslqa.......',
      '.........alrsrsssssssjiijlqijsssssssslqa........',
      '..........alrsssssssssrjiiqrsssssssslqa.........',
      '...........arlssssssssssssssssssssllaa..........',
      '............aillssssssssssssssssllqa............',
      '.............aairllrsssssssssrllqaa.............',
      '...............aaaqjlllllllljqaaa...............',
      '..................aaaaaaaaaaaa..................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
    ],
  },
  mastoiditis_f1: {
    palette: { a: '#2a0804', b: '#fbe3b7', c: '#e2a67d', d: '#f8c288', e: '#9c6952', f: '#f27658', g: '#51070b', h: '#80382d', i: '#560d11', j: '#ffffde', k: '#89181b', l: '#6a1517', m: '#df4236', n: '#b22426', o: '#620c11', p: '#4c0003', q: '#000000', r: '#2f0b0a', s: '#1a0000' },
    rows: [
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '.......................aa.......................',
      '.............aa.......abba.......aa.............',
      '............abba.....acbdda.....abba............',
      '...........acbdda....abddda....acbdda...........',
      '...........abddda..aaaddddaaa..abddda...........',
      '...........abdddaaaefdddcdgehaaadddda...........',
      '...........afdccidbjbbdcdehffffkcddda...........',
      '............adfeebbbbcbehleffffmmdda............',
      '..........aabbeeejbbbfbfehffffmmmnlgaa..........',
      '.........aejjjehjjbbdfdfffffffmmnnkknia.........',
      '........acjjjjbchllhefcffffnogponmmmnnia........',
      '.......acjjjbbbdcbcjmmfffmmnjcjbkknnnknia.......',
      '......aejjjbbbdjjqqrjnfffmmjrqqjjnnmnnnnia......',
      '......ajbbbbddcjjqqrjmffmmmjhqqjjkmnnnnlna......',
      '.....addbbbbdcffjjresqmfmmrhjiechpmnnnkkoka.....',
      '....ahbbdddcdffqkerqrrqfmqmmrirqqknnnnklklia....',
      '....affcbesqhffqnhcemmshmqkhjbkkskmlssokohha....',
      '....acdcslfnssfsljjjbmslmsojjjbmslrpkgsrllha....',
      '...ahffmpfbbmsmsocjbekslmspfjjeosipkbdgrggela...',
      '...anffmscjjdglnsphhssnimnsphhssngrcjjcpsphea...',
      '...affffslbbrrhmnisrlmllnmlgsronloplbbrrrghea...',
      '...ammmffpqqrlsrkmkkkinnnnnnlkkrrggrsqsgrphca...',
      '...ammmmmnlgsrnngrknknnnnnnnnirokorrrrrrgghca...',
      '...amnnmmmkpnkhhkirlnnnllnnnogkpilprrrgoopeca...',
      '...anmnnmmkipcjjcnorklrolronlprcjjcpgrioipeea...',
      '...aonnnnnlrojjjjklrrgklpgrpirpjjjjpgrgogpcha...',
      '....anknnnorobjbdporlkrhhkorprpbjbdsgrgoghca....',
      '....annnkkngroeerqlgrpbjjcolrrrpeessgggopeca....',
      '....arklkkkkrrsssklpsejjjjhorrrrsssigrgglcha....',
      '.....alklkkkkorolrigrobjbbsgrrogrgirgoipcca.....',
      '......alklllklkgillorpgeessrgroooggioipeca......',
      '......agoollolllllllrrrrssporrooooooiphcha......',
      '.......aroogooilioooogrrgogrgooiioigphcea.......',
      '........arhhigioiiiiioogrrroooiiiigpecea........',
      '.........aihehpgiiiiiioooooooiiigplccha.........',
      '..........aaeeehppgiiiiioiiiigppheccaa..........',
      '............arcccehpppppppppphecccha............',
      '.............aaahccceehhhheeccceaaa.............',
      '................aaaheecccccehaaa................',
      '...................aaaaaaaaaa...................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
    ],
  },
};

/** もとの絵の色を、色ごとの掛け算で替える（rgb は 0〜2 くらい） */
function recolor(scene: Phaser.Scene, src: string, out: string, mul: [number, number, number], add: [number, number, number]): void {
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
    for (let k = 0; k < 3; k++) p[i + k] = Math.max(0, Math.min(255, Math.round(p[i + k] * mul[k] + add[k])));
  }
  ctx.putImageData(d, 0, 0);
  scene.textures.addCanvas(out, c);
}

/** Phaser のテクスチャを登録する（すでにあれば何もしない）。もとの敵の絵・第2章の絵のあとに呼ぶ */
export function registerMastoidArt(scene: Phaser.Scene): void {
  for (const [key, def] of Object.entries(ART)) {
    if (scene.textures.exists(key)) continue;
    const c = document.createElement('canvas');
    c.width = def.rows[0].length;
    c.height = def.rows.length;
    drawRows(c.getContext('2d')!, def.rows, def.palette);
    scene.textures.addCanvas(key, c);
  }
  // 乳突のニューモ：中耳のニューモ（赤み）をさらに濃く・暗く。緑の棒菌：アエルギを深い緑に
  for (const f of ['', '_f1']) {
    recolor(scene, `me_pneumo${f}`, `mas_pneumo${f}`, [1.05, 0.72, 0.7], [12, 0, 6]);
    recolor(scene, `aeru${f}`, `mas_pseudo${f}`, [0.6, 1.0, 0.75], [0, 14, 4]);
  }
}
