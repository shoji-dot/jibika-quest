// メニュー（ステータス・装備・道具・セーブ・設定）
import { DEPT_NAMES } from '../systems/save';
import { ENEMIES, GEARS, ITEMS, WEAPONS, gearLight } from '../data/gameData';
import { EXCHANGES, MATERIALS, SELL_PRICE, TRADERS, UNSELLABLE, type ExchangeDef } from '../data/materials';
import { materialIconURL } from '../art/materialIcons';
import { addBuff, exchangeBlock, payExchange } from '../systems/exchange';
import { fmtNum } from '../systems/format';
import { accExpToNext, accMul, ACC_LV_MAX, ARMOR_PLUS_MAT, armorPlusDef, buyGear, enhanceArmor, enhanceWeapon, PLUS_ATK, PLUS_MAX, plusCost, plusMatCost, WEAPON_PLUS_MAT } from '../systems/equipment';
import { equipmentLight, lightRadius } from '../systems/lighting';
import { allocate, attackInterval, resetAllocation, expToNext, LEVEL_CAP, STAT_KEYS, STAT_LABELS } from '../systems/progression';
import { decodeSaveCode, encodeSaveCode, migrate, type SaveData } from '../systems/save';
import { addItem, bus, curClass, derived, ear, gainItem, itemCapOf, itemCount, itemRoomOf, petStowedRate, rebirths, reloadGuard, store } from '../game/store';
import { writeSave } from '../game/storage';
import { toast } from './hud';
import {
  COMPANION_KINDS, COMPANIONS, companionBonus, companionPoints, NO_RESEARCH, NOTE_REWARDS, PARTY_SIZE, PET_BEHAVIOR, petExpToNext, petLevelCap,
  RESEARCH_MAX, researchOf, researchTitle, toggleParty, type Companion, type CompanionKind,
} from '../systems/companions';
import { PET_SKILLS } from '../systems/petSkills';
import { companionIconURL } from '../art/companionArt';
import { bindBoard, boardBody, questTabBody, resetBoard } from './board';
import { learnSpell, setSlot, SLOT_COUNT, SPELL_IDS, SPELLS, spRegen, type SpellId } from '../systems/magic';
import { feedSnack, petHpOf, petMaxHpOf, petTypeLabel, ringBell } from '../systems/petHp';
import { bookStat, ensurePetStats, isRanged, petDerivedOf, useBook } from '../systems/petStats';
import { itemIconURL } from '../art/itemIcons';
import { bindProfessor, professorBody, resetProfessor } from './professor';
import { bindDream, dreamBody } from './dream';
import { applyChapterFlags, applyRecommended, CHAPTERS, chapterPosition, PLAYTEST_BACKUP_KEY } from '../systems/playtest';
import { GAME_VERSION, playtestOn } from './screens';

type Tab = 'status' | 'equip' | 'magic' | 'party' | 'quest' | 'items' | 'save' | 'settings' | 'playtest';
const TABS: [Tab, string][] = [
  ['status', 'ステータス'],
  ['equip', '装備'],
  ['magic', '魔法'],
  ['party', '仲間'],
  ['quest', '依頼'],
  ['items', '道具'],
  ['save', 'セーブ'],
  ['settings', '設定'],
];

let tab: Tab = 'status';
/** 仲間のタブの中の表示：一覧／研究ノート（v0.3.2 設計レビュー61 GG5） */
let partyView: 'list' | 'note' = 'list';
/** 仲間のスキルの一覧（v0.3.3 設計レビュー61 GG4）：覚えたもの・まだのもの */
function skillLines(c: Companion, inParty: boolean): string {
  const cap = petLevelCap(c);
  const rows = PET_SKILLS[c.kind].map((sk) => {
    const got = c.level >= sk.lv;
    const note = got ? '' : sk.lv > cap ? `（研究 ${(sk.lv - 100) * 2} で届く）` : '';
    return `<li class="${got ? 'got' : 'locked'}">Lv${sk.lv}　${got ? esc(sk.name) : '？？？'}${note}</li>`;
  }).join('');
  const state = !inParty ? '連れて行くと効きます' : c.down ? '倒れている間は効きません' : '効いています';
  return `<div class="skills"><p>スキル（${state}）</p><ul>${rows}</ul></div>`;
}

/** 研究ノート（v0.3.2 設計レビュー61 GG5）：仲間ごとの研究数・レベルの上限・次の区切り、敵ごとの倒した数 */
function researchNoteBody(): string {
  const e = ear();
  const pets = COMPANION_KINDS.map((kind) => {
    const c = e.companions.find((v) => v.kind === kind);
    if (!c) return `<div class="card locked"><div class="row"><b>？？？</b></div><p>まだ仲間になっていない。</p></div>`;
    const r = researchOf(c);
    if (NO_RESEARCH.includes(kind)) {
      return `<div class="card"><div class="row"><img class="pet-ico" src="${companionIconURL(kind)}" alt=""><b>${esc(COMPANIONS[kind].name)}</b></div>
        <p>研究：1回しか会えないため、研究は進まない。レベルの上限 ${petLevelCap(c)}</p></div>`;
    }
    const next = NOTE_REWARDS.find((v) => v.at > (c.noteReward ?? 0));
    const reward = (v: (typeof NOTE_REWARDS)[number]) =>
      [v.money ? `研究費 ${fmtNum(v.money)}` : '', v.books ? `鍛錬の書（${STAT_LABELS[COMPANIONS[kind].stat].name}）×${v.books}` : '', v.title ? `称号「${researchTitle(kind)}」` : '']
        .filter(Boolean).join('・');
    return `<div class="card"><div class="row"><img class="pet-ico" src="${companionIconURL(kind)}" alt=""><b>${esc(COMPANIONS[kind].name)}</b>
        <span class="spacer"></span><span class="v">${r} / ${RESEARCH_MAX}</span></div>
      <div class="bar exp" style="flex:none"><i style="width:${Math.min(100, (r / RESEARCH_MAX) * 100)}%"></i></div>
      <p>レベルの上限 ${petLevelCap(c)}（今 Lv${c.level}）</p>
      <p class="note">${next ? `次の区切り：研究 ${next.at}（${esc(reward(next))}）` : '研究は完了。これからは仲間になるたびに研究費に変わる。'}</p></div>`;
  }).join('');
  const kills = e.kills ?? {};
  const en = ENEMIES as Record<string, (typeof ENEMIES)[keyof typeof ENEMIES]>;
  const seen = e.bestiary.filter((k) => en[k]);
  const killRows = seen.length === 0 ? '<p>まだ記録がない。</p>'
    : seen.map((k) => `<div class="stat"><span>${esc(en[k].name)}</span><span class="v">${fmtNum(kills[k] ?? 0)}</span></div>`).join('');
  return `<div class="row party-view"><button class="mini" data-party-view="list">仲間</button><button class="mini on" data-party-view="note">研究ノート</button></div>
    <p class="note">病の精が仲間になるのは演出で、病気が人の役に立つという意味ではありません。</p>
    <p class="note">同じ種類がまた仲間になると研究が進みます。研究数が 2 増えるごとにレベルの上限が 1 上がり、研究数 200 で Lv200 まで育てられます。</p>
    ${pets}
    <h3>倒した数</h3><div class="card">${killRows}</div>
    <p class="note">倒した数は v0.3.2 から数えています。夢回廊の幻は、元の種類に数えます。</p>`;
}

