// 耳管を下る（v0.5.0：設計レビュー87 TT2・TT3）。Phaser に依存しない純粋ロジック。数値はすべて仮。
// 医学的な背景：耳管は中耳から内側へ走り上咽頭に開く。外側の3分の1は骨、内側の3分の2は線維軟骨（台帳 MED-ET-01）。
// あくび・くしゃみ・飲み込み・バルサルバ法のときに、口蓋の筋肉の働きで開く（MED-ET-02）。
// 扉・水筒・開いている秒数・あくびの間は演出で、実際の耳管の開き方の時間を表すものではない。

export const TUBE_DOOR = {
  waterOpenSec: 4, // 水筒で「ごくん」と飲み込んだとき、扉が開いている秒数
  yawnOpenSec: 2.5, // あくびで開いている秒数
  yawnIdleSec: 3, // 扉の近くでこれだけ立ち止まると、あくびが出る
  waterRange: 72, // 水筒を飲んだとき、扉がこれより近いと開く（px）
  yawnRange: 44, // あくびは、扉がこれより近いとき
} as const;

export type DoorTrigger = 'water' | 'yawn';

/** 扉が開く秒数（遠すぎるときは 0） */
export function doorOpenSec(trigger: DoorTrigger, distPx: number): number {
  if (trigger === 'water') return distPx <= TUBE_DOOR.waterRange ? TUBE_DOOR.waterOpenSec : 0;
  return distPx <= TUBE_DOOR.yawnRange ? TUBE_DOOR.yawnOpenSec : 0;
}

/** 立ち止まった秒数で、あくびが出るか */
export function shouldYawn(idleSec: number): boolean {
  return idleSec >= TUBE_DOOR.yawnIdleSec;
}
