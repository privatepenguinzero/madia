// Start-up, once the language is loaded (main.js): style set, then every module in order.
import * as Engine from './engine.js';
import STYLES from './styles-seed.js';
import { initDialogs } from './dialogs.js';
import { runAfterInit } from './boot.js';
import { I18N } from './i18n.js';
import * as theme from './theme.js';
import * as app from './app.js';
import * as flourinfo from './flourinfo.js';
import * as importrecipe from './importrecipe.js';
import * as install from './install.js';
import * as info from './info.js';
import * as about from './about.js';
import * as pdf from './pdf.js';
import * as lab from './lab.js';
import * as starter from './starter.js';
import * as inbox from './inbox.js';
import * as wizard from './wizard.js';
import * as backup from './backup.js';

export function start() {
  Engine.setStyles(STYLES);
  // Up to 3.6 the catalogue was downloaded and cached here: free the space.
  try { for (const k of ['madia.styledb', 'madia.flourdb']) localStorage.removeItem(k); } catch {}
  // Recipes live only here now: ask the browser not to clear them when space runs low.
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  initDialogs();
  for (const m of [theme, app, flourinfo, importrecipe, install, info, about, pdf, lab, starter, inbox, wizard, backup]) m.init();
  runAfterInit();

  // Offline copy (production build only: a service worker gets in the way while developing).
  if (__PROD__ && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    // Keep this language offline too (see sw.js, 'message').
    if (I18N.lang !== 'it') navigator.serviceWorker.ready.then((r) => r.active && r.active.postMessage({ madia: 'cache', url: new URL('assets/lang/' + I18N.lang + '.js', document.baseURI).href })).catch(() => {});
  }
}
