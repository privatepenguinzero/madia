// Header menu: a dropdown with language, appearance, units, clock.
import { I18N, T } from '../i18n.js';
import { Units } from '../format.js';
import { openDialog } from '../dialogs.js';
import { Theme } from '../theme.js';
import { VERSION } from '../version.js';
import { Backup } from '../backup.js';
import { Install } from '../install.js';
import { growFrom, wipe } from './motion.js';

export function init() {
  // Header menu: a dropdown under the menu button with language (inline list), appearance and backup.
  (() => {
    const menu = document.getElementById('sheet-menu'), btn = document.getElementById('menuBtn');
    const langBtn = document.getElementById('langBtn'), langs = document.getElementById('langList');
    const themes = document.getElementById('themeList');
    document.getElementById('langVal').textContent = (I18N.LANGS.find(([c]) => c === I18N.lang) || [, ''])[1];
    langs.innerHTML = I18N.LANGS.map(([c, n]) => `<button type="button" class="dd-opt" role="radio" data-v="${c}" aria-checked="${c === I18N.lang}">${n}</button>`).join('');
    langs.onclick = (e) => { const b = e.target.closest('button'); if (b && b.dataset.v !== I18N.lang) I18N.setLang(b.dataset.v); };
    langBtn.onclick = () => { const open = langs.hidden; langs.hidden = !open; langBtn.setAttribute('aria-expanded', String(open)); };
    themes.onclick = (e) => { const b = e.target.closest('button'); if (b && b.dataset.v !== Theme.get()) wipe(b, () => Theme.set(b.dataset.v)); };
    themes.onkeydown = (e) => {
      const offset = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (!offset) return;
      const buttons = Array.from(themes.children), index = buttons.indexOf(e.target);
      if (index < 0) return;
      e.preventDefault();
      const next = buttons[(index + offset + buttons.length) % buttons.length];
      wipe(next, () => Theme.set(next.dataset.v));
      next.focus();
    };
    document.getElementById('oledSwitch').onclick = () => Theme.setOled(!Theme.oled());
    const units = document.getElementById('unitList');
    for (const b of units.children) b.setAttribute('aria-checked', String((b.dataset.v === 'F') === Units.f));
    units.onclick = (e) => { const b = e.target.closest('button'); if (b && (b.dataset.v === 'F') !== Units.f) Units.set(b.dataset.v); };
    const clocks = document.getElementById('clockList');
    for (const b of clocks.children) b.setAttribute('aria-checked', String((b.dataset.v === '12') === I18N.hour12));
    clocks.onclick = (e) => { const b = e.target.closest('button'); if (b) I18N.setClock(b.dataset.v); };
    const place = () => { const r = btn.getBoundingClientRect(); menu.style.top = Math.round(r.bottom + 8) + 'px'; menu.style.right = Math.max(8, Math.round(window.innerWidth - r.right)) + 'px'; };
    btn.onclick = () => { langs.hidden = true; langBtn.setAttribute('aria-expanded', 'false'); place(); openDialog(menu); growFrom(menu, btn); };
    window.addEventListener('resize', () => { if (menu.open) place(); });
    menu.addEventListener('click', (e) => { if (e.target === menu) menu.close(); });
    document.getElementById('backupBtn').onclick = () => { menu.close(); Backup.open(); };
    const inst = document.getElementById('installBtn');
    inst.hidden = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    inst.onclick = () => { menu.close(); Install.add(); };
    for (const b of menu.querySelectorAll('[data-sheet]')) b.addEventListener('click', () => menu.close());
    const V = VERSION, built = /^\d{4}-\d\d-\d\d$/.test(V.date || '') ? new Date(V.date + 'T12:00:00') : null;
    document.getElementById('appVersion').textContent = T('Versione {v}', { v: V.v || '?' }) + (built ? ' · ' + built.toLocaleDateString(I18N.locale, { day: 'numeric', month: 'short', year: 'numeric' }) : '');
    document.getElementById('copyYear').textContent = Math.max(2026, new Date().getFullYear()) === 2026 ? '2026' : '2026-' + new Date().getFullYear();
  })();
}
