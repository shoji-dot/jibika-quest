// エンディングの画面（v0.9.2：設計レビュー128 §4）。タイトル画面と同じ #screen を使う（DOM）
// 響きが渦巻の塔に届いたあとに一度だけ出す。「つづけて遊ぶ」で閉じる。患者・苦しむ人は描かない
import { ENEMIES } from '../data/gameData';
import { NODULES } from '../systems/nodules';

const screen = () => document.getElementById('screen')!;

/** 旅のふりかえり：部ごとに、倒した主なボスの名前（その印が残っているものだけ） */
export const RECAP: { part: string; bosses: { flag: string; name: string }[] }[] = [
  {
    part: '第1部 耳',
    bosses: [
      { flag: 'plugDefeated', name: ENEMIES.plug.name },
      { flag: 'bulgeDefeated', name: ENEMIES.bulge.name },
      { flag: 'dragonDefeated', name: ENEMIES.pearlking.name },
      { flag: 'adenoidDefeated', name: ENEMIES.adenoid.name },
    ],
  },
  { part: '第2部 鼻', bosses: [{ flag: 'polypDefeated', name: ENEMIES.polyp_root.name }, { flag: 'fungusDefeated', name: ENEMIES.fungus.name }] },
  {
    part: '第3部 咽喉',
    bosses: [
      { flag: 'boneDefeated', name: ENEMIES.fishbone.name },
      { flag: 'abscessDefeated', name: ENEMIES.abscess.name },
      { flag: 'nodulesDefeated', name: NODULES.name },
    ],
  },
  { part: '第4部 頭頸部', bosses: [{ flag: 'stoneDefeated', name: ENEMIES.sialolith.name }, { flag: 'cystDefeated', name: ENEMIES.cyst.name }] },
  { part: '予兆', bosses: [{ flag: 'pearlCoresAll', name: '真珠竜の成竜3体' }] },
  { part: '終章 内耳', bosses: [{ flag: 'otolithDefeated', name: ENEMIES.otolith.name }, { flag: 'hydropsDefeated', name: ENEMIES.hydrops.name }] },
  { part: '左耳（クリア後）', bosses: [{ flag: 'mastoidDefeated', name: ENEMIES.mastoiditis.name }] }, // v0.10.1
];

/** 印から、ふりかえりの行（倒したボスがいない部は出さない） */
export function recapLines(flags: Record<string, unknown>): { part: string; names: string[] }[] {
  return RECAP.map((r) => ({ part: r.part, names: r.bosses.filter((b) => !!flags[b.flag]).map((b) => b.name) })).filter((r) => r.names.length > 0);
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

export interface EndingInfo {
  name: string;
  level: number;
  titles: number;
  flags: Record<string, unknown>;
}

/** エンディングの画面を出す。「つづけて遊ぶ」を押すと閉じて、resolve する */
export function showEnding(info: EndingInfo): Promise<void> {
  return new Promise((resolve) => {
    const el = screen();
    el.hidden = false;
    const recap = recapLines(info.flags)
      .map((r) => `<li><b>${esc(r.part)}</b><br>${r.names.map(esc).join('・')}</li>`)
      .join('');
    el.innerHTML = `
      <div class="title-wrap ending-wrap">
        <div class="title-logo" style="font-size:30px">耳鼻科クエスト</div>
        <p class="ending-lead">響きは、渦巻の塔に届いた。</p>
        <p class="title-sub">耳・鼻・のど・首をめぐり、内耳の奥までたどりついた。<br>聴界アウリスに、響きが戻ってくる。</p>
        <div class="ending-box">
          <p><b>${esc(info.name)}</b>　Lv${info.level}　称号 ${info.titles}</p>
          <ul class="ending-recap">${recap}</ul>
        </div>
        <p class="title-sub">── 耳鼻科編 完 ──</p>
        <button class="pbtn primary wide" data-continue style="max-width:320px">つづけて遊ぶ</button>
        <p class="foot">医学的な説明は、StatPearls などの公開資料の要約です（出典は各医学メモに書いてあります）。<br>敵は病態のモチーフであり、患者さんではありません。このゲームは医師の監修を受けていません。医学的な説明は正確さを保証するものではありません。診察や治療の判断には使わないでください。ゲームの中の効果は演出です。<br>ドット絵・プログラムは自作です。</p>
      </div>`;
    el.querySelector('[data-continue]')!.addEventListener('click', () => {
      el.hidden = true;
      el.innerHTML = '';
      resolve();
    });
  });
}
