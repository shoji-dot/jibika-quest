// 当直室のベッド・夢の中の目覚まし時計の画面（v0.3.1：設計レビュー58 EE1〜EE3）
import { bus, ear, store } from '../game/store';
import { checkpoints, DREAM, DREAM_SHARD, dreamRecord, dreamStats, isBossFloor } from '../systems/dream';
import { fmtNum } from '../systems/format';
import { materialIconURL } from '../art/materialIcons';

/** ベッドの画面（起きているとき）／目覚まし時計の画面（夢の中） */
export function dreamBody(): string {
  const e = ear();
  const rec = dreamRecord(e);
  const shards = e.materials[DREAM_SHARD] ?? 0;
  const ico = `<img class="mat-ico" src="${materialIconURL(DREAM_SHARD)}" alt="">`;
  if (store.dreamFloor > 0) {
    const f = store.dreamFloor;
    return `<p>枕元の目覚まし時計が鳴っている……。</p>
      <div class="card">
        <div class="stat"><span>今いる階</span><span class="v">${f} 階${isBossFloor(f) ? '（主の階）' : ''}</span></div>
        <div class="stat"><span>いちばん深く来た階</span><span class="v">${rec.best} 階</span></div>
      </div>
      <div class="row"><button class="mini" data-dream-wake>目を覚ます（集落へ）</button><button class="mini" data-close2>まだ眠る</button></div>
      <p class="note">目を覚ましても、手に入れた物はなくなりません。次は、たどり着いた ${DREAM.checkpointEvery} の倍数の階から始められます。</p>`;
  }
  if (e.level < DREAM.minLevel) {
    return `<p>当直室の仮眠用のベッド。</p>
      <div class="card"><p>今はまだ眠れない。Lv${DREAM.minLevel} になったら、ここで休むと不思議な夢を見るらしい。</p></div>`;
  }
  const starts = checkpoints(rec.best)
    .map((f) => {
      const s = dreamStats(f);
      return `<div class="stat"><span>${f} 階から</span><span class="note">幻の体力 ${fmtNum(s.hp)}・経験値 ${fmtNum(s.exp)}</span>
        <button class="mini" data-dream-start="${f}">眠る</button></div>`;
    })
    .join('');
  return `<p>当直室の仮眠用のベッド。横になると、すぐにまぶたが重くなる……。</p>
    <div class="card">
      <div class="stat"><span>いちばん深く来た階</span><span class="v">${rec.best} 階</span></div>
      <div class="stat"><span>${ico}夢のかけら</span><span class="v">${fmtNum(shards)}</span></div>
    </div>
    <h3>どこから見る？</h3>
    <div class="card">${starts}</div>
    <button class="mini" data-dream-trade>夢のかけらを交換する</button>
    <p class="note">夢の中では、部屋の幻をすべて倒すと次の階への階段が出ます。${DREAM.bossEvery} 階ごとに大きな幻の主。倒れても集落のベッドで目を覚まし、持ち物は減りません。</p>
    <p class="note">夢の中の幻は演出です。実際の病気の性質を表すものではありません。</p>`;
}

/** ボタンを結びつける。close はメニューを閉じる関数 */
export function bindDream(el: HTMLElement, close: () => void): void {
  el.querySelectorAll<HTMLButtonElement>('[data-dream-start]').forEach((b) =>
    b.addEventListener('click', () => {
      const floor = Number(b.dataset.dreamStart);
      close();
      bus.emit('dream', { action: 'enter', floor });
    }),
  );
  el.querySelector<HTMLButtonElement>('[data-dream-wake]')?.addEventListener('click', () => {
    close();
    bus.emit('dream', { action: 'wake' });
  });
  el.querySelector<HTMLButtonElement>('[data-close2]')?.addEventListener('click', close);
  el.querySelector<HTMLButtonElement>('[data-dream-trade]')?.addEventListener('click', () =>
    bus.emit('shop', { kind: 'exchange', trader: 't_dream' }),
  );
}