/** menu：通常のメニュー／shop：医療材料室／smith：器械の手入れ（設計レビュー24） */
/** 1回に振るポイントの数（0は残り全部。v0.3.0） */
let allocStep = 1;
let mode: 'menu' | 'shop' | 'smith' | 'exchange' | 'board' | 'professor' | 'dream' = 'menu';
let trader = 't_pharmacist'; // 交換画面を開いた NPC（設計レビュー34）
let saveFn: () => Promise<void> = async () => {};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function initMenu(save: () => Promise<void>): void {
  saveFn = save;
  document.getElementById('btn-menu')!.addEventListener('click', openMenu);
  bus.on('shop', (s) => {
    if (s.trader) trader = s.trader;
    openShop(s.kind);
  });
}

export function openMenu(): void {
  mode = 'menu';
  const el = document.getElementById('menu')!;
  el.hidden = false;
  bus.emit('menuOpen');
  render();
}

function openShop(kind: 'shop' | 'smith' | 'exchange' | 'board' | 'professor' | 'dream'): void {
  mode = kind;
  document.getElementById('menu')!.hidden = false;
  bus.emit('menuOpen');
  render();
}

function closeMenu(): void {
  mode = 'menu';
  resetBoard();
  resetProfessor();
  document.getElementById('menu')!.hidden = true;
  bus.emit('menuClose');
  bus.emit('hud');
}

