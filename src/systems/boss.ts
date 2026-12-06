// 中ボス「膨隆の主」のルール（設計レビュー21 3-2〜3-4）。数値はすべて仮（試遊で調整）。
// 医学的な背景：膿の圧で鼓膜が膨らむ（S44）、鼓膜切開は膿を出す処置（S41・S42）。
// ゲーム上の効果（防御・倍率・ゲージ）は演出であり、実際の処置の効果を表すものではない。

export const BULGE = {
  name: '膨隆の主',
  hp: 6000, // v0.2.12 の判断 Y1（レポート50。ハードル高め：設計レビュー49）。前は2100（v0.2.0 の判断 E1）
  size: 96, // 絵の横幅（ドット）。高さは64
  height: 64,
  contactAtk: 21, // 接触ダメージ。v0.2.12 の判断 Y1（前は16：v0.2.1 の判断 G1）
  summonAtkMult: 2.6, // 呼び出す起炎菌の攻撃力の倍率。v0.2.12 の判断 Y1（前は2：G1）。外耳道の起炎菌は変えない
  exp: 80,
  // 防御 = 5 × 1.04^ゲージ（5〜約253）。v0.2.2 で割合のダメージ計算に合わせて置き直した
  // （v0.2.1 の 4＋ゲージ×0.2 を、攻撃21のときに近い効き方になるように）
  defBase: 5,
  defGrowth: 1.04,
  gaugeMax: 100,
  gaugePerSec: 2.5, // 膨隆ゲージが毎秒たまる量。E1（仮の値は4）
  gaugePerGroup: 1.5, // 生きている起炎菌1組ごとに毎秒さらにたまる量
  summonEvery: 8, // 起炎菌を呼び出す間隔（秒）
  maxGroups: 3, // 呼び出した起炎菌の同時最大組数
  dripEvery: 5, // 滲出のしずくを落とす間隔（秒）
  dripCount: 2,
  dripWarn: 0.6, // しずくが落ちる前に影を見せる時間（秒）
  puddleSec: 4, // 水たまりが残る時間（秒）
  slowSec: 2, // 水たまりを踏んだときに遅くなる時間（秒）
  slowMul: 0.6, // そのときの移動速度の倍率（40%遅くなる）
  waveEvery: 4, // ゲージ満タンの間、圧の波を出す間隔（秒）
  waveAtk: 13, // 圧の波の攻撃力。v0.2.12 の判断 Y1（前は10）
  waveSpeed: 150, // 圧の波の広がる速さ（px/秒）
  waveMaxR: 220, // 圧の波が消える半径（px）
  waveBand: 10, // 圧の波の輪の太さ（この幅に主人公がいると当たる）
  inciseMin: 70, // 切開できるゲージの下限。E1（仮の値は50）
  inciseReach: 26, // 切開できる距離（膨らみの下端から px）
  vulnSec: 5, // 切開後に弱る時間（秒）
  vulnMult: 1.5, // 弱っている間のダメージ倍率
} as const;

/** 呼び出す起炎菌の順番（急性中耳炎の主な起炎菌：MED-AOM-02） */
export const BULGE_SUMMONS = ['pneumo', 'hflu', 'morax'] as const;

/** 今の防御：弱っている間は0、それ以外は 5×1.04^ゲージ */
export function bulgeDefense(gauge: number, vulnerable: boolean): number {
  if (vulnerable) return 0;
  return BULGE.defBase * Math.pow(BULGE.defGrowth, Math.max(0, Math.min(BULGE.gaugeMax, gauge)));
}

/** 膨隆ゲージを dt 秒ぶん進める */
export function stepGauge(gauge: number, dt: number, aliveGroups: number): number {
  const rate = BULGE.gaugePerSec + BULGE.gaugePerGroup * Math.max(0, aliveGroups);
  return Math.min(BULGE.gaugeMax, gauge + rate * dt);
}

/** 切開できるか（ゲージが70以上、かつ弱っている最中ではない） */
export function canIncise(gauge: number, vulnerable: boolean): boolean {
  return !vulnerable && gauge >= BULGE.inciseMin;
}

/** 圧の波が主人公に当たるか（輪の太さの中にいるか） */
export function waveHits(waveR: number, dist: number): boolean {
  return Math.abs(dist - waveR) <= BULGE.waveBand;
}
