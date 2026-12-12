// HUD・トースト・会話ウィンドウ（DOM）
import { WEAPONS } from '../data/gameData';
import { expToNext, LEVEL_CAP } from '../systems/progression';
import { bus, curClass, derived, ear, itemCount, rebirths, store } from '../game/store';
import { fmtNum } from '../systems/format';
import { fmtTime } from '../systems/exchange';
import { learnedSpells, SPELLS } from '../systems/magic';
import { companionIconURL } from '../art/companionArt';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

export function initHud(): void {
  bus.on('hud', renderHud);
  bus.on('areaChanged', renderHud);
  bus.on('toast', ({ text, kind }) => toast(text, kind));
  // 仲間の体力と休み（v0.2.13：設計レビュー51 Z2）
  bus.on('petHp', (info) => {
    document.querySelectorAll<HTMLButtonElement>('#pets .petbtn').forEach((b) => {
      const v = b.dataset.kind ? info[b.dataset.kind] : undefined;
      let bar = b.querySelector<HTMLElement>('.pet-hp');
      if (!bar) {
        bar = document.createElement('i');
        bar.className = 'pet-hp';
        bar.appendChild(document.createElement('span'));
        b.appendChild(bar);
      }
      const r = v ? Math.max(0, Math.min(1, v.r)) : 1;
      bar.hidden = !v || (r >= 1 && v.down === 0);
      (bar.firstElementChild as HTMLElement).style.width = `${Math.round(r * 100)}%`;
      b.classList.toggle('down', !!v && v.down > 0);
      // 倒れた仲間は「倒」（集落か目覚めの鈴で復活。v0.2.14）
      if (v && v.down > 0) b.querySelector('b')!.textContent = '倒';
    });
  });
  bus.on('levelUp', ({ level }) => {
    toast(`レベル ${level} に上がった！ ステータスポイント +3（☰から配分）`, 'good');
    renderHud();
  });
  bus.on('dialog', (d) => showDialog(d.speaker, d.lines, d.onClose, d.choices, d.onChoice));
  bus.on('boss', (b) => {
    $('boss-bar').hidden = !b.show;
    $('btn-incise').hidden = !(b.show && b.incise);
    if (!b.show) return;
    if (b.name) $('boss-name').textContent = b.name;
    // 洞窟の主（v0.2.11）にはゲージがない
    document.querySelector<HTMLElement>('#boss-bar .boss-gauge-row')!.hidden = !!b.noGauge;
    if (b.hp !== undefined && b.max) $('boss-hp-fill').style.width = `${Math.max(0, (b.hp / b.max) * 100)}%`;
    if (b.gauge !== undefined) $('boss-gauge-fill').style.width = `${Math.max(0, Math.min(100, b.gauge))}%`;
  });
  // 処置ポイントと魔法の待ち時間（設計レビュー37）
  bus.on('magic', ({ sp, maxSp, cds }) => {
    $('hud-sp').textContent = `${fmtNum(Math.floor(sp))}/${fmtNum(maxSp)}`;
    $('hud-sp-fill').style.width = `${Math.max(0, Math.min(100, (sp / Math.max(1, maxSp)) * 100))}%`;
    const slots = store.data ? ear().magicSlots : [];
    document.querySelectorAll<HTMLElement>('#magic .mbtn').forEach((b, i) => {
      b.style.setProperty('--cd', String(cds[i] ?? 0));
      const id = slots[i];
      b.classList.toggle('dim', !!id && (sp < SPELLS[id].cost || (cds[i] ?? 0) > 0));
    });
  });
  // クラスの技（v0.3.4）：教授・開業医だけボタンを出す
  bus.on('classSkillUi', ({ id, short, cd, active }) => {
    const b = $('btn-class');
    b.hidden = !id;
    $('controls').classList.toggle('has-class', !!id);
    if (!id) return;
    b.querySelector('.mname')!.textContent = short;
    b.style.setProperty('--cd', String(cd));
    b.classList.toggle('dim', cd > 0);
    b.classList.toggle('active', active);
  });
  bus.on('cooldown', ({ special, specialMax }) => {
    $('special-cd').style.height = specialMax > 0 ? `${(special / specialMax) * 100}%` : '0';
  });
}

