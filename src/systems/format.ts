// 大きな数値の表示（設計レビュー29 第1部3）。1万以上は「1.2万」「3.4億」「5.6兆」のように表す。

const UNITS: [number, string][] = [
  [1e12, '兆'],
  [1e8, '億'],
  [1e4, '万'],
];

/** 数値を読みやすく表示する。1万未満は整数のまま（小数は切り上げない・四捨五入） */
export function fmtNum(n: number): string {
  if (!Number.isFinite(n)) return '—';
  const sign = n < 0 ? '-' : '';
  const a = Math.abs(n);
  for (const [u, name] of UNITS) {
    if (a >= u) {
      const v = a / u;
      // 100未満は小数1桁（.0 は付けない）、それ以上は整数
      const s = v < 100 ? (Math.floor(v * 10) / 10).toString() : Math.floor(v).toString();
      return `${sign}${s}${name}`;
    }
  }
  return `${sign}${Math.round(a)}`;
}