function render(): void {
  const el = document.getElementById('menu')!;
  if (mode === 'board') {
    // 依頼の掲示板（設計レビュー44）
    el.innerHTML = `
      <button class="close-x" data-close aria-label="閉じる">✕</button>
      <h2>依頼の掲示板</h2>
      <div id="menu-body">${boardBody()}</div>`;
    el.querySelector('[data-close]')!.addEventListener('click', closeMenu);
    bindBoard(el, render);
    return;
  }
  if (mode === 'professor') {
    // 教授の部屋：転生・クラスチェンジ・昇進試験（v0.3.0）
    el.innerHTML = `
      <button class="close-x" data-close aria-label="閉じる">✕</button>
      <h2>教授の部屋</h2>
      <div id="menu-body">${professorBody()}</div>`;
    el.querySelector('[data-close]')!.addEventListener('click', closeMenu);
    bindProfessor(el, render);
    return;
  }
  if (mode === 'dream') {
    // 当直室のベッド・夢の中の目覚まし時計（v0.3.1）
    el.innerHTML = `
      <button class="close-x" data-close aria-label="閉じる">✕</button>
      <h2>${store.dreamFloor > 0 ? '目覚まし時計' : '当直室のベッド'}</h2>
      <div id="menu-body">${dreamBody()}</div>`;
    el.querySelector('[data-close]')!.addEventListener('click', closeMenu);
    bindDream(el, closeMenu);
    return;
  }
  if (mode !== 'menu') {
    el.innerHTML = `
      <button class="close-x" data-close aria-label="閉じる">✕</button>
      <h2>${mode === 'shop' ? '医療材料室' : mode === 'smith' ? '器械の手入れ' : esc(TRADERS.find((t) => t.id === trader)!.name)}</h2>
      <div class="card"><div class="stat"><span>研究費</span><span class="v">${fmtNum(ear().money)}</span></div></div>
      <div id="menu-body">${mode === 'shop' ? shopBody() : mode === 'smith' ? smithBody() : exchangeBody()}</div>`;
    el.querySelector('[data-close]')!.addEventListener('click', closeMenu);
    bindShop(el);
    return;
  }
  // 試遊モードのときだけ「試遊」のタブ（v0.11.0：設計レビュー136 P2）
  if (tab === 'playtest' && !playtestOn()) tab = 'status';
  const tabs = (playtestOn() ? [...TABS, ['playtest', '試遊'] as [Tab, string]] : TABS).map(([k, label]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${label}</button>`).join('');
  el.innerHTML = `
    <button class="close-x" data-close aria-label="閉じる">✕</button>
    <h2>メニュー</h2>
    <div class="tabs">${tabs}</div>
    <div id="menu-body">${body()}</div>`;
  el.querySelector('[data-close]')!.addEventListener('click', closeMenu);
  el.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) =>
    b.addEventListener('click', () => {
      tab = b.dataset.tab as Tab;
      render();
    }),
  );
  bind(el);
}

function body(): string {
  const e = ear();
  const d = derived();
  const s = store.data!.series;
  switch (tab) {
    case 'status': {
      const need = e.level >= LEVEL_CAP ? '—' : String(expToNext(e.level, rebirths()));
      const petBonus = companionBonus(e.companions, e.party, e.petsOut, petStowedRate());
      const stats = STAT_KEYS.map(
        (k) => `<div class="stat"><span>${STAT_LABELS[k].name}</span><span class="note">${STAT_LABELS[k].desc}</span>
          <span class="v">${fmtNum(e.stats[k])}${petBonus[k] ? `<span class="pet-bonus">（＋${petBonus[k]}）</span>` : ''}</span>
          <button class="mini" data-alloc="${k}" ${e.statPoints > 0 ? '' : 'disabled'}>＋</button></div>`,
      ).join('');
      const p = s.proficiency;
      const prof: [string, number][] = [
        ['解剖学', p.anatomy], ['疾患理解', p.disease], ['診断技術', p.diagnosis],
        ['手術技術', p.surgery], ['器具操作', p.instrument], ['判断力', p.judgement],
      ];
      return `
        <div class="card">
          <div class="row"><b style="font-size:18px">${esc(s.name)}</b><span class="spacer"></span><span>${esc(s.titles[0] ?? '')}</span></div>
          <div class="stat"><span>診療科</span><span class="v">${esc(DEPT_NAMES[store.data!.series.dept ?? 'ent'])}</span></div>
          <div class="stat"><span>クラス</span><span class="v">${esc(curClass().name)}${rebirths() > 0 ? `（転生 ${rebirths()} 回）` : ''}</span></div>
          <div class="stat"><span>レベル</span><span class="v">${e.level} / ${LEVEL_CAP}</span></div>
          <div class="stat"><span>研究費</span><span class="v">${fmtNum(e.money)}</span></div>
          <div class="stat"><span>経験値</span><span class="v">${fmtNum(e.exp)} / ${need === '—' ? need : fmtNum(Number(need))}</span></div>
          <div class="stat"><span>HP</span><span class="v">${fmtNum(Math.ceil(e.hp))} / ${fmtNum(d.maxHp)}</span></div>
          <div class="stat"><span>攻撃</span><span class="v">${fmtNum(d.atk)}</span></div>
          <div class="stat"><span>攻撃の間隔</span><span class="v">${attackInterval(WEAPONS[e.equipment.weapon].cooldown, d.aspdMul).toFixed(2)}秒</span></div>
          <div class="stat"><span>処置ポイント</span><span class="v">${fmtNum(d.maxSp)}</span></div>
          <div class="stat"><span>防御</span><span class="v">${fmtNum(d.def)}</span></div>
          <div class="stat"><span>抵抗力</span><span class="v">${fmtNum(d.res)}</span></div>
          <div class="stat"><span>移動速度</span><span class="v">${Math.round(d.speed)}</span></div>
          <div class="stat"><span>クリティカル率</span><span class="v">${Math.round(d.crit * 100)}%</span></div>
          <div class="stat"><span>命中補正・回避</span><span class="v">+${(d.hitBonus * 100).toFixed(1)}%・${(d.evade * 100).toFixed(1)}%</span></div>
          <div class="stat"><span>明かりの広さ</span><span class="v">${lightRadius(e.stats.luk, equipmentLight(e.equipment, gearLight))}</span></div>
        </div>
        <h3>ステータス配分（残り ${fmtNum(e.statPoints)} ポイント）</h3>
        <div class="row wrap alloc-step">1回に振る数：${[1, 10, 100, 0].map((n) => `<button class="mini ${allocStep === n ? 'on' : ''}" data-alloc-step="${n}">${n === 0 ? '全部' : n}</button>`).join('')}</div>
        <div class="card">${stats}</div>
        <h3>医学的習熟度</h3>
        <div class="card">${prof.map(([n, v]) => `<div class="stat"><span>${n}</span><span class="v">${v}</span></div>`).join('')}
          <p class="note">ゲーム内の能力値です。現実の医師の能力を評価するものではありません。v0.1 では「解剖学」のみ、新しい部位への到達で上がります。</p>
        </div>
        ${e.flags.gameClear ? '<button class="pbtn wide" data-replay-ending>エンディングをもう一度見る</button>' : ''}`;
    }
    case 'equip': {
      const ws = e.ownedWeapons.map((id) => {
        const w = WEAPONS[id];
        const on = e.equipment.weapon === id;
        return `<div class="card ${on ? 'selected' : ''}">
          <div class="row">${itemIco(id)}<b>${esc(w.name)}${(e.weaponPlus[id] ?? 0) > 0 ? ` ＋${e.weaponPlus[id]}` : ''}</b><span class="spacer"></span>
            ${on ? '<span style="color:var(--accent)">装備中</span>' : `<button class="mini" data-equip="${id}">装備する</button>`}</div>
          <p>ゲーム効果：${esc(w.gameEffect)}</p>
          <p>特殊技「${esc(w.special.name)}」：${esc(w.special.desc)}（再使用 ${w.special.cooldown}秒）</p>
          <p>医学的背景：${esc(w.motif)}</p>
          <p class="note">ゲーム上の効果は実際の器具の性能を表すものではありません。</p>
        </div>`;
      }).join('');
      // 防具・アクセサリー（設計レビュー24）
      const gearCard = (id: string) => {
        const g = GEARS[id];
        const on = e.equipment.armor === id || e.equipment.acc1 === id || e.equipment.acc2 === id;
        return `<div class="card ${on ? 'selected' : ''}">
          <div class="row">${itemIco(id)}<b>${esc(g.name)}${g.slot === 'armor' && (e.armorPlus[id] ?? 0) > 0 ? ` ＋${e.armorPlus[id]}` : ''}</b><span class="spacer"></span>
            ${on ? `<button class="mini" data-unequip-gear="${id}">外す</button>` : `<button class="mini" data-equip-gear="${id}">装備する</button>`}</div>
          <p>ゲーム効果：${esc(g.desc)}</p>
          ${g.slot === 'acc' ? accLine(id) : ''}
          <p>モチーフ：${esc(g.motif)}</p>
        </div>`;
      };
      const armors = e.ownedGear.filter((id) => GEARS[id]?.slot === 'armor');
      const accs = e.ownedGear.filter((id) => GEARS[id]?.slot === 'acc');
      return `<h3>武器</h3>${ws}
        <h3>防具（1つ）</h3>${armors.length ? armors.map(gearCard).join('') : '<div class="card"><p>持っていない。器械室（医療材料室）で買える。</p></div>'}
        <h3>アクセサリー（2つまで）</h3>${accs.length ? accs.map(gearCard).join('') : '<div class="card"><p>持っていない。器械室で買えるほか、敵がまれに落とす。</p></div>'}
        <p class="note">ゲーム上の効果は演出で、実際の器具・材料の性能を表すものではありません。</p>`;
    }
    case 'magic': {
      // 魔法（設計レビュー37）：覚えた魔法を枠1〜3にセットする
      const slotLine = e.magicSlots
        .map((id, i) => `<div class="stat"><span>枠${i + 1}</span><span class="v">${id ? esc(SPELLS[id].name) : '—'}</span></div>`)
        .join('');
      const cards = SPELL_IDS.map((id) => {
        const sp = SPELLS[id];
        const known = e.skills.includes(id);
        const btns = known
          ? `<div class="slot-btns">${Array.from({ length: SLOT_COUNT }, (_, i) =>
              `<button class="mini ${e.magicSlots[i] === id ? 'on' : ''}" data-slot="${i}" data-spell="${id}">枠${i + 1}</button>`).join('')}</div>`
          : '';
        return `<div class="card ${known ? '' : 'locked'}">
          <div class="row"><b>${esc(sp.name)}</b><span class="spacer"></span><span>${known ? `処置ポイント ${sp.cost}・待ち ${sp.cooldown}秒` : '未習得'}</span></div>
          ${known ? `<p>ゲーム効果：${esc(sp.desc)}</p>
          <p>モチーフ：${esc(sp.motif)}</p>
          ` : `<p>覚え方：${esc(sp.learn)}</p>`}
          ${btns}</div>`;
      }).join('');
      return `<div class="card">
          <div class="stat"><span>処置ポイント</span><span class="v">${fmtNum(Math.floor(e.sp))} / ${fmtNum(d.maxSp)}</span></div>
          <div class="stat"><span>回復</span><span class="v">毎秒 ${spRegen(d.mag).toFixed(1)}</span></div>
          ${slotLine}</div>
        <p class="note">枠のボタンを押すとセットします。同じ枠をもう一度押すと外します。魔法は右下の丸いボタンで使います（PC：1・2・3キー）。</p>
        ${cards}
        <p class="note">ゲーム上の効果は演出で、実際の器具の性能を表すものではありません。</p>`;
    }
    case 'party': {
      // 仲間（設計レビュー39 第2部）
      const cards = COMPANION_KINDS.map((kind) => {
        const def = COMPANIONS[kind];
        const c = e.companions.find((v) => v.kind === kind);
        if (!c) {
          return `<div class="card locked"><div class="row"><b>？？？</b></div><p>${esc(def.how)}</p></div>`;
        }
        const on = e.party.includes(kind);
        const cap = petLevelCap(c);
        const need = c.level >= cap ? '—' : fmtNum(petExpToNext(c.level));
        return `<div class="card ${on ? 'selected' : ''}">
          <div class="row"><img class="pet-ico" src="${companionIconURL(kind)}" alt=""><b>${esc(def.name)}</b><span class="spacer"></span>
            <button class="mini" data-party="${kind}" ${!on && e.party.length >= PARTY_SIZE ? 'disabled' : ''}>${on ? '外す' : '連れて行く'}</button></div>
          <p>Lv${c.level} / ${cap}（経験値 ${fmtNum(c.exp)} / ${need}）　研究 ${researchOf(c)}/${NO_RESEARCH.includes(kind) ? 1 : RESEARCH_MAX}</p>
          <p>得意：${STAT_LABELS[def.stat].name}　連れていると ＋${companionPoints(c.level)}${on && !e.petsOut.includes(kind) ? '（しまっている間は減る）' : ''}</p>
          <p>戦い方：${esc(petTypeLabel(kind))}／${esc(PET_BEHAVIOR[kind].styleName)}</p>
          ${skillLines(c, on)}
          <p>${c.down ? '<b class="warn">倒れている</b>　' : ''}体力 ${fmtNum(petHpOf(c))} / ${fmtNum(petMaxHpOf(c))}　攻撃 ${fmtNum(petDerivedOf(c).atk)}（${isRanged(kind) ? STAT_LABELS.mag.name : STAT_LABELS.str.name}で決まる）</p>
          <p class="pet-stats">${STAT_KEYS.map((k) => `${STAT_LABELS[k].name} ${ensurePetStats(c)[k]}`).join('　')}</p>
        </div>`;
      }).join('');
      if (partyView === 'note') return researchNoteBody();
      return `<div class="row party-view"><button class="mini on" data-party-view="list">仲間</button><button class="mini" data-party-view="note">研究ノート</button></div>
        <div class="card">
          <div class="stat"><span>連れて歩く</span><span class="v">${e.party.length} / ${PARTY_SIZE}</span></div>
          <div class="stat"><span>仲間</span><span class="v">${e.companions.length} / ${COMPANION_KINDS.length}</span></div></div>
        <p class="note">連れている仲間（3匹まで）は、左下のアイコンで出す・しまうを切り替えられます。出している仲間は自分の範囲で敵を倒しに行き、主人公と同じだけ経験値を得て、得意の能力値を上げてくれます（Lv100 まではレベル÷2、切り上げ。そこから先は5レベルごとに＋1。同じ得意を3匹で1.5倍）。同じ種類がまた仲間になると研究が進み、レベルの上限が上がります（100＋研究数÷2）。しまっている仲間に入る経験値・能力値は ${Math.round(petStowedRate() * 100)}% です。</p>
        ${cards}
        <p class="note">病の精が仲間になるのはゲームの演出です。病原体や病気が人の役に立つという意味ではありません。</p>`;
    }
    case 'quest':
      return questTabBody();
    case 'items': {
      const list = e.inventory.filter((i) => i.n > 0);
      const items = list.length === 0 ? '<div class="card"><p>道具を持っていない。</p></div>' : list.map((i) => {
        const it = ITEMS[i.id];
        const cap = itemCapOf(i.id);
        // 仲間に使う道具（v0.2.14 設計レビュー54）：対象の仲間ごとにボタン
        let btns = `<button class="mini" data-use="${i.id}">使う</button>`;
        if (it?.pet === 'snack') btns = `<button class="mini" data-pet-use="${i.id}">使う</button>`;
        else if (it?.special === 'respec') btns = `<button class="mini" data-respec-use="${i.id}">使う</button>`;
        else if (it?.special === 'key') btns = `<span class="note">大切な物</span>`;
        else if (it?.pet) {
          const targets = e.companions.filter((c) => (it.pet === 'bell' ? c.down : e.party.includes(c.kind)));
          btns = targets.length === 0 ? `<span class="note">${it.pet === 'bell' ? '倒れた仲間はいない' : '連れている仲間に使えます'}</span>`
            : targets.map((c) => `<button class="mini" data-pet-use="${i.id}:${c.kind}">${esc(COMPANIONS[c.kind].name)}</button>`).join('');
        }
        return `<div class="card"><div class="row">${itemIco(i.id)}<b>${esc(it?.name ?? i.id)}</b><span>×${i.n}${cap < Infinity ? `／${cap}` : ''}</span><span class="spacer"></span></div>
          <div class="row wrap">${btns}</div><p>${esc(it?.desc ?? '')}</p></div>`;
      }).join('');
      // 素材（設計レビュー31）
      const mats = Object.values(MATERIALS).filter((m) => (e.materials[m.id] ?? 0) > 0);
      const matHtml = mats.length === 0 ? '<div class="card"><p>素材を持っていない。敵を倒すと落とすことがある。</p></div>'
        : `<div class="card">${mats.map((m) => `<div class="stat"><span>${icon(m.id)}${esc(m.name)}</span><span class="note">${esc(m.desc)}</span><span class="v">${fmtNum(e.materials[m.id])}</span></div>`).join('')}</div>`;
      return `<h3>道具</h3>${items}<h3>素材</h3>${matHtml}<p class="note">素材は「薬剤部の調合師」（集落の右下）などの NPC が交換してくれる。集落の左下の長老は、素材を研究費に換えてくれる。絵は演出で、菌の実際の形ではありません。</p>`;
    }
    case 'save': {
      const when = new Date(store.data!.savedAt).toLocaleString('ja-JP');
      const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone;
      return `
        <button class="pbtn primary wide" data-save>今すぐセーブ</button>
        <p class="note">最後のセーブ：${esc(when)}。診療所の机に触れたとき・30秒ごと・アプリを閉じたときにも自動でセーブします。</p>
        ${standalone ? '' : `<div class="card"><p><b>データを消えにくくするには</b><br>Safari の共有ボタン →「ホーム画面に追加」から起動してください。Safari で 7 日間遊ばないと、データが消えることがあります。</p>
          <p class="note">※ホーム画面版と Safari 版では、データが別々になる場合があります。移すときは下のセーブコードを使ってください。</p></div>`}
        <h3>セーブコード（機種変更・データ移行用）</h3>
        <button class="pbtn wide" data-export>セーブコードを表示</button>
        <div id="export-area" hidden>
          <textarea id="export-text" readonly></textarea>
          <button class="pbtn wide" data-copy>コピー</button>
        </div>
        <h3>セーブコードから読み込む</h3>
        <textarea id="import-text" placeholder="JQ1. で始まるコードを貼り付け"></textarea>
        <button class="pbtn wide" data-import style="margin-top:8px">読み込む（現在のデータは上書き）</button>`;
    }
    case 'settings': {
      const m = e.settings.controlMode;
      return `
        <h3>操作方式（試遊で比べてください）</h3>
        <div class="card ${m === 'A' ? 'selected' : ''}" data-mode="A">
          <b>A：自動攻撃</b><p>近くの敵に自動で攻撃します。移動に集中できます。</p></div>
        <div class="card ${m === 'C' ? 'selected' : ''}" data-mode="C">
          <b>C：攻撃ボタン</b><p>「攻撃」ボタンを押している間だけ攻撃します。</p></div>
        <h3>この版について</h3>
        <div class="card">
          <p>耳鼻科クエスト 試遊版 ${GAME_VERSION}</p>
          <p class="note">ドット絵・プログラムはすべて自作です（外部素材なし）。</p>
          <p class="note">このゲームは医師の監修を受けていません。医学的な説明は公開されている資料の要約で、正確さを保証するものではありません。診察や治療の判断には使わないでください。ゲームの中の効果は演出です。</p>
          <p class="note">PC：WASD/矢印で移動、J 攻撃、K 特殊、L 持替、I 道具、1・2・3 魔法</p>
        </div>`;
    }
    case 'playtest': {
      // 試遊（v0.11.0：設計レビュー136）
      let hasBackup = false;
      try {
        hasBackup = !!localStorage.getItem(PLAYTEST_BACKUP_KEY);
      } catch {
        /* 使えない環境 */
      }
      const rows = CHAPTERS.map(
        (c, i) => `<button class="pbtn wide" data-pt-ch="${i}" style="margin-bottom:6px;text-align:left">${esc(c.label)}<span style="float:right;opacity:.8">推奨 Lv${c.level}</span></button>`,
      ).join('');
      return `
        <h3>試遊</h3>
        <div class="card"><p class="note">試遊のための機能です。章へ移ると、セーブデータが書き換わります。最初に章へ移る前のデータは別に残すので、下の「試遊前のデータに戻す」でいつでも戻せます。</p>
          <label style="display:block;margin-top:6px"><input type="checkbox" data-pt-rec ${ptRecommended ? 'checked' : ''}> レベル・能力・装備・魔法・おにぎりも推奨にする</label></div>
        <h3>章の始まりへ移る</h3>
        <p class="note">前の章までをクリアした状態にし、その章から後の記録を消します。押すと確かめるので、もう一度押してください。</p>
        ${rows}
        <h3>便利なボタン</h3>
        <button class="pbtn wide" data-pt-heal>全回復</button>
        <button class="pbtn wide" data-pt-money>研究費 +10000</button>
        <button class="pbtn wide" data-pt-onig>おにぎり（上）+5</button>
        <h3>試遊前のデータ</h3>
        <p class="note">${hasBackup ? '試遊前のデータを残しています。' : 'まだ残していません（最初に章へ移るときに残します）。'}</p>
        <button class="pbtn wide" data-pt-restore ${hasBackup ? '' : 'disabled'}>試遊前のデータに戻す</button>
        <button class="pbtn wide" data-pt-forget ${hasBackup ? '' : 'disabled'}>試遊前のデータを消す</button>`;
    }
  }
}

/** 試遊：推奨の強さにするか（v0.11.0） */
let ptRecommended = true;

/** 書き換えたデータを保存して、読み込み直す（自動保存で上書きしない） */
async function saveAndReload(data: SaveData): Promise<void> {
  reloadGuard.on = true;
  await writeSave(data);
  location.reload();
}

function bindPlaytest(el: HTMLElement): void {
  let confirmAt = 0;
  let confirmKey = '';
  const confirm = (key: string, btn: HTMLButtonElement, msg: string): boolean => {
    if (confirmKey === key && performance.now() - confirmAt < 4000) return true;
    confirmKey = key;
    confirmAt = performance.now();
    btn.textContent = msg;
    return false;
  };
  el.querySelector<HTMLInputElement>('[data-pt-rec]')?.addEventListener('change', (ev) => {
    ptRecommended = (ev.currentTarget as HTMLInputElement).checked;
  });
  el.querySelectorAll<HTMLButtonElement>('[data-pt-ch]').forEach((b) =>
    b.addEventListener('click', async () => {
      const i = Number(b.dataset.ptCh);
      if (!confirm(`ch${i}`, b, `「${CHAPTERS[i].label}」へ移ります。もう一度押して確定`)) return;
      const data = store.data!;
      try {
        if (!localStorage.getItem(PLAYTEST_BACKUP_KEY)) localStorage.setItem(PLAYTEST_BACKUP_KEY, JSON.stringify(data));
      } catch {
        toast('試遊前のデータを残せませんでした（端末の保存の空きを確かめてください）', 'warn');
        return;
      }
      const e = ear();
      applyChapterFlags(e.flags, i);
      if (ptRecommended) applyRecommended(e, i);
      const pos = chapterPosition(i);
      e.position = { map: 'ear-a01', x: pos.x, y: pos.y };
      const d = derived();
      e.hp = d.maxHp;
      e.sp = d.maxSp;
      await saveAndReload(data);
    }),
  );
  el.querySelector('[data-pt-heal]')?.addEventListener('click', () => {
    const e = ear();
    const d = derived();
    e.hp = d.maxHp;
    e.sp = d.maxSp;
    bus.emit('hud');
    toast('全回復しました', 'good');
  });
  el.querySelector('[data-pt-money]')?.addEventListener('click', () => {
    ear().money += 10000;
    bus.emit('hud');
    render();
  });
  el.querySelector('[data-pt-onig]')?.addEventListener('click', () => {
    const inv = ear().inventory;
    const it = inv.find((v) => v.id === 'i_onigiri_plus');
    if (it) it.n += 5;
    else inv.push({ id: 'i_onigiri_plus', n: 5 });
    bus.emit('hud');
    toast('おにぎり（上）を5個足しました', 'good');
  });
  el.querySelector<HTMLButtonElement>('[data-pt-restore]')?.addEventListener('click', async (ev) => {
    const btn = ev.currentTarget as HTMLButtonElement;
    if (!confirm('restore', btn, '試遊前のデータに戻します。もう一度押して確定')) return;
    let data: SaveData;
    try {
      data = migrate(JSON.parse(localStorage.getItem(PLAYTEST_BACKUP_KEY) ?? 'null'));
    } catch {
      toast('試遊前のデータを読めませんでした', 'warn');
      return;
    }
    await saveAndReload(data);
  });
  el.querySelector<HTMLButtonElement>('[data-pt-forget]')?.addEventListener('click', (ev) => {
    const btn = ev.currentTarget as HTMLButtonElement;
    if (!confirm('forget', btn, '試遊前のデータを消します（戻せなくなります）。もう一度押して確定')) return;
    try {
      localStorage.removeItem(PLAYTEST_BACKUP_KEY);
    } catch {
      /* 使えない環境 */
    }
    render();
  });
}

function bind(el: HTMLElement): void {
  bindPlaytest(el); // 試遊（v0.11.0）
  el.querySelectorAll<HTMLButtonElement>('[data-alloc-step]').forEach((b) =>
    b.addEventListener('click', () => {
      allocStep = Number(b.dataset.allocStep);
      render();
    }),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-alloc]').forEach((b) =>
    b.addEventListener('click', () => {
      const e = ear();
      const before = derived().maxHp;
      if (allocate(e, b.dataset.alloc as never, allocStep === 0 ? e.statPoints : allocStep)) {
        // 体力を上げた分だけ現在HPも増やす
        e.hp += derived().maxHp - before;
        render();
        bus.emit('hud');
      }
    }),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-equip]').forEach((b) =>
    b.addEventListener('click', () => {
      ear().equipment.weapon = b.dataset.equip!;
      render();
      bus.emit('hud');
    }),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-equip-gear]').forEach((b) =>
    b.addEventListener('click', () => {
      const e = ear();
      const id = b.dataset.equipGear!;
      if (GEARS[id].slot === 'armor') e.equipment.armor = id;
      else if (!e.equipment.acc1) e.equipment.acc1 = id;
      else if (!e.equipment.acc2) e.equipment.acc2 = id;
      else {
        toast('アクセサリーは2つまで。どれかを外してください', 'warn');
        return;
      }
      afterGearChange();
    }),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-unequip-gear]').forEach((b) =>
    b.addEventListener('click', () => {
      const eq = ear().equipment;
      const id = b.dataset.unequipGear!;
      if (eq.armor === id) eq.armor = null;
      if (eq.acc1 === id) eq.acc1 = null;
      if (eq.acc2 === id) eq.acc2 = null;
      afterGearChange();
    }),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-party-view]').forEach((b) =>
    b.addEventListener('click', () => {
      partyView = b.dataset.partyView as 'list' | 'note';
      render();
    }),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-party]').forEach((b) =>
    b.addEventListener('click', () => {
      const e = ear();
      toggleParty(e.companions, e.party, b.dataset.party as CompanionKind, e.petsOut);
      render();
      bus.emit('hud');
    }),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-slot]').forEach((b) =>
    b.addEventListener('click', () => {
      setSlot(ear().magicSlots, Number(b.dataset.slot), b.dataset.spell as SpellId);
      render();
      bus.emit('hud');
    }),
  );
  // 白紙の研修計画書：振った能力値をすべてポイントに戻す（v0.3.0）
  el.querySelector<HTMLButtonElement>('[data-respec-use]')?.addEventListener('click', () => {
    const e = ear();
    if (itemCount('i_plan') <= 0) return;
    if (STAT_KEYS.every((k) => e.stats[k] === 0)) {
      toast('まだ能力値を振っていない', 'warn');
      return;
    }
    resetAllocation(e);
    addItem('i_plan', -1);
    e.hp = Math.min(e.hp, derived().maxHp);
    toast(`能力値をポイントに戻した（残り ${fmtNum(e.statPoints)} ポイント）。「ステータス」で振り直せます`, 'good');
    bus.emit('hud');
    render();
  });
  // 仲間に使う道具（v0.2.14）
  el.querySelectorAll<HTMLButtonElement>('[data-pet-use]').forEach((b) =>
    b.addEventListener('click', () => {
      const [id, kind] = b.dataset.petUse!.split(':');
      const e = ear();
      if (itemCount(id) <= 0) return;
      const c = kind ? e.companions.find((v) => v.kind === kind) : undefined;
      let used = false;
      let msg = '';
      if (ITEMS[id].pet === 'snack') {
        const n = feedSnack(e.companions, e.party);
        used = n > 0;
        msg = used ? `仲間${n}匹の体力が戻った` : '体力の減った仲間がいない';
      } else if (ITEMS[id].pet === 'bell' && c) {
        used = ringBell(c);
        msg = used ? `${COMPANIONS[c.kind].name}が目を覚ました！` : '倒れていない';
      } else if (ITEMS[id].pet === 'book' && c) {
        const k = bookStat(id);
        if (k) {
          useBook(c, k);
          used = true;
          msg = `${COMPANIONS[c.kind].name}の${STAT_LABELS[k].name}が上がった（${ensurePetStats(c)[k]}）`;
        }
      }
      if (used) addItem(id, -1);
      toast(msg, used ? 'good' : 'warn');
      bus.emit('hud');
      render();
    }),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-use]').forEach((b) =>
    b.addEventListener('click', () => {
      bus.emit('useItem', { id: b.dataset.use! });
      render();
    }),
  );
  // エンディングをもう一度見る（v0.9.3：設計レビュー130 G4）。メニューを閉じてから出す
  el.querySelector('[data-replay-ending]')?.addEventListener('click', () => {
    closeMenu();
    bus.emit('replayEnding');
  });
  el.querySelector('[data-save]')?.addEventListener('click', async () => {
    await saveFn();
    render();
    toast('セーブしました', 'good');
  });
  el.querySelector('[data-export]')?.addEventListener('click', async () => {
    await saveFn();
    const area = el.querySelector<HTMLElement>('#export-area')!;
    const txt = el.querySelector<HTMLTextAreaElement>('#export-text')!;
    txt.value = encodeSaveCode(store.data!);
    area.hidden = false;
  });
  el.querySelector('[data-copy]')?.addEventListener('click', async () => {
    const txt = el.querySelector<HTMLTextAreaElement>('#export-text')!;
    try {
      await navigator.clipboard.writeText(txt.value);
      toast('コピーしました', 'good');
    } catch {
      txt.select();
      toast('自動コピーできませんでした。長押しでコピーしてください', 'warn');
    }
  });
  let confirmAt = 0;
  el.querySelector<HTMLButtonElement>('[data-import]')?.addEventListener('click', async (ev) => {
    const btn = ev.currentTarget as HTMLButtonElement;
    const code = el.querySelector<HTMLTextAreaElement>('#import-text')!.value;
    let data;
    try {
      data = decodeSaveCode(code);
    } catch (err) {
      toast((err as Error).message, 'warn');
      return;
    }
    if (performance.now() - confirmAt > 4000) {
      confirmAt = performance.now();
      btn.textContent = `「${data.series.name} Lv${data.apps.ear.level}」で上書きします。もう一度押して確定`;
      return;
    }
    reloadGuard.on = true; // 読み込み直す直前の自動保存で、読み込んだデータを上書きしない（v0.11.0）
    await writeSave(data);
    location.reload();
  });
  el.querySelectorAll<HTMLElement>('[data-mode]').forEach((c) =>
    c.addEventListener('click', () => {
      ear().settings.controlMode = c.dataset.mode as 'A' | 'C';
      render();
      bus.emit('hud');
    }),
  );
}

// ---------------- 医療材料室・器械の手入れ（設計レビュー24 F2・F3） ----------------

/** 装備を変えたあと：最大HPが減ったら現在HPも収める */
function afterGearChange(): void {
  const e = ear();
  e.hp = Math.min(e.hp, derived().maxHp);
  render();
  bus.emit('hud');
}

function shopBody(): string {
  const e = ear();
  const gears = Object.values(GEARS).filter((g) => g.price !== undefined);
  const cards = gears.map((g) => {
    const owned = e.ownedGear.includes(g.id);
    return `<div class="card"><div class="row">${itemIco(g.id)}<b>${esc(g.name)}</b><span class="spacer"></span>
      ${owned ? '<span class="note">持っている</span>' : `<span>${g.price}</span><button class="mini" data-buy-gear="${g.id}" ${e.money >= g.price! ? '' : 'disabled'}>買う</button>`}</div>
      <p>${g.slot === 'armor' ? '防具' : 'アクセサリー'}｜${esc(g.desc)}｜モチーフ：${esc(g.motif)}</p></div>`;
  }).join('');
  const items = Object.values(ITEMS).filter((i) => i.price !== undefined).map((i) => {
    const n = e.inventory.find((x) => x.id === i.id)?.n ?? 0;
    return `<div class="card"><div class="row">${itemIco(i.id)}<b>${esc(i.name)}</b><span>×${n}</span><span class="spacer"></span>
      <span>${i.price}</span><button class="mini" data-buy-item="${i.id}" ${e.money >= i.price! && itemRoomOf(i.id) > 0 ? '' : 'disabled'}>${itemRoomOf(i.id) > 0 ? '買う' : '持てない'}</button></div>
      <p>${esc(i.desc)}</p></div>`;
  }).join('');
  return `<h3>装備</h3>${cards}<h3>道具</h3>${items}
    <p class="note">買った装備は、メニューの「装備」で付けてください。ゲーム上の効果は演出です。</p>`;
}

/** アクセサリーのレベルの1行（v0.2.8：設計レビュー41 R6） */
function accLine(id: string): string {
  const a = ear().accLv[id] ?? { level: 1, exp: 0 };
  const next = a.level >= ACC_LV_MAX ? '最大' : `次まで ${fmtNum(accExpToNext(a.level) - a.exp)}`;
  return `<p>Lv${a.level}（効果 ×${accMul(a.level).toFixed(1)}・${next}）　着けていると経験値でレベルが上がる</p>`;
}

function smithBody(): string {
  const e = ear();
  // 強化の1枚：研究費と素材（v0.2.8：設計レビュー41 R5）
  const card = (name: string, now: number, mat: string, attr: string, effect: string, id: string) => {
    const max = now >= PLUS_MAX;
    const cost = plusCost(now + 1);
    const need = plusMatCost(now + 1);
    const have = e.materials[mat] ?? 0;
    const ok = e.money >= cost && have >= need;
    return `<div class="card"><div class="row">${itemIco(id)}<b>${esc(name)} ＋${now}</b><span class="spacer"></span>
      ${max ? '<span class="note">最大まで強化済み</span>' : `<button class="mini" ${attr} ${ok ? '' : 'disabled'}>＋${now + 1} に強化</button>`}</div>
      ${max ? '' : `<p class="cost">研究費 ${fmtNum(cost)}（所持 ${fmtNum(e.money)}）・${icon(mat)}${esc(MATERIALS[mat].name)} ${need}（所持 ${have}）</p>`}
      <p>${effect}（最大 ＋${PLUS_MAX}）</p></div>`;
  };
  const weapons = e.ownedWeapons.map((id) =>
    card(WEAPONS[id].name, e.weaponPlus[id] ?? 0, WEAPON_PLUS_MAT, `data-enhance="${id}"`, `強化1段ごとに攻撃＋${PLUS_ATK}`, id)).join('');
  const armors = e.ownedGear.filter((id) => GEARS[id]?.slot === 'armor').map((id) =>
    card(GEARS[id].name, e.armorPlus[id] ?? 0, ARMOR_PLUS_MAT, `data-enhance-armor="${id}"`, `強化1段ごとに防御＋${armorPlusDef(GEARS[id].def ?? 0)}`, id)).join('');
  return `<p>教授「器械の手入れは医者の基本だ。研究費と素材をかければ、そのぶん良くなる」</p>
    <h3>武器</h3>${weapons}
    <h3>防具</h3>${armors || '<div class="card"><p>持っていない。器械室（医療材料室）で買える。</p></div>'}`;
}

function bindShop(el: HTMLElement): void {
  el.querySelectorAll<HTMLButtonElement>('[data-buy-gear]').forEach((b) =>
    b.addEventListener('click', () => {
      const g = GEARS[b.dataset.buyGear!];
      const err = buyGear(ear(), g);
      toast(err ?? `${g.name}を買った（メニューの「装備」で付けられます）`, err ? 'warn' : 'good');
      render();
    }),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-buy-item]').forEach((b) =>
    b.addEventListener('click', () => {
      const e = ear();
      const it = ITEMS[b.dataset.buyItem!];
      if (e.money < (it.price ?? Infinity) || itemRoomOf(it.id) <= 0) return;
      e.money -= it.price!;
      gainItem(it.id, 1);
      toast(`${it.name}を買った`, 'good');
      render();
      bus.emit('hud');
    }),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-sell]').forEach((b) =>
    b.addEventListener('click', () => {
      const e = ear();
      const id = b.dataset.sell!;
      const n = Math.min(Number(b.dataset.n), e.materials[id] ?? 0);
      if (n <= 0 || UNSELLABLE.includes(id)) return;
      e.materials[id] -= n;
      e.money += n * SELL_PRICE;
      toast(`${MATERIALS[id].name}×${n} を研究費${n * SELL_PRICE}に換えた`, 'good');
      render();
    }),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-exchange]').forEach((b) =>
    b.addEventListener('click', () => doExchange(b.dataset.exchange!)),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-enhance]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.dataset.enhance!;
      const err = enhanceWeapon(ear(), id);
      toast(err ?? `${WEAPONS[id].name}を ＋${ear().weaponPlus[id]} に強化した`, err ? 'warn' : 'good');
      render();
      bus.emit('hud');
    }),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-enhance-armor]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.dataset.enhanceArmor!;
      const err = enhanceArmor(ear(), id);
      toast(err ?? `${GEARS[id].name}を ＋${ear().armorPlus[id]} に強化した`, err ? 'warn' : 'good');
      render();
      bus.emit('hud');
    }),
  );
}

// ---------------- 薬剤部の調合師（設計レビュー31） ----------------

function costText(x: (typeof EXCHANGES)[number]): string {
  const e = ear();
  const parts = Object.entries(x.cost.mats).map(([id, n]) => {
    const have = e.materials[id] ?? 0;
    return `<span class="${have >= n ? '' : 'short'}">${icon(id)}${esc(MATERIALS[id].name)} ${have}/${n}</span>`;
  });
  if (x.cost.money > 0) parts.push(`<span class="${e.money >= x.cost.money ? '' : 'short'}">研究費 ${x.cost.money}</span>`);
  return parts.join('・');
}

/** 素材の小さな絵（設計レビュー34 N1） */
function icon(id: string): string {
  const url = materialIconURL(id);
  return url ? `<img class="mat-ico" src="${url}" alt="">` : '';
}

/** 道具・装備・交換品の絵（v0.2.15：設計レビュー56） */
function itemIco(id: string): string {
  const url = itemIconURL(id) || materialIconURL(id);
  return url ? `<img class="item-ico" src="${url}" alt="">` : '';
}

/** 交換品の絵：手に入るものが装備・道具なら、その絵 */
function exchangeIco(x: ExchangeDef): string {
  const g = x.gain;
  return itemIco(g.kind === 'gear' || g.kind === 'item' ? g.id : x.id);
}

function exchangeBody(): string {
  const e = ear();
  const t = TRADERS.find((v) => v.id === trader)!;
  const stock = EXCHANGES.filter((x) => t.stock.includes(x.id));
  const sell = t.sell ? sellBody() : '';
  const cards = stock.map((x) => {
    const block = exchangeBlock(e, x, (g) => e.ownedGear.includes(g), (sp) => e.skills.includes(sp), itemRoomOf);
    const used = e.exchangeCount[x.id] ?? 0;
    const limit = x.limit !== undefined ? `（あと ${Math.max(0, x.limit - used)} 回）` : '';
    return `<div class="card"><div class="row">${exchangeIco(x)}<b>${esc(x.name)}</b><span class="spacer"></span>
      <button class="mini" data-exchange="${x.id}" ${block ? 'disabled' : ''}>交換</button></div>
      <p>${esc(x.desc)}${limit}</p><p class="note cost">${costText(x)}</p></div>`;
  }).join('');
  return `<p>${esc(t.greeting)}</p>${cards}${sell}
    <p class="note">名前は医師の日常をモチーフにした演出です。実際の薬の効能を表すものではありません。交換できる回数の上限は、どの NPC でも共通です。</p>`;
}

/** 素材を研究費に換える（響きの民の長老。設計レビュー34 N3） */
function sellBody(): string {
  const e = ear();
  const mats = Object.values(MATERIALS).filter((m) => !UNSELLABLE.includes(m.id) && (e.materials[m.id] ?? 0) > 0);
  if (mats.length === 0) return '<div class="card"><p>換えられる素材を持っていない。</p></div>';
  return `<h3>素材を研究費に換える（1つ＝${SELL_PRICE}）</h3><div class="card">${mats.map((m) => {
    const n = e.materials[m.id];
    return `<div class="stat"><span>${icon(m.id)}${esc(m.name)} ×${n}</span><span class="spacer"></span>
      <button class="mini" data-sell="${m.id}" data-n="1">1つ</button>
      <button class="mini" data-sell="${m.id}" data-n="${n}">全部（${n * SELL_PRICE}）</button></div>`;
  }).join('')}</div>`;
}

function doExchange(id: string): void {
  const e = ear();
  const x = EXCHANGES.find((v) => v.id === id)!;
  const block = exchangeBlock(e, x, (g) => e.ownedGear.includes(g), (sp) => e.skills.includes(sp), itemRoomOf);
  if (block) {
    toast(block, 'warn');
    return;
  }
  payExchange(e, x);
  const g = x.gain;
  if (g.kind === 'statPoint') e.statPoints += 1;
  else if (g.kind === 'respec') resetAllocation(e);
  else if (g.kind === 'buff') addBuff(e.buffs, g.buff, g.sec);
  else if (g.kind === 'gear') e.ownedGear.push(g.id);
  else if (g.kind === 'spell') {
    learnSpell(e.skills, e.magicSlots, g.id);
    // ドリルを覚えたときの医学メモ（等級Aだけ：台帳 MED-INS-01・MED-DRL-01。v0.4.3）
    if (g.id === 'drill') bus.emit('dialog', {
      speaker: '医学メモ',
      lines: [
        '乳突削開には、手術用顕微鏡、ハイスピードドリル（カッティングバー・ダイヤモンドバー）、耳科用の器械が必要です。',
        '乳突削開術は、乳突蜂巣のあいだの薄い骨の壁を取り除いて、蜂巣を開く手術です。',
        '※魔法の効果は演出で、実際の器具の性能を表すものではありません。このゲームは医師の監修を受けていません。出典：StatPearls「Mastoidectomy」',
      ],
    });
  }
  else if (g.kind === 'item') gainItem(g.id, 1);
  e.hp = Math.min(e.hp, derived().maxHp);
  toast(
    g.kind === 'spell' ? `魔法「${SPELLS[g.id].name}」を覚えた！（メニューの「魔法」で枠を選べます）`
      : g.kind === 'bag' ? `${x.name}を手に入れた！ おにぎりを ${itemCapOf('i_onigiri')} 個まで持てる`
        : `${x.name}と交換した`,
    'good',
  );
  render();
  bus.emit('hud');
}
