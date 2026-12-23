// Bell: the guide's steps and timers whose time has come, logged on this device (localStorage
// madia.inbox), so one missed can be found later.
import { I18N, T } from './i18n.js';
import { openDialog } from './dialogs.js';
import { Lab } from './lab.js';
import { defineApi } from './boot.js';
import { growFrom } from './app/motion.js';

export const Inbox = {};

export function init() {
  const IKEY = 'madia.inbox';
  const MAX = 80, KEEP = 30 * 864e5;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const load = () => {
    let d = null; try { d = JSON.parse(localStorage.getItem(IKEY)); } catch {}
    d = d && typeof d === 'object' ? d : {};
    if (!Array.isArray(d.items)) d.items = [];
    // First time: start from now, so runs from before the bell existed don't flood it.
    d.items = d.items.filter((x) => x && (x.k === 'step' || x.k === 'timer'));   // up to 3.6 it also held news
    if (!Number.isFinite(d.cleared)) d.cleared = Date.now() - 864e5;
    return d;
  };
  let box = load();
  const save = () => { try { localStorage.setItem(IKEY, JSON.stringify(box)); } catch {} };
  const has = (id) => box.items.some((x) => x.id === id);

  // ---------- guide steps and timers that came due ----------
  function collect() {
    const runs = Lab.ready && Lab.runs ? Lab.runs() : [];
    const now = Date.now(), guideOpen = !!($('guide') && $('guide').open);
    let changed = false;
    for (const r of runs) {
      if (r.status !== 'running' || r.paused) continue;
      const seen = guideOpen && Lab.activeRun && Lab.activeRun() === r;   // watching it right now
      r.steps.forEach((st, i) => {
        const add = (id, k, at, title, body) => {
          if (at > now || at <= box.cleared || at < now - KEEP || has(id)) return;
          box.items.push({ id, k, at, title, body, run: r.id, i, read: seen || (k === 'step' && !!r.done[i]) });
          changed = true;
        };
        if (!Lab.foldReminder(r, i)) add(`${r.id}:s${i}`, 'step', st.t, st.title, r.title);
        const end = r.timerEnd && r.timerEnd[i];
        if (end) {
          const { min, label } = Lab.timerInfo(r, i);
          add(`${r.id}:t${i}:${end}`, 'timer', end, T('Tempo! {s}', { s: label ? T(label) : st.title }), T('Il timer di {m} min è finito.', { m: min }));
        }
      });
    }
    // A step marked done in the guide no longer needs attention.
    for (const x of box.items) if (!x.read && x.k === 'step' && stepDone(x)) { x.read = true; changed = true; }
    if (changed) tidy();
    return changed;
  }

  function tidy() {
    const now = Date.now();
    box.items = box.items.filter((x) => x.at > now - KEEP).sort((a, b) => b.at - a.at).slice(0, MAX);
    save();
  }

  // ---------- UI ----------
  const unread = () => box.items.filter((x) => !x.read).length;
  const ICON = {
    step: '<use href="#i-clock"/>',
    timer: '<use href="#i-timer"/>',
  };
  function when(t) {
    const d = new Date(t), now = new Date();
    const day = Math.round((new Date(now.toDateString()) - new Date(d.toDateString())) / 864e5);
    const hm = I18N.time(d);
    if (day === 0) return T('oggi alle {h}', { h: hm });
    if (day === 1) return T('ieri alle {h}', { h: hm });
    return d.toLocaleDateString(I18N.locale, { day: 'numeric', month: 'short' }) + ' · ' + hm;
  }
  function stepDone(x) {
    if (!Lab.ready || !Lab.runs) return false;
    const r = Lab.runs().find((y) => y.id === x.run);
    return !!(r && r.done && r.done[x.i]);
  }
  function paint() {
    const n = unread(), btn = $('bellBtn');
    if (btn) {
      const dot = btn.querySelector('.bell-n');
      dot.hidden = !n; dot.textContent = n > 9 ? '9+' : String(n);
      btn.setAttribute('aria-label', n ? T('Notifiche, {n} da leggere', { n }) : T('Notifiche'));
    }
    try { if (navigator.setAppBadge) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); } catch {}
    const list = $('inboxList');
    if (!list || !$('sheet-inbox').open) return;
    $('inRead').disabled = !n;
    $('inClear').disabled = !box.items.length;
    const run = Lab.activeRun();
    const pending = [], history = [];
    for (const x of box.items) {
      const current = run?.id === x.run && run.status === 'running';
      const target = current && x.k === 'timer' ? Lab.foldForTimer(run, x.i) : -1;
      const actionable = current && (x.k === 'step' ? !run.done[x.i] && !Lab.foldReminder(run, x.i)
        : x.k === 'timer' && run.timerEnd[x.i] === x.at && (target < 0 || !run.done[target]));
      (actionable ? pending : history).push(x);
    }
    const row = (x) => {
      const done = x.k === 'step' && stepDone(x);
      return `<button type="button" class="in-item${x.read ? '' : ' unread'} in-${x.k}" data-id="${esc(x.id)}">
        <svg class="in-ico" aria-hidden="true">${ICON[x.k]}</svg>
        <span class="in-txt"><b>${esc(x.title)}</b>${x.body ? `<span class="in-body">${esc(x.body)}</span>` : ''}
        <span class="in-when">${esc(when(x.at))}${done ? ' · ' + T('fatto') : ''}</span></span>
        ${x.read ? '' : `<span class="in-dot" aria-label="${T('da leggere')}"></span>`}</button>`;
    };
    const group = (title, items) => items.length ? `<h3 class="in-group">${T(title)}</h3>${items.map(row).join('')}` : '';
    list.innerHTML = box.items.length ? group('Da fare', pending) + group('Cronologia', history) : `<p class="in-empty">${T('Nessuna notifica. Qui ritrovi i passaggi della guida, anche quelli persi.')}</p>`;
  }

  function open() {
    collect();
    const menu = $('sheet-inbox'), btn = $('bellBtn');
    clearArm();
    if (!menu.open) openDialog(menu);
    paint();
    // Under the bell, but never past the left edge on a narrow phone.
    const r = btn.getBoundingClientRect(), w = menu.offsetWidth;
    menu.style.top = Math.round(r.bottom + 8) + 'px';
    menu.style.right = Math.max(8, Math.min(Math.round(window.innerWidth - r.right), window.innerWidth - w - 8)) + 'px';
    growFrom(menu, btn);
  }
  // "Svuota": first tap arms it, second tap within 3 s clears (no extra dialog for a small thing).
  let armT = 0;
  const clearArm = () => { clearTimeout(armT); const b = $('inClear'); if (b) { b.classList.remove('armed'); b.querySelector('span').textContent = T('Svuota'); } };

  function init() {
    const btn = $('bellBtn'), menu = $('sheet-inbox');
    if (!btn || !menu) return;
    btn.onclick = open;
    menu.addEventListener('click', (e) => { if (e.target === menu) menu.close(); });
    window.addEventListener('resize', () => { if (menu.open) open(); });
    $('inRead').onclick = () => { for (const x of box.items) x.read = true; save(); paint(); };
    $('inClear').onclick = () => {
      const b = $('inClear');
      if (!b.classList.contains('armed')) { b.classList.add('armed'); b.querySelector('span').textContent = T('Sicuro?'); armT = setTimeout(clearArm, 3000); return; }
      clearArm(); box.items = []; box.cleared = Date.now(); save(); paint();
    };
    $('inboxList').onclick = (e) => {
      const el = e.target.closest('.in-item'); if (!el) return;
      const x = box.items.find((y) => y.id === el.dataset.id); if (!x) return;
      x.read = true; save(); paint();
      const r = Lab.ready && Lab.activeRun && Lab.activeRun();
      if (r && r.id === x.run) { menu.close(); Lab.openGuide(); }
    };
    collect(); paint();
    setInterval(() => { if (document.visibilityState === 'visible' && collect()) paint(); }, 20000);
    window.addEventListener('madia:clock', () => { collect(); paint(); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { collect(); paint(); } });
  }
  defineApi(Inbox, { ready: true, open, refresh: () => { collect(); paint(); } });
  init();
}
