// Motion that CSS cannot do on its own.
// - Segmented controls: the chosen option sits on a pill that slides to the new choice. Controls that
//   are redrawn from scratch (innerHTML) remember where the pill was, by id or data-* attribute, so it
//   still slides instead of jumping.
// - Sections rise into view like dough when you open them (enter), sliding in from the side of the
//   tab you came from.
// - Pills glide: the edge in front moves first and the back edge catches up (--pl/--pr/--pt/--pb).
// - Small helpers for the rest: hold to confirm, a button that becomes its own progress bar, primary
//   buttons that lean toward the mouse, menus that grow from their button, a heart that fills.
// With "reduce motion" on, the stylesheet turns every animation and transition off.
import { T } from '../i18n.js';
import { toast } from './share.js';

const last = new Map();

const keyOf = (s) => s.id || [...s.attributes].filter((a) => a.name.startsWith('data-')).map((a) => `${a.name}=${a.value}`).join() || null;

function setPill(s, [x, y, w, h]) {
  const ox = parseFloat(s.style.getPropertyValue('--pl')), oy = parseFloat(s.style.getPropertyValue('--pt'));
  if (!Number.isNaN(ox)) s.classList.toggle('back', x - ox + y - oy < 0); // moving left or up: the left/top edge leads
  s.style.setProperty('--pl', x + 'px'); s.style.setProperty('--pt', y + 'px');
  s.style.setProperty('--pr', x + w + 'px'); s.style.setProperty('--pb', y + h + 'px');
}

function place(s) {
  const on = s.querySelector(':scope > :is([aria-checked="true"], [aria-selected="true"])');
  if (!on) { s.classList.remove('pill'); return; }
  if (!s.offsetWidth) return; // hidden: measure when it shows
  const r = [on.offsetLeft, on.offsetTop, on.offsetWidth, on.offsetHeight];
  const k = keyOf(s);
  if (!s.classList.contains('pill')) {
    const was = k && last.get(k);
    s.classList.add('pill', 'pill-now'); setPill(s, was || r);
    void s.offsetWidth; s.classList.remove('pill-now');
    if (was) setPill(s, r);
  } else setPill(s, r);
  if (k) last.set(k, r);
}

let queued = false;
function pass() { queued = false; for (const s of document.querySelectorAll('.seg2, .tabbar')) place(s); }
function queue() { if (!queued) { queued = true; requestAnimationFrame(pass); } }

export function init() {
  new MutationObserver(queue).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-checked', 'aria-selected', 'hidden', 'open'] });
  window.addEventListener('resize', queue, { passive: true });
  const tb = document.querySelector('.tabbar'); // its width changes on its own (the bar slims as you scroll)
  if (tb && window.ResizeObserver) new ResizeObserver(queue).observe(tb);
  if (document.fonts) document.fonts.ready.then(queue);
  queue();
  magnet();
}

// A section rises into view; dir < 0 comes from the left, > 0 from the right, 0 straight up.
// The first time, it waits for the launch animation to fade.
export function enter(el, dir = 0) {
  if (!el) return;
  const wait = document.documentElement.classList.contains('intro') ? Math.max(0, 1250 - performance.now()) : 0;
  el.style.setProperty('--dx', `${Math.sign(dir) * 32}px`);
  el.style.setProperty('--d0', `${Math.round(wait)}ms`);
  el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter');
  clearTimeout(el._enter);
  el._enter = setTimeout(() => el.classList.remove('enter'), 1300 + wait);
}

// Hold to confirm: the action runs only after a press of `ms`; let go early and the fill drains back.
// A click from the keyboard or a screen reader (no pointer, detail 0) asks the question instead.
export function hold(btn, question, fn, ms = 900) {
  if (!btn) return;
  let t = 0, firedAt = 0;
  const stop = () => { clearTimeout(t); btn.classList.remove('holding'); };
  btn.classList.add('hold'); btn.style.setProperty('--hold-ms', ms + 'ms');
  btn.onpointerdown = (e) => {
    if (e.button > 0) return;
    btn.classList.add('holding');
    t = setTimeout(() => { stop(); firedAt = Date.now(); fn(); }, ms);
  };
  btn.onpointerup = btn.onpointerleave = btn.onpointercancel = stop;
  btn.oncontextmenu = (e) => e.preventDefault(); // a long press on a phone would open the menu
  btn.onclick = (e) => {
    e.preventDefault();
    if (e.detail === 0) { if (confirm(question)) fn(); }
    else if (Date.now() - firedAt > 600) toast(T('Tieni premuto per eliminare'));
  };
}

// The button turns into a progress bar while `p` runs, fills up when it is done, then turns back.
export async function busy(btn, p) {
  if (!btn) return p;
  btn.classList.add('busy'); btn.setAttribute('aria-busy', 'true');
  try { return await p; } finally {
    btn.classList.add('busy-end');
    await new Promise((r) => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450));
    btn.classList.remove('busy', 'busy-end'); btn.removeAttribute('aria-busy');
  }
}

// A menu placed under its button (top/right set) grows out of that button.
export function growFrom(menu, btn) {
  const r = btn.getBoundingClientRect(), left = window.innerWidth - parseFloat(menu.style.right) - menu.offsetWidth;
  menu.style.transformOrigin = `${Math.round(r.left + r.width / 2 - left)}px ${Math.round(r.top + r.height / 2 - parseFloat(menu.style.top))}px`;
}

