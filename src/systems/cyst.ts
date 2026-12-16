// 第9章 首：ボス「側頸嚢胞」と甲状腺の部屋（v0.8.2：設計レビュー120）。Phaser に依存しない純粋ロジック。数値はすべて仮（ハードル高めで良い）。
// 医学的な背景：側頸嚢胞は生まれつきの良性の嚢胞で、胸鎖乳突筋の前の縁にそって、やわらかいしこりとして現れる。
// 上気道の感染のあとに、大きくなったり小さくなったりするしこりとして見つかることが多い（台帳 MED-BCC-01）。
// 「かぜの粒が届くとふくらむ」「ゆらぎの波」はゲームの演出で、病気の実際の進み方・治療を表すものではない。

export const CYST = {
  name: '側頸嚢胞', // 名前は仮
  hp: 45000,
  def: 20,
  atk: 42,
  exp: 2400,
  money: 700,
  // ゆらぎの波：waveEvery 秒ごとに、waveWindup 秒の前触れのあと、輪が waveGrow 秒で広がる
  waveEvery: 5,
  waveWindup: 1,
  waveGrow: 1.2,
  waveR0: 20,
  waveMaxR: [90, 110, 130, 150], // ふくらみの段ごとの、輪の届く大きさ px
  waveWidth: 12, // 輪の太さ px（輪の線から左右この半分以内にいると当たる）
  waveAtk: 46,
  // かぜの粒：bugEvery 秒ごとに bugCount 匹。同時に bugMax 匹まで
  bugEvery: 12,
  bugCount: 2,
  bugMax: 4,
  bugSpeed: 28, // 嚢胞へ向かう速さ px/秒
  bugReachR: 26, // 嚢胞の中心からこの距離に入ったら「届いた」
  // ふくらみ：0〜swellMax 段。1段ごとに最大体力の swellHeal を戻す。shrinkSec 秒届かないと1段しぼむ
  swellMax: 3,
  swellHeal: 0.05,
  shrinkSec: 18,
  scale: [1, 1.12, 1.24, 1.36], // 絵の大きさ（演出）
} as const;

/** 第4部クリアのご褒美（仮） */
export const PART4_CLEAR_REWARD = { title: '頭頸部の達人', money: 7000, exp: 24000 } as const;

/** 副甲状腺の数（上の極のそばに左右1つずつ、下の極のそばに左右1つずつ：MED-THY-01） */
export const PARATHYROID_COUNT = 4;

/** ふくらみの段を1つ上げる（上限あり） */
export function swellUp(swell: number): number {
  return Math.min(CYST.swellMax, Math.max(0, swell) + 1);
}

/** 最後に届いた時刻 fedAt（秒）から now（秒）までで、1段しぼむか */
export function shouldShrink(swell: number, fedAt: number, now: number): boolean {
  return swell > 0 && now - fedAt >= CYST.shrinkSec;
}

/** 波が始まってから t 秒（前触れのあと）の輪の半径 */
export function cystWaveRadius(t: number, swell: number): number {
  const maxR = CYST.waveMaxR[Math.max(0, Math.min(CYST.swellMax, swell))];
  const k = Math.max(0, Math.min(1, t / CYST.waveGrow));
  return CYST.waveR0 + (maxR - CYST.waveR0) * k;
}

/** 嚢胞の中心からの距離 dist にいる主人公が、半径 r の輪に当たるか */
export function cystWaveHits(dist: number, r: number): boolean {
  return Math.abs(dist - r) <= CYST.waveWidth / 2;
}

/** ふくらんだときに戻す体力 */
export function swellHealAmount(): number {
  return Math.round(CYST.hp * CYST.swellHeal);
}
