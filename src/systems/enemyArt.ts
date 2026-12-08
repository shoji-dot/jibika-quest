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