// Heart that fills like a glass; go = play the fill (or the drain) now.
let hearts = 0;
const HEART = 'M12 20.5S3 15 3 9a4.5 4.5 0 0 1 9-1.2A4.5 4.5 0 0 1 21 9c0 6-9 11.5-9 11.5z';
export function heart(on, go) {
  const id = 'lh' + ++hearts;
  return `<svg class="lheart${on ? ' on' : ''}${go ? ' go' : ''}" viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="${id}"><path d="${HEART}"/></clipPath></defs>`
    + `<g clip-path="url(#${id})"><path class="lh-w" d="M-24 0q6-2.5 12 0t12 0t12 0t12 0t12 0t12 0V30H-24z"/></g><path class="lh-o" d="${HEART}"/></svg>`;
}

// Primary buttons lean toward the mouse; their label leans further.
function magnet() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let cur = null;
  const off = () => { if (cur) { cur.style.removeProperty('--mx'); cur.style.removeProperty('--my'); cur = null; } };
  document.addEventListener('pointermove', (e) => {
    const b = e.target.closest && e.target.closest('.btn:not(.alt):not(.danger):not(:disabled):not(.busy)');
    if (b !== cur) off();
    if (!b) return;
    cur = b;
    if (!b.firstElementChild && b.textContent.trim()) { const l = document.createElement('span'); l.className = 'mag-l'; l.append(...b.childNodes); b.append(l); }
    const r = b.getBoundingClientRect();
    b.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    b.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', off);
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Odometer: the digits that changed roll into place (up when the number grew, down when it shrank);
// the rest stays put. Digits are lined up from the right, so units stay under units. The old digit is
// drawn by CSS (data-o), so the element's text is always the new number.
const val = (s) => parseFloat(s.replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3})/g, '').replace(',', '.'));
export function roll(el, from) {
  const to = el.textContent;
  if (!el || from == null || from === to || still()) return;
  const up = !(val(to) < val(from)), a = [...from].reverse(), b = [...to].reverse();
  const e = (c) => c.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  el.innerHTML = b.map((c, i) => {
    const o = a[i];
    if (!/\d/.test(c) || o === c) return e(c);
    const old = o && /\d/.test(o) ? o : '\u00a0';
    return `<span class="odo${up ? '' : ' down'}" style="--i:${i}"><span data-o="${old}">${c}</span></span>`;
  }).reverse().join('');
  clearTimeout(el._roll);
  el._roll = setTimeout(() => { if (el.textContent === to) el.textContent = to; }, 900);
}

// The new theme spreads out from the button that chose it, like ink.
export function wipe(from, fn) {
  if (!document.startViewTransition || !from || still()) return fn();
  const r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const vt = document.startViewTransition(fn);
  vt.ready.then(() => document.documentElement.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] },
    { duration: 600, easing: 'cubic-bezier(.22, 1, .36, 1)', pseudoElement: '::view-transition-new(root)' },
  )).catch(() => {});
}

// A row folds away and the list closes the gap; fn (which redraws the list) runs at the end.
export function collapse(el, fn) {
  if (!el || still()) return fn();
  const cs = getComputedStyle(el);
  el.style.overflow = 'hidden'; el.style.pointerEvents = 'none';
  el.animate([
    { height: el.offsetHeight + 'px', marginTop: cs.marginTop, marginBottom: cs.marginBottom, paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, opacity: 1, transform: 'none' },
    { opacity: 0, transform: 'scale(.96)', offset: 0.45 },
    { height: '0px', marginTop: '0px', marginBottom: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0, transform: 'scale(.96)' },
  ], { duration: 420, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'forwards' }).finished.then(fn, fn);
}

// The opposite of collapse: a row that comes back (undo) grows into its old place.
export function expand(el) {
  if (!el || still()) return;
  const cs = getComputedStyle(el);
  el.animate([
    { height: '0px', marginTop: '0px', marginBottom: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0, transform: 'scale(.96)', overflow: 'hidden' },
    { opacity: 0, offset: 0.4 },
    { height: el.offsetHeight + 'px', marginTop: cs.marginTop, marginBottom: cs.marginBottom, paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, opacity: 1, transform: 'none', overflow: 'hidden' },
  ], { duration: 420, easing: 'cubic-bezier(.22, 1, .36, 1)' });
}

// A step slides in from the side you are heading to: forward from the right, back from the left.
export function slide(el, dir) {
  if (!el || !dir || still()) return;
  el.animate([{ opacity: 0, transform: `translateX(${Math.sign(dir) * 36}px)` }, { opacity: 1, transform: 'none' }],
    { duration: 340, easing: 'cubic-bezier(.22, 1, .36, 1)' });
}

// Rows that change order glide to their new place (FLIP): call before the redraw, then the returned
// function after it. Rows are matched by `key(el)`.
export function flip(root, sel, key) {
  if (!root || still()) return () => {};
  const before = new Map([...root.querySelectorAll(sel)].map((e) => [key(e), e.getBoundingClientRect().top]));
  return () => {
    for (const e of root.querySelectorAll(sel)) {
      const was = before.get(key(e)), dy = was == null ? 0 : was - e.getBoundingClientRect().top;
      if (Math.abs(dy) > 1 && Math.abs(dy) < innerHeight * 1.5) e.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.22, 1, .36, 1)' });
    }
  };
}
