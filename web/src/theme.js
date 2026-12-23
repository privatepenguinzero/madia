// Loaded in <head> so the saved choice applies before the first paint.
// Look in localStorage madia.theme: 'light', 'dark', or missing to follow the device; the "Nero OLED"
// switch in madia.oled ('1' or missing) applies whenever the look is dark (3.5.x stored 'oled' as a look).
import { T } from './i18n.js';
import { defineApi } from './boot.js';
import { readLocal, effective } from './themepref.js';

export const Theme = {};

export function init() {
  const KEY = 'madia.theme', OKEY = 'madia.oled';
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const LABEL = { auto: 'Automatico', light: 'Chiaro', dark: 'Scuro' };
  const read = () => { try { return readLocal(localStorage.getItem(KEY), localStorage.getItem(OKEY)); } catch { return readLocal(null, null); } };
  const write = (p) => {
    try {
      p.theme === 'auto' ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, p.theme);
      p.oled ? localStorage.setItem(OKEY, '1') : localStorage.removeItem(OKEY);
    } catch {}
  };
  const get = () => read().theme;
  const oled = () => read().oled;
  const look = () => { const p = read(); return effective(p.theme, p.oled, mq.matches); };
  const isDark = (t = get()) => t === 'dark' || (t === 'auto' && mq.matches);
  const ICON = {
    auto: '<circle cx="12" cy="12" r="8"/><path class="fill" d="M12 4a8 8 0 0 1 0 16z"/>',
    light: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>',
    dark: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    oled: '<circle cx="12" cy="12" r="8" class="fill"/>',
  };
  function apply() {
    const t = get(), l = look(), el = document.documentElement;
    if (t === 'auto') el.removeAttribute('data-theme'); else el.setAttribute('data-theme', t);
    // data-oled only while the page is actually dark, so the CSS needs no device query for it
    el.toggleAttribute('data-oled', l === 'oled');
    const chrome = l === 'oled' ? '#000000' : l === 'dark' ? '#18130F' : '#F4EEE3';
    for (const m of document.querySelectorAll('meta[name="theme-color"]')) m.setAttribute('content', chrome);
    document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', t === 'auto' ? 'light dark' : isDark(t) ? 'dark' : 'light');
    for (const b of document.querySelectorAll('#themeList [data-v]')) {
      const selected = b.dataset.v === t;
      b.setAttribute('aria-checked', String(selected));
      b.tabIndex = selected ? 0 : -1;
    }
    const sw = document.getElementById('oledSwitch');
    if (sw) sw.setAttribute('aria-checked', String(oled()));
    const hint = document.getElementById('oledHint');
    if (hint) hint.hidden = l !== 'light';
    for (const b of document.querySelectorAll('.theme-btn, .theme-ico')) b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[l === 'oled' ? 'oled' : t]}</svg>`;
    const v = document.getElementById('themeVal');
    if (v) v.textContent = T(LABEL[t]);
  }
  const save = (p) => { write(p); apply(); };
  const set = (t) => save({ ...read(), theme: Object.hasOwn(LABEL, t) ? t : 'auto' });
  const setOled = (on) => save({ ...read(), oled: !!on });
  mq.addEventListener('change', apply);
  // 3.5.x 'oled' look: rewrite as dark + switch, once
  try { if (localStorage.getItem(KEY) === 'oled') write(read()); } catch {}
  apply();
  defineApi(Theme, { ready: true, get, set, isDark, oled, setOled, look, ICON });
}
