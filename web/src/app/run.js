// A guided run in progress on the main screen.
import * as E from '../engine.js';
import { fmtG } from '../engine.js';
import { T } from '../i18n.js';

import { $, esc, fmtPct, hm } from '../format.js';
import { Lab } from '../lab.js';
import { exportIcs } from './share.js';
import { renderCurve, vNow } from './curve.js';
import { startLive, stopLive } from './dough.js';
import { stepHtml } from './summary.js';
import { last } from './state.js';
import { dayName, when } from './time.js';
import { focusDoses, update } from './view.js';

// ---------- recipe in progress ----------
// While a guided run is active, the main screen, the curve and the schedule show that run (its real
// times, what is done, where you are). "Prepara un'altra ricetta" switches back to the calculator.
export let planNew = false;
export const activeRunNow = () => (Lab.ready ? Lab.activeRun() : null);

export const runView = () => !!activeRunNow() && !planNew;
export const fmtDur = (ms) => E.fmtH(Math.abs(ms) / 3.6e6);
export function paintRun() {
  const r = activeRunNow(), view = !!r && !planNew, box = $('runCard');
  document.body.classList.toggle('run-view', view);
  if (!view) stopLive();
  if (!r) { box.hidden = true; box.replaceChildren(); planNew = false; return false; }
  box.hidden = false;
  if (!view) {
    box.innerHTML = `<div class="run-mini"><span>${T('Ricetta in corso')}: <b>${esc(r.title)}</b></span><span class="run-mini-act"><button type="button" class="linkbtn" id="runBack">${T('Torna alla ricetta in corso')}</button><button type="button" class="linkbtn" id="runEnd">${T('Termina')}</button></span></div>`;
    $('runBack').onclick = () => { planNew = false; update(); window.scrollTo(0, 0); };
    $('runEnd').onclick = () => Lab.endRun();
    return false;
  }
  // The hero follows the run: its title and times, the next step in the glass bar, two plain rows
  // under it. No separate card: #runCard only carries the "recipe in progress" line while planning another.
  box.hidden = true; box.replaceChildren();
  const n = r.steps.length, next = Lab.nextAction(r), now = Date.now();
  $('heroTitle').textContent = r.title;
  $('needs').hidden = true;
  const main = r.paused ? `<button type="button" class="btn" id="runOpen">${T('Riprendi la guida')}</button>`
    : next ? `<button type="button" class="btn nx" id="runOpen"><b>${esc(T('Prossimo: {x}', { x: next.title }))}</b><small>${esc(next.t > now ? T('alle {h} · tra {d}', { h: hm(next.t), d: fmtDur(next.t - now) }) : T('ora'))}</small></button>`
    : `<button type="button" class="btn" id="runOpen">${T('Com\'è venuta?')}</button>`;
  $('planSummary').innerHTML = `<div class="actbar-in run">${main}<button type="button" class="ab" id="runDoses">${T('Dosi')}</button></div>
    <div class="run-rows"><button type="button" class="row" id="runOther"><span class="rt"><b>${T('Prepara un\'altra ricetta')}</b></span><svg class="chev" aria-hidden="true"><use href="#i-chev"/></svg></button>
    <button type="button" class="row" id="runEnd"><span class="rt"><b>${T('Termina la ricetta')}</b></span><svg class="chev" aria-hidden="true"><use href="#i-chev"/></svg></button></div>`;
  $('planSummary').hidden = false;
  $('runOpen').onclick = () => Lab.openGuide();
  $('runDoses').onclick = focusDoses;
  $('runOther').onclick = () => { planNew = true; update(); window.scrollTo(0, 0); };
  $('runEnd').onclick = () => Lab.endRun();
  const t0 = r.steps[0].t, t1 = (r.steps.find(s => s.k === 'bake') || r.steps[n - 1]).t;
  $('cStart').textContent = hm(t0); $('cStartDay').textContent = dayName(t0);
  $('cBake').textContent = hm(t1); $('cBakeDay').textContent = dayName(t1);
  $('cStartLbl').textContent = T('Iniziato');
  const step = T('passo {i} di {n}', { i: Math.min(r.idx + 1, n), n });
  $('span').textContent = r.paused ? T('In pausa · passo {i} di {n}', { i: Math.min(r.idx + 1, n), n }) : t1 > now ? T('ancora {d}', { d: fmtDur(t1 - now) }) : step;
  if (r.curve && r.curve.length > 1) renderCurve({ curve: r.curve, timeline: r.steps }, r); else renderCurve(last);   // runs started before 1.37 have no saved curve
  startLive(vNow, { frozen: !!r.paused });
  $('panelDosi').innerHTML = `<p class="small run-sub">${T('Dosi della ricetta in corso')}${r.flour ? ' · ' + esc(r.flour) : ''}</p>` + r.sections.map((s, si) => `<div class="card">${s.title ? `<h3>${esc(s.title)}</h3>` : ''}<table>
    ${s.rows.map((x) => `<tr><td>${esc((x.k ? x.k === 'water' : x.name === T('Acqua')) && si === r.sections.length - 1 && r.waterTemp != null && x.g >= 0.5 ? T('Acqua a {t} °C', { t: Math.round(Math.min(35, Math.max(4, r.waterTemp))) }) : x.name)}</td><td class="p">${x.pct != null ? fmtPct(x.pct) : ''}</td><td class="g">${fmtG(x.g)}</td></tr>`).join('')}
    ${s.total ? `<tr class="tot"><td>${T('Totale')}</td><td class="p"></td><td class="g">${fmtG(s.total)}</td></tr>` : ''}</table></div>`).join('');
  let html = `<h2 class="tab-title">${T('Tabella di marcia')}</h2><p class="small run-sub">${esc(r.title)} · ${r.paused ? T('in pausa') : T('in corso')}${r.shifted ? ' · ' + esc(T(r.shifted > 0 ? 'orari spostati di {m} in avanti' : 'orari anticipati di {m}', { m: fmtDur(r.shifted) })) : ''}</p>
    <div class="actions top"><button type="button" class="btn" id="guideBtn">${T('Riprendi la guida')}</button></div>
    ${next ? `<p class="run-next"><strong>${esc(next.title)}</strong> · ${esc(when(next.t))}</p>` : ''}`, curDay = '';
  r.steps.forEach((s, k) => {
    const d = dayName(s.t); if (d !== curDay) { html += `<div class="day">${esc(d)}</div>`; curDay = d; }
    // open: the step you are on and the one after it; done steps fold to one line
    const done = r.done[k], cls = done ? ' past is-done' : k === r.idx ? ' next' : '', cur = r.steps.findIndex((_, i) => !r.done[i]);
    html += stepHtml({ time: hm(s.t), title: s.title, text: s.text, how: T('Come si fa'), cls, done: !!done, open: !done && cur >= 0 && (k === cur || k === cur + 1),
      line: done ? T('fatto alle {h}', { h: hm(done) }) : undefined,
      badge: !done && k === r.idx ? `<span class="badge">${r.paused ? T('in pausa') : T(s.t > Date.now() ? 'Prossimo' : 'ora')}</span>` : '' });
  });
  // The steps still to do, as calendar reminders: they ring even with the app closed.
  const todo = r.paused ? [] : r.steps.filter((s, k) => !r.done[k] && s.t > now);
  if (todo.length) html += `<div class="marcia-more"><button type="button" class="row" id="icsBtn"><span class="rt"><b>${T('Promemoria nel calendario')}</b></span><svg class="chev" aria-hidden="true"><use href="#i-chev"/></svg></button></div>`;
  $('panelMarcia').innerHTML = html;
  if (todo.length) $('icsBtn').onclick = () => exportIcs(todo, r.title);
  $('guideBtn').onclick = () => Lab.openGuide();
  return true;
}

export const setPlanNew = (v) => { planNew = v; };