export function renderHud(): void {
  if (!store.data) return;
  const e = ear();
  const d = derived();
  // クラスと転生の回数（v0.3.0）
  const cls = curClass();
  $('hud-name').textContent = `${cls.name} ${store.data.series.name}`;
  $('hud-lv').textContent = rebirths() > 0 ? `Lv${e.level}・転生${rebirths()}` : `Lv${e.level}`;
  $('hud-hp').textContent = `${fmtNum(Math.ceil(e.hp))}/${fmtNum(d.maxHp)}`;
  // 時間で切れる効果（設計レビュー31）
  const bf: string[] = [];
  if (e.buffs?.exp > 0) bf.push(`経験値×1.5 ${fmtTime(e.buffs.exp)}`);
  if (e.buffs?.speed > 0) bf.push(`速さ＋25% ${fmtTime(e.buffs.speed)}`);
  $('hud-buffs').hidden = bf.length === 0;
  $('hud-buffs').textContent = bf.join('　');
  $('hud-hp-fill').style.width = `${Math.max(0, Math.min(100, (e.hp / d.maxHp) * 100))}%`;
  const need = expToNext(e.level, rebirths());
  $('hud-exp-fill').style.width = e.level >= LEVEL_CAP ? '100%' : `${Math.min(100, (e.exp / need) * 100)}%`;
  $('hud-area').textContent = store.area.name;
  const w = WEAPONS[e.equipment.weapon];
  $('hud-weapon').textContent = w?.name ?? '';
  $('special-label').textContent = w?.special.name ?? '特殊';
  $('item-count').textContent = String(itemCount('i_onigiri'));
  $('hud-points').hidden = e.statPoints <= 0;
  // 魔法（覚えるまでは処置ポイントのバーと枠を出さない）
  const hasMagic = learnedSpells(e.skills).length > 0;
  $('hud-sp-bar').hidden = !hasMagic;
  $('magic').hidden = !hasMagic;
  $('controls').classList.toggle('has-magic', hasMagic);
  document.querySelectorAll<HTMLElement>('#magic .mbtn').forEach((b, i) => {
    const id = e.magicSlots[i];
    b.classList.toggle('empty', !id);
    b.querySelector('.mname')!.textContent = id ? SPELLS[id].short : '—';
    b.querySelector('.mcost')!.textContent = id ? `${SPELLS[id].cost}` : '';
  });
  $('hud-sp').textContent = `${fmtNum(Math.floor(e.sp))}/${fmtNum(d.maxSp)}`;
  $('hud-sp-fill').style.width = `${Math.max(0, Math.min(100, (e.sp / Math.max(1, d.maxSp)) * 100))}%`;
  // 仲間のアイコン（設計レビュー41 R3）：枠に入っている仲間。しまっているときは暗く
  $('pets').hidden = e.party.length === 0;
  $('controls').classList.toggle('has-pets', e.party.length > 0);
  document.querySelectorAll<HTMLButtonElement>('#pets .petbtn').forEach((b, i) => {
    const kind = e.party[i];
    b.hidden = !kind;
    if (!kind) return;
    b.dataset.kind = kind;
    b.classList.toggle('off', !e.petsOut.includes(kind));
    const img = b.querySelector('img')!;
    const url = companionIconURL(kind);
    if (img.getAttribute('src') !== url) img.setAttribute('src', url);
    const lv = e.companions.find((c) => c.kind === kind)?.level ?? 1;
    // 休んでいる間は残りの秒を出す（petHp で書く。v0.2.13）
    if (!b.classList.contains('down')) b.querySelector('b')!.textContent = `Lv${lv}`;
  });
  const modeC = e.settings.controlMode === 'C';
  $('btn-attack').hidden = !modeC;
}

export function toast(text: string, kind: 'info' | 'good' | 'warn' = 'info'): void {
  const wrap = $('toasts');
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.textContent = text;
  wrap.appendChild(el);
  while (wrap.children.length > 3) wrap.firstChild?.remove();
  setTimeout(() => el.remove(), 2900);
}

// ---- 会話 ----
interface DialogEntry {
  speaker: string;
  lines: string[];
  onClose?: () => void;
  choices?: string[];
  onChoice?: (i: number) => void;
}
let queue: DialogEntry[] = [];
let current: (DialogEntry & { i: number }) | null = null;

function showDialog(speaker: string, lines: string[], onClose?: () => void, choices?: string[], onChoice?: (i: number) => void): void {
  queue.push({ speaker, lines, onClose, choices, onChoice });
  if (!current) next();
}

/** 選ぶボタンを出している間は、タップで先へ進まない（v0.4.6） */
function choosing(): boolean {
  return !!current?.choices?.length && current.i === current.lines.length - 1;
}

/** 最後の行で、選ぶボタンを出す（v0.4.6） */
function renderChoices(): void {
  const box = $('dialog');
  let wrap = box.querySelector<HTMLElement>('.dialog-choices');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'dialog-choices';
    box.querySelector('.dialog-box')!.insertBefore(wrap, box.querySelector('.dialog-next'));
  }
  const show = choosing();
  wrap.hidden = !show;
  box.querySelector<HTMLElement>('.dialog-next')!.hidden = show;
  wrap.innerHTML = '';
  if (!show) return;
  current!.choices!.forEach((label, i) => {
    const b = document.createElement('button');
    b.className = 'quiz-choice';
    b.textContent = label;
    b.addEventListener('pointerup', (ev) => {
      ev.stopPropagation();
      const cb = current?.onChoice;
      if (current) current.choices = undefined; // もう一度押されないように
      next();
      cb?.(i);
    });
    b.addEventListener('pointerdown', (ev) => ev.stopPropagation());
    wrap!.appendChild(b);
  });
}

function next(): void {
  const box = $('dialog');
  if (current && current.i < current.lines.length - 1) {
    current.i++;
  } else {
    if (current) {
      const cb = current.onClose;
      current = null;
      cb?.();
      // 閉じたときの処理の中で次の会話が始まったら、ここで終わる（v0.4.3）。
      // 続けると、空になった順番待ちを見て会話の箱を隠してしまい、以後の会話が出なくなる
      if (current) return;
    }
    const n = queue.shift();
    if (!n) {
      box.hidden = true;
      bus.emit('menuClose');
      return;
    }
    current = { ...n, i: 0 };
    if (box.hidden) bus.emit('menuOpen'); // 会話中はゲームを止める
    box.hidden = false;
  }
  $('dialog-speaker').textContent = current.speaker;
  $('dialog-text').textContent = current.lines[current.i];
  renderChoices();
}

export function initDialog(): void {
  const box = $('dialog');
  let downAt = 0;
  box.addEventListener('pointerdown', () => (downAt = performance.now()));
  box.addEventListener('pointerup', () => {
    if (choosing()) return; // 選ぶボタンで答える
    if (performance.now() - downAt < 800) next();
  });
  // PC 用
  window.addEventListener('keydown', (ev) => {
    if (!box.hidden && !choosing() && (ev.key === 'Enter' || ev.key === ' ')) {
      ev.preventDefault();
      next();
    }
  });
  queue = [];
}
