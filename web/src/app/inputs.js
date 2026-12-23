// Form fields: decimal fields with the comma of the language, date fields in the chosen 12/24 h clock,
// temperature fields in °C or °F, segmented buttons.
import { I18N } from '../i18n.js';
import { $, Units } from '../format.js';

import { fill, update } from './view.js';

export const TEMP_IDS = ['tRoom', 'tNight', 'tFridge', 'tFlour', 'tDough', 'tPref'];
// '' = empty field; undefined = not a number or outside the field's limits (the caller keeps the old value).
export const readNum = (id) => {
  const el = $(id), v = el.value.replace(',', '.');
  if (v === '') return '';
  const n = Number(v);
  if (!Number.isFinite(n) || (el.min !== '' && n < Number(el.min)) || (el.max !== '' && n > Number(el.max))) return undefined;
  return TEMP_IDS.includes(id) ? Units.in(n) : n;
};
// Temperature inputs show °F when chosen: values, limits and steps converted once filled.
export function tempInputs() {
  if (!Units.f) return;
  for (const id of TEMP_IDS) {
    const el = $(id); if (!el) continue;
    if (!el.dataset.c) { el.dataset.c = '1'; for (const a of ['min', 'max']) if (el[a] !== '') el[a] = Units.out(Number(el[a])); el.step = 1; }
    if (el.value !== '') el.value = Units.out(Number(el.value.replace(',', '.')));
  }
}

// ---------- segmented controls ----------
export function setSeg(id, v) {
  for (const b of $(id).querySelectorAll('button[data-v]')) b.setAttribute('aria-checked', String(b.dataset.v === String(v)));
}
export function bindSeg(id, apply) {
  for (const b of $(id).children) {
    b.setAttribute('role', 'radio');
    b.addEventListener('click', () => { apply(b.dataset.v); fill(); update(); });
  }
}


export function initDecimal() {
  // Decimal fields: a number input drops the comma that Italian, French, German and Spanish keyboards type
  // ("21,5" became 215). They become text fields with the decimal keyboard: the field shows the comma of the
  // language, .value still gives the code a plain number with a dot, and a value outside min/max is marked.
  (() => {
    const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    const loc = (v) => String(v).replace('.', I18N.dec);
    const check = (inp) => {
      const s = desc.get.call(inp).trim().replace(',', '.'), n = Number(s);
      const bad = s !== '' && (!Number.isFinite(n) || (inp.min !== '' && n < Number(inp.min)) || (inp.max !== '' && n > Number(inp.max)));
      inp.classList.toggle('num-bad', bad); inp.setAttribute('aria-invalid', String(bad));
    };
    const fix = (inp) => {
      if (inp.dataset.dec) return; inp.dataset.dec = '1';
      const v0 = desc.get.call(inp);
      inp.type = 'text'; inp.autocomplete = 'off';
      Object.defineProperty(inp, 'value', { configurable: true,
        get() { return desc.get.call(this).trim().replace(',', '.'); },
        set(v) { desc.set.call(this, v === '' || v == null ? '' : loc(v)); check(this); } });
      if (v0) inp.value = v0;
      inp.addEventListener('input', () => {
        const s = desc.get.call(inp), c = s.replace(/[^\d.,-]/g, '');
        if (c !== s) desc.set.call(inp, c);
        check(inp);
      });
    };
    const SEL = 'input[type="number"][inputmode="decimal"]';
    const scan = (root) => { if (root.querySelectorAll) for (const i of root.querySelectorAll(SEL)) fix(i); };
    scan(document);
    new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches && n.matches(SEL)) fix(n); else scan(n); } })
      .observe(document.body, { childList: true, subtree: true });
  })();
}

export function initClock() {
  // Date and time fields are drawn by the phone in its own 24/12 h format. When the clock chosen in the
  // menu differs, the field's text is hidden and the same value is written over it in the chosen format;
  // tapping still opens the phone's picker.
  (() => {
    if (I18N.hour12 === I18N.deviceHour12) return;
    const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    const show = (inp, out) => {
      const v = desc.get.call(inp);
      if (!v) { out.textContent = ''; return; }
      if (inp.type === 'time') { const [h, m] = v.split(':').map(Number); out.textContent = I18N.time(new Date(2000, 0, 1, h, m).getTime()); return; }
      const d = new Date(v); if (isNaN(d)) { out.textContent = ''; return; }
      out.textContent = d.toLocaleDateString(I18N.locale, { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + I18N.time(d.getTime());
    };
    const fix = (inp) => {
      if (inp.dataset.clk) return; inp.dataset.clk = '1';
      const wrap = document.createElement('span'), out = document.createElement('span');
      wrap.className = 'clk' + (inp.type === 'time' ? ' clk-in' : ''); out.className = 'clk-out'; out.setAttribute('aria-hidden', 'true');
      inp.replaceWith(wrap); wrap.append(inp, out);
      const cs = getComputedStyle(inp);
      out.style.paddingLeft = (parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth)) + 'px';
      out.style.font = cs.font; out.style.color = cs.color;
      inp.classList.add('clk-hide');
      Object.defineProperty(inp, 'value', { configurable: true, get() { return desc.get.call(this); }, set(v) { desc.set.call(this, v); show(this, out); } });
      for (const ev of ['input', 'change']) inp.addEventListener(ev, () => show(inp, out));
      show(inp, out);
    };
    const scan = (root) => { if (root.querySelectorAll) for (const i of root.querySelectorAll('input[type="time"],input[type="datetime-local"]')) fix(i); };
    scan(document);
    new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches && n.matches('input[type="time"],input[type="datetime-local"]')) fix(n); else scan(n); } })
      .observe(document.body, { childList: true, subtree: true });
  })();
}
