// Install: a small bar that offers to put La Madia on the Home Screen. Android/Chrome: one tap
// (the browser's install prompt). iPhone/iPad: Apple allows no button, so a short guide shows
// the two taps (Share → Add to Home Screen). Never shown inside the installed app.
import { T } from './i18n.js';
import { openDialog } from './dialogs.js';
import { defineApi } from './boot.js';

export const Install = {};

export function init() {
    const $ = (id) => document.getElementById(id);
  const KEY = 'madia.install';   // dismissed until (ms)
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const SHARE = '<svg class="ins-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>';
  const ADD = '<svg class="ins-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  let deferred = null;

  const dismissed = () => { try { return Number(localStorage.getItem(KEY)) > Date.now(); } catch { return false; } };
  function dismiss(days) { try { localStorage.setItem(KEY, String(Date.now() + days * 86400e3)); } catch {} hide(); }
  function hide() { const b = $('installBar'); if (b) b.remove(); }

  // Not on a first look: only from the second visit, or once a style has been chosen on this phone.
  let visits = 0;
  try {
    visits = Number(localStorage.getItem('madia.visits')) || 0;
    if (!sessionStorage.getItem('madia.visit')) { sessionStorage.setItem('madia.visit', '1'); localStorage.setItem('madia.visits', String(++visits)); }
  } catch {}
  const engaged = () => {
    if (visits >= 2) return true;
    try { const s = JSON.parse(localStorage.getItem('impasti.v1') || 'null'); return !!(s && s.product && !s.blank); } catch { return false; }
  };

  function bar() {
    if (standalone() || dismissed() || !engaged() || $('installBar') || (!deferred && !ios)) return;
    const b = document.createElement('div');
    b.id = 'installBar'; b.className = 'install-bar'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', T('Installa La Madia'));
    b.innerHTML = `<img src="icon-192.png" alt="">
      <div><b>${T('Installa La Madia')}</b><span>${T('Si apre come un\'app e funziona offline.')}</span></div>
      <button type="button" class="btn" id="insGo">${deferred ? T('Installa') : T('Come si fa')}</button>
      <button type="button" class="ins-x" id="insX" aria-label="${T('Chiudi')}">✕</button>`;
    document.body.appendChild(b);
    $('insGo').onclick = go;
    $('insX').onclick = () => dismiss(21);
  }

  async function go() {
    if (deferred) {
      const e = deferred; deferred = null;
      e.prompt();
      const { outcome } = await e.userChoice.catch(() => ({}));
      if (outcome === 'accepted') hide(); else dismiss(7);
      return;
    }
    help();
  }

  // Always-available entry (menu): the browser prompt when there is one, else the steps.
  async function add() {
    if (deferred) return go();
    help();
  }

  // Steps for iPhone,
  // Android and computers when the browser gives no install prompt.
  function help() {
    let d = $('sheet-install');
    if (!d) {
      d = document.createElement('dialog');
      d.className = 'sheet'; d.id = 'sheet-install';
      document.body.appendChild(d);
      d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    }
    const chrome = /CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
    const android = /Android/i.test(navigator.userAgent);
    const steps = ios ? '' : android
      ? `<ol class="ins-steps"><li>${T('Tocca il menu ⋮ del browser (in alto o in basso a destra)')}</li>
        <li>${T('Tocca «Installa app» o «Aggiungi a schermata Home»')}</li>
        <li>${T('Conferma, poi apri La Madia dalla sua icona.')}</li></ol>`
      : `<ol class="ins-steps"><li>${T('In Chrome o Edge: tocca l\'icona di installazione nella barra dell\'indirizzo, o il menu ⋮ → «Installa La Madia»')}</li>
        <li>${T('In Safari su Mac: menu File → «Aggiungi al Dock»')}</li></ol>`;
    d.innerHTML = `<div class="sh-head"><h2>${T('Aggiungi alla schermata Home')}</h2><button type="button" class="done" id="insDone">${T('Fatto')}</button></div>
      ${steps || `<ol class="ins-steps">
        <li>${T('Tocca {i} Condividi', { i: SHARE })} <span class="small">${chrome ? T('(in alto, nella barra dell\'indirizzo)') : T('(in basso al centro, o in alto a destra su iPad; se non lo vedi tocca prima ··· )')}</span></li>
        <li>${T('Scorri e tocca {i} Aggiungi alla schermata Home', { i: ADD })}</li>
        <li>${T('Tocca Aggiungi, poi apri La Madia dalla sua icona.')}</li>
      </ol>`}
      <p class="hint">${T('Dall\'icona La Madia si apre a tutto schermo, funziona anche offline e conserva meglio ricette e diario.')}</p>`;
    $('insDone').onclick = () => d.close();
    if (!d.open) openDialog(d);
  }

  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; setTimeout(bar, 1500); });
  window.addEventListener('appinstalled', () => { deferred = null; hide(); });
  if (ios) setTimeout(bar, 4000);

  defineApi(Install, { ready: true, help, add, ios, standalone });
}
