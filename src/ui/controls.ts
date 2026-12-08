// タッチ操作：フローティング仮想スティックとボタン（DOM）
// v0.1.6：スティックはフィールドのどこを押しても出る。ボタンはフィールドの右下に横並び（設計レビュー19）
import { knobOffset, stickVector } from '../systems/input';
import { bus } from '../game/store';

const RADIUS = 44; // スティックが最大入力になる距離（CSS px）

export function initControls(): void {
  const zone = document.getElementById('stick-zone')!;
  const base = document.getElementById('stick-base')!;
  const knob = document.getElementById('stick-knob')!;
  const hint = document.getElementById('stick-hint')!;
  let pointerId: number | null = null;
  let ox = 0;
  let oy = 0;

  // 指を離している間はスティックを隠す（v0.1.6：画面のどこを押しても出る）
  const centerBase = () => {
    knob.style.transform = '';
    base.style.opacity = '0';
  };
  centerBase();

  zone.addEventListener('pointerdown', (ev) => {
    // 前の指の「離した」が届かず、つかんだままになっていた場合（v0.2.8 の不具合）：
    // 新しく最初の指（isPrimary）が触れたら、前の指はもう離れているので取り直す
    if (pointerId !== null && !(ev.isPrimary && ev.pointerId !== pointerId)) return;
    ev.preventDefault();
    pointerId = ev.pointerId;
    zone.setPointerCapture(ev.pointerId);
    const r = zone.getBoundingClientRect();
    // 触れた場所がスティックの中心（端すぎる場合は少し内側へ）
    ox = Math.min(Math.max(ev.clientX, r.left + 40), r.right - 40);
    oy = Math.min(Math.max(ev.clientY, r.top + 40), r.bottom - 40);
    base.style.left = `${ox - r.left}px`;
    base.style.top = `${oy - r.top}px`;
    base.style.opacity = '1';
    hint.hidden = true;
    move(ev.clientX, ev.clientY);
  });
  const move = (x: number, y: number) => {
    const v = stickVector(ox, oy, x, y, RADIUS);
    const k = knobOffset(ox, oy, x, y, RADIUS);
    knob.style.transform = `translate(${k.x}px, ${k.y}px)`;
    bus.emit('input', { stickX: v.x, stickY: v.y });
  };
  zone.addEventListener('pointermove', (ev) => {
    if (ev.pointerId !== pointerId) return;
    ev.preventDefault();
    move(ev.clientX, ev.clientY);
  });
  const end = (ev: PointerEvent) => {
    if (ev.pointerId !== pointerId) return;
    pointerId = null;
    centerBase();
    bus.emit('input', { stickX: 0, stickY: 0 });
  };
  zone.addEventListener('pointerup', end);
  zone.addEventListener('pointercancel', end);
  zone.addEventListener('lostpointercapture', end);
  // 予備：指を離した知らせが別の要素（会話の枠など）に届いた場合も受け取る
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);

  /** スティックを離した状態に戻す（会話・メニューが開いたとき、アプリが裏に回ったとき） */
  const reset = () => {
    if (pointerId === null) return;
    try {
      if (zone.hasPointerCapture(pointerId)) zone.releasePointerCapture(pointerId);
    } catch {
      // 指がもう無い場合は何もしない
    }
    pointerId = null;
    centerBase();
    bus.emit('input', { stickX: 0, stickY: 0 });
  };
  bus.on('menuOpen', reset);
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) reset();
  });

  // ボタン：押した瞬間に反応（指を離すまで待たない）
  const press = (id: string, onDown: () => void, onUp?: () => void) => {
    const el = document.getElementById(id)!;
    el.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      el.classList.add('pressed');
      el.setPointerCapture(ev.pointerId);
      onDown();
    });
    const up = () => {
      if (!el.classList.contains('pressed')) return;
      el.classList.remove('pressed');
      onUp?.();
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
  };
  press('btn-attack', () => bus.emit('action', 'attack-down'), () => bus.emit('action', 'attack-up'));
  press('btn-special', () => bus.emit('action', 'special'));
  press('btn-swap', () => bus.emit('action', 'swap'));
  press('btn-item', () => bus.emit('action', 'item'));
  press('btn-incise', () => bus.emit('action', 'incise')); // ボス戦のときだけ現れる（設計レビュー21 3-3）
  // 仲間のアイコン（設計レビュー41 R3）：押すと出す・しまう
  document.querySelectorAll<HTMLElement>('#pets .petbtn').forEach((el) => {
    el.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      if (!el.dataset.kind) return;
      el.classList.add('pressed');
      bus.emit('petToggle', { kind: el.dataset.kind });
    });
    const up = () => el.classList.remove('pressed');
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
  });
  // クラスの技（v0.3.4）
  {
    const el = document.getElementById('btn-class')!;
    el.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      el.classList.add('pressed');
      bus.emit('classSkill');
    });
    const up = () => el.classList.remove('pressed');
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
  }
  // 魔法の枠（設計レビュー37）
  document.querySelectorAll<HTMLElement>('#magic .mbtn').forEach((el) => {
    const slot = Number(el.dataset.slot);
    el.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      el.classList.add('pressed');
      bus.emit('cast', { slot });
    });
    const up = () => el.classList.remove('pressed');
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
  });

  // iOS でページ全体が引っ張られる動き（ゴムのように伸びて戻る）を止める。
  // スクロールが必要なパネル（メニュー等）と入力欄の中だけは止めない。
  document.addEventListener(
    'touchmove',
    (e) => {
      const t = e.target as Element | null;
      if (t?.closest('.panel, textarea, input')) return;
      e.preventDefault();
    },
    { passive: false },
  );

  // iOS のピンチズーム・ダブルタップズームを止める
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
}
