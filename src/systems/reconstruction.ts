// 再建と第2章のクリア（v0.4.6：設計レビュー84 SS3〜SS5）。Phaser に依存しない純粋ロジック。数値はすべて仮。
// 医学的な背景：耳小骨連鎖と上鼓室外側壁を再建する。上鼓室の再建に耳珠軟骨を使う報告がある。最後に皮弁を戻す（台帳 MED-SUR-05）。
// ツチ骨は鼓膜に付き、振動をキヌタ骨→アブミ骨へ伝える（MED-ME-03）。
// 部品の材料・形・置き方、軟骨の壁の見た目、クリアの演出はゲームの演出で、実際の再建の方法を表すものではない。

/** 伝音の架け橋：鼓膜の側から置く正しい順 */
export const BRIDGE_ORDER = ['ツチ骨', 'キヌタ骨', 'アブミ骨'] as const;

/** 何番目（0から）の問いで出す選択肢。毎回同じ並びにならないよう、問いごとに並びを変える（正解の位置も変わる） */
export function bridgeChoices(step: number): string[] {
  const all = [...BRIDGE_ORDER];
  const k = (2 * step + 1) % all.length; // 正解の位置：1つ目は3番目、2つ目は2番目、3つ目は1番目
  return [...all.slice(k), ...all.slice(0, k)];
}

/** 選んだ部品が、その問いの正解か */
export function isRightPart(step: number, picked: string): boolean {
  return BRIDGE_ORDER[step] === picked;
}

/** 皮弁を戻せるか（上鼓室の壁と伝音の架け橋の両方が済んでいる） */
export function canCloseFlap(flags: Readonly<Record<string, boolean | undefined>>): boolean {
  return !!flags.atticRebuilt && !!flags.bridgeRebuilt;
}

/** 第2章クリアのごほうび（仮） */
export const CLEAR_REWARD = {
  title: '右耳の執刀医',
  money: 1000,
  exp: 3000,
} as const;
