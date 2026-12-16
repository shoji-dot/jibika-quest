// 声帯のボス「向かい合う二つのこぶ」（v0.7.3：設計レビュー109）。Phaser に依存しない純粋ロジック。数値はすべて仮（ハードル高めで良い）。
// 医学的な背景：声帯結節は、声の使いすぎ・無理な使い方でできる、よくある声帯の病変で、
// 両側の声帯の中ほどに向かい合ってできる小さなこぶ（台帳 MED-LAR-03）。
// 「声の線」「片方を倒しても戻る」はゲームの演出で、病気の実際の進み方・治療を表すものではない。

export const NODULES = {
  name: '向かい合う二つのこぶ', // 名前は仮
  hp: 18000, // 1つぶん
  def: 16,
  atk: 34,
  exp: 1500,
  money: 500,
  // 声の線：beamEvery 秒ごとに、beamWindup 秒の前触れのあと、2つのこぶのあいだに横一直線
  beamEvery: 5,
  beamWindup: 1,
  beamHalf: 34, // 線の上下この px 以内にいると当たる（作りながら12から広げた：刃が届く所に立てば線に当たらず、戦いが楽すぎた：レポート110）
  beamAtk: 50,
  // 声のつぶて（作りながら足した：レポート110）：pelletEvery 秒ごとに、主人公の足元に前触れの輪（pelletWindup 秒）→ 半径 pelletR に pelletAtk
  pelletEvery: 1.5, // 作りながら2.5秒から縮めた（自動プレイで最低HPが7割より下がらなかった：レポート110）
  pelletWindup: 0.8,
  pelletR: 20,
  pelletAtk: 40,
  // 向かい合う：片方を倒してから reviveSec 秒のうちにもう片方を倒さないと、reviveFrac の体力で戻る
  reviveSec: 8,
  reviveFrac: 0.5,
} as const;

/** 第3部クリアのご褒美（仮） */
export const PART3_CLEAR_REWARD = { title: '咽喉の達人', money: 6000, exp: 20000 } as const;

/** 足元 py（px）が、高さ lineY の声の線に当たるか */
export function onVoiceLine(py: number, lineY: number): boolean {
  return Math.abs(py - lineY) <= NODULES.beamHalf;
}

/** 片方を倒した時刻 deadAt（秒）から now（秒）までに、もう片方が残っていれば戻るか */
export function shouldRevive(deadAt: number, now: number, otherAlive: boolean): boolean {
  return otherAlive && now - deadAt >= NODULES.reviveSec;
}

/** 戻ったときの体力 */
export function reviveHp(): number {
  return Math.round(NODULES.hp * NODULES.reviveFrac);
}

/** 声のつぶての輪（中心 cx,cy）の中に、(px,py) がいるか */
export function inPellet(px: number, py: number, cx: number, cy: number): boolean {
  return Math.hypot(px - cx, py - cy) <= NODULES.pelletR;
}
