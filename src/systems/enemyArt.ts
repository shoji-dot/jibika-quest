// 敵の絵の大きさ（v0.4.2：設計レビュー67 JJ2）。Phaser に依存しない純粋ロジック。
// 当たり判定（10×9）と、戦いに使う大きさ（EnemyDef.size）は今のまま。絵だけを大きくする。
// 絵の足元を、16×16 の絵の下の縁（基準点から8ドット下）にそろえるため、基準点を下寄りにする。

/** 足元：基準点から何ドット下か（16×16 の絵の下の縁と同じ） */
export const FEET_BELOW = 8;
/** 16×16 の絵のときの当たり判定（大きさと、絵の左上からの位置） */
export const ENEMY_BODY = { w: 10, h: 9, offX: 3, offY: 5 } as const;

export interface ArtLayout {
  /** 絵の基準点（縦。0＝上、1＝下） */
  originY: number;
  /** 当たり判定の、絵の左上からの位置 */
  offX: number;
  offY: number;
  /** 頭の上が16×16の絵より何ドット高いか（数字や印を頭の上に出すとき足す） */
  lift: number;
}

/** 絵の大きさ（正方形・ドット）から、基準点と当たり判定の位置を決める。省略時は16 */
export function artLayout(art = 16): ArtLayout {
  const originY = 1 - FEET_BELOW / art;
  return {
    originY,
    offX: art / 2 - (8 - ENEMY_BODY.offX),
    offY: art * originY - (8 - ENEMY_BODY.offY),
    lift: art - 16,
  };
}

/** 群れの横の間隔の最小（16×16 の絵のときの値） */
export const GROUP_GAP_MIN = 12;
/** 群れの横の間隔：絵の大きさの何割か（v0.4.2.2：レポート68 §3 の判断。32→19px、24→14px） */
export const GROUP_GAP_RATIO = 0.6;
/** 群れの横の間隔の上限（v0.4.2.3：レポート74 §4 の案a。48×48 で29pxにするとボス戦の負けが増えたため） */
export const GROUP_GAP_MAX = 19;

/** 群れの横の間隔（px） */
export function groupGap(art = 16): number {
  return Math.min(GROUP_GAP_MAX, Math.max(GROUP_GAP_MIN, Math.round(art * GROUP_GAP_RATIO)));
}

/** 群れの i 匹目（n 匹中）の、出現場所の中心からのずれ（px）。縦は1匹おきに6px下げる（今までどおり） */
export function groupOffset(i: number, n: number, art = 16, gap = groupGap(art)): { dx: number; dy: number } {
  return { dx: (i - (n - 1) / 2) * gap, dy: (i % 2) * 6 };
}

/** 仲間の絵の置き方（v0.4.2.4）。当たり判定（8×6）と足元（基準点から3ドット下）は、12×12 の絵のときと同じ場所に置く */
export interface PetLayout {
  /** 絵の基準点（ドット）：横は真ん中、縦は足元の3ドット上 */
  dispX: number;
  dispY: number;
  /** 当たり判定の、絵の左上からの位置 */
  offX: number;
  offY: number;
}
export function petLayout(art: number): PetLayout {
  return { dispX: art / 2, dispY: art - 3, offX: art / 2 - 4, offY: art - 6 };
}

/**
 * 敵と仲間を、主人公より奥に描くためのずらし（v0.4.2.5：レポート74 §5・2026-12-09 ユーザーの判断）。
 * 表示の順番だけを、足元が48ドット上にあるものとして決める。48×48 の絵が主人公に重なる範囲（足元の差が48未満）では、主人公が必ず手前になる
 */
export const BEHIND_HERO = 48;
