// "Backup" in the menu: recipes, diary, starter, own flours and preferences to a file and back.
// There is no account: this file is the only copy outside the device.
import { T } from './i18n.js';
import { makeDialog, openDialog } from './dialogs.js';
import { ImpastiApp } from './app.js';
import { Lab } from './lab.js';
import { PDF } from './pdf.js';
import { esc } from './format.js';
import { defineApi } from './boot.js';
import { cleanCorrection, cleanFavs, cleanFlours, KEY as STATE_KEY } from './app/state.js';
import { toast } from './app/share.js';
import { cleanStarter, conflicts, makeBackup, mergeBackup, readBackup, SETTING_KEYS, writeAll } from './backupfile.js';

export const Backup = {};

export function init() {
  const LAB_KEY = 'impasti.lab', STARTER_KEY = 'madia.starter', DONE = 'madia.imported', MAX = 20e6;
  const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const parse = (x) => { try { return JSON.parse(x); } catch { return null; } };

  function device() {
    const lab = Lab.data(), s = ImpastiApp.state();
    return {
      recipes: lab.recipes, runs: lab.runs, activeId: lab.activeId, starter: cleanStarter(parse(get(STARTER_KEY))),
      flours: s.myFlours || [], favs: s.favFlours || [], correction: s.correction || 0,
      settings: Object.fromEntries(SETTING_KEYS.map((k) => [k, get(k)]).filter(([, v]) => v != null)),
    };
  }
  const contents = (d) => [
    T(d.recipes.length === 1 ? '1 ricetta' : '{n} ricette', { n: d.recipes.length }),
    T(d.runs.length === 1 ? '1 prova nel diario' : '{n} prove nel diario', { n: d.runs.length }),
    T(d.flours.length === 1 ? '1 farina tua' : '{n} farine tue', { n: d.flours.length }),
    ...(d.starter ? [T('il lievito madre')] : []),
  ].join(', ');

  async function save() {
    const day = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    await PDF.save(new Blob([JSON.stringify(makeBackup(device()))], { type: 'application/json' }), `la-madia-backup-${day}.json`);
  }

  const sheet = (body) => {
    const d = makeDialog('sheet-backup');
    d.innerHTML = `<div class="sh-head"><h2>${T('Backup')}</h2><button type="button" class="done">${T('Chiudi')}</button></div>${body}`;
    d.querySelector('.done').onclick = () => d.close();
    if (!d.open) openDialog(d);
    return d;
  };

  function open(msg = '') {
    const d = sheet(`<p>${T('Ricette, diario e lievito madre stanno solo su questo dispositivo. Salvali ogni tanto in un file: ti serve se cambi telefono o se il browser cancella i dati.')}</p>
      <p class="small">${esc(T('Ora qui ci sono: {x}.', { x: contents(device()) }))}</p>
      <div class="actions"><button type="button" class="btn" id="bkSave">${T('Esporta in un file')}</button><button type="button" class="btn alt" id="bkLoad">${T('Importa da un file')}</button></div>
      <input type="file" id="bkFile" accept=".json,application/json" hidden>
      <p class="acc-msg" role="alert">${esc(msg)}</p>
      <p class="hint">${T('Su iPhone aggiungi La Madia alla schermata Home: Safari può cancellare i dati dei siti che non apri da qualche giorno.')}</p>`);
    const file = d.querySelector('#bkFile');
    d.querySelector('#bkSave').onclick = save;
    d.querySelector('#bkLoad').onclick = () => file.click();
    file.onchange = async () => {
      const f = file.files[0]; if (!f) return;
      try {
        if (f.size > MAX) throw new Error('bad');
        review(readBackup(await f.text(), { item: Lab.cleanItem, flours: cleanFlours, favs: cleanFavs, correction: cleanCorrection }));
      } catch (e) {
        open(e.message === 'newer' ? T('Questo backup viene da una versione più nuova: aggiorna La Madia e riprova.') : T('Questo file non è un backup di La Madia. Non ho cambiato niente.'));
      }
    };
  }

  function review({ data, skipped }) {
    const both = conflicts(device(), data);
    const d = sheet(`<p>${esc(T('Nel file ci sono: {x}.', { x: contents(data) }))}</p>
      ${skipped ? `<p class="small">${esc(T('Elementi rovinati che salto: {n}.', { n: skipped }))}</p>` : ''}
      <p>${T('Si aggiungono a quello che hai già: niente viene cancellato.')}</p>
      ${both ? `<p>${T('Alcune cose ci sono in tutti e due, ma diverse. Quale versione tengo?')}</p>
      <div class="options"><button type="button" class="opt" data-prefer="mine"><b>${T('Quella di questo dispositivo')}</b></button><button type="button" class="opt" data-prefer="file"><b>${T('Quella del file')}</b></button></div>`
    : `<div class="actions"><button type="button" class="btn" data-prefer="file">${T('Importa')}</button></div>`}`);
    for (const b of d.querySelectorAll('[data-prefer]')) b.onclick = () => apply(data, b.dataset.prefer);
  }

  function apply(data, prefer) {
    const m = mergeBackup(device(), data, prefer);
    try {
      writeAll(localStorage, [
        [LAB_KEY, JSON.stringify({ runs: m.runs, recipes: m.recipes, activeId: m.activeId })],
        [STATE_KEY, JSON.stringify({ ...ImpastiApp.state(), myFlours: m.flours, favFlours: m.favs, correction: m.correction })],
        ...(m.starter ? [[STARTER_KEY, JSON.stringify(m.starter)]] : []),
        ...Object.entries(m.settings),
      ]);
    } catch { open(T('Non c\'è abbastanza spazio sul dispositivo. Non ho cambiato niente.')); return; }
    try { sessionStorage.setItem(DONE, '1'); } catch {}
    location.reload();   // every screen starts again from the new data
  }

  defineApi(Backup, { ready: true, open: () => open() });
  try { if (sessionStorage.getItem(DONE)) { sessionStorage.removeItem(DONE); toast(T('Backup importato.')); } } catch {}
}
