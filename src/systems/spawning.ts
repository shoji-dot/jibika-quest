// 敵の出現エリアと再出現（設計レビュー17 R2）
// 再出現までの時間 ＝ 敵ごとの基本時間（エリアで上書き可）× ステージの倍率

/** 再出現の倍率を持つステージ（外耳道の軟骨部・骨部） */
export type SpawnStage = 'cart' | 'bony' | 'cave' | 'tympanum' | 'tragus' | 'tube' | 'nasopharynx' | 'nose' | 'sinus' | 'throat' | 'neck';

export const STAGE_RESPAWN_MUL: Record<SpawnStage, number> = {
  cart: 1.0,
  bony: 0.9, // 奥ほど病態の勢いが強い、という演出
  cave: 1.0, // 耳垢の洞窟（v0.2.10）
  tympanum: 1.0, // 第2章 鼓室（v0.4.0）
  tragus: 1, // 耳珠の丘（v0.4.5）
  tube: 1, // 耳管（v0.5.0）
  nasopharynx: 1, // 上咽頭（v0.5.1）
  nose: 1, // 鼻腔（v0.6.0）
  sinus: 1, // 副鼻腔（v0.6.2）
  throat: 1, // 中咽頭（v0.7.0）
  neck: 1, // 頭頸部（v0.8.0）
};

/** 再出現の位置は主人公からこれ以上離す（px） */
export const RESPAWN_MIN_DIST = 64;

export interface SpawnZone {
  id: string;
  label: string;
  stage: SpawnStage;
  /** 出現する行の範囲（両端を含む） */
  top: number;
  bottom: number;
  /** 指定するとエリア内の敵の基本時間をこの値にする（鼓膜の門の守り） */
  baseSec?: number;
}

/** 再出現までの秒数 */
export function respawnSeconds(kindBaseSec: number, zone: SpawnZone): number {
  const base = zone.baseSec ?? kindBaseSec;
  return base * STAGE_RESPAWN_MUL[zone.stage];
}

/**
 * 敵の大きさから、出現に必要な床の広さ（中心タイルから左右・上下に何タイル）を求める（設計レビュー21 B4・B5）。
 * 16ドットの敵：左右1・上下0（組が左右に広がるぶん。v0.1.5 と同じ）。
 * それより大きい敵：絵がかかるタイルに加えて、左右に1タイルずつ余裕をとる。
 */
export function footprint(size = 16): { halfW: number; halfH: number } {
  const over = Math.ceil(Math.max(0, size / 2 - 8) / 16); // 中心タイルからはみ出すタイル数
  return { halfW: over + 1, halfH: over };
}

/**
 * エリア内で敵（の組）を出せるタイル（中心）の一覧。
 * 中心から左右 halfW・上下 halfH のタイルがすべて床で、耳垢と重ならないこと。
 */
export function zoneCandidates(
  tiles: number[][],
  zone: SpawnZone,
  isFloor: (t: number) => boolean,
  blocked: Set<string>,
  size = 16,
): { tx: number; ty: number }[] {
  const { halfW, halfH } = footprint(size);
  const out: { tx: number; ty: number }[] = [];
  for (let ty = zone.top; ty <= zone.bottom; ty++) {
    if (!tiles[ty]) continue;
    for (let tx = halfW; tx < tiles[ty].length - halfW; tx++) {
      let ok = true;
      for (let y = ty - halfH; y <= ty + halfH && ok; y++) {
        for (let x = tx - halfW; x <= tx + halfW && ok; x++) {
          if (!tiles[y] || !isFloor(tiles[y][x]) || blocked.has(`${x},${y}`)) ok = false;
        }
      }
      if (ok) out.push({ tx, ty });
    }
  }
  return out;
}

/** 主人公から minDist 以上離れた候補を1つ選ぶ。なければ null（次のフレームで再挑戦） */
export function pickRespawnTile(
  cands: { tx: number; ty: number }[],
  px: number,
  py: number,
  tile: number,
  rnd: () => number,
  minDist = RESPAWN_MIN_DIST,
): { tx: number; ty: number } | null {
  const ok = cands.filter((c) => Math.hypot(c.tx * tile + tile / 2 - px, c.ty * tile + tile / 2 - py) >= minDist);
  if (ok.length === 0) return null;
  return ok[Math.floor(rnd() * ok.length) % ok.length];
}
