// "Madre" tab: create a sourdough starter from scratch (day-by-day plan), then look
// after it: feeds, calendar reminders, and timings that learn from the user's own
// starter. Kept on this device (madia.starter).
//
// Sources (see docs/fonti.md), Italian methods only (4/12/2026):
// - Licoli (liquid, 100%): Davide Longoni, "Come si fa il lievito madre in casa" (Il Cucchiaio d'Argento):
//   day 1 50 g whole rye (or another wholemeal) + 50 g water at 35 °C, 48 h at room temperature; days 3-7 one
//   feed a day, 50 g + 50 g medium soft-wheat flour + 50 g water at 30 °C, covered with a cloth; ready when it
//   doubles within 4-5 h of a feed, with big bubbles; fridge at 8-10 °C, 3-4 days without feeding.
//   Molino Petra (Luca Giannino, farinapetra.it): after a feed at 24-26 °C the liquid one doubles, the solid one
//   triples; mark the level with a rubber band. Renato Bosco (Che Pizza) also feeds 1:1:1 daily.
// - Solid (50%): Gabriele Bonci (lesson on GialloZafferano, interview on La Cucina Italiana): 50 g raisins
//   soaked 20 min in 120 g water and blended, 100 g Manitoba + 50 g flour 0, 48 h; then every 48 h for 31 days
//   150 g + 100 g Manitoba + 50 g flour 0 + 75 g water (1:1:0.5), 22-28 °C; bagnetto 1 l warm water + 10 g sugar.
//   Piergiorgio Giorilli ("La lievitazione lenta", Gribaudo): fruit start, first feed after 48 h, mature when it
//   is ready in 4 h at 28 °C. Iginio Massari: in the fridge (4 °C) one feed a week.
// - Timing model: the engine's own refresh (1:1:x ready in about 4 h at 26-28 °C) and King Arthur's
//   6-8 h at about 21 °C agree once scaled by the engine's temperature rate (Q10 = 2). More flour per gram
//   of starter slows it; the user's observed peaks correct the estimate (k).
import { I18N, T } from './i18n.js';
import * as Engine from './engine.js';
import { Lab } from './lab.js';
import { hold } from './app/motion.js';
import { exportIcs } from './app/share.js';
import { ImpastiApp } from './app.js';
import { defineApi } from './boot.js';

export const Starter = {};

export function init() {
  const A = ImpastiApp, E = Engine;
  if (!A || !E) return;
  const KEY = 'madia.starter';
  const esc = A.esc, num = A.num;
  const H = 3.6e6, DAY = 864e5;
  const DEF = { on: false, type: 'solido', where: 'stanza', use: 100, r: 1, times: ['09:00'], fridgeDays: 7, fridgeTime: '10:00',
    k: 1, obs: [], log: [], temp: null, create: null };
  function read() {
    let raw; try { raw = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { raw = {}; }
    // Fridge interval: from version 1's 'every' (hours), else by starter type (licoli every 3-4 days, Longoni).
    if (!raw.fridgeDays) raw.fridgeDays = (raw.every && Math.round(raw.every / 24)) || (raw.type === 'licoli' ? 4 : 7);
    let s = Object.assign({}, DEF, raw);
    // Version 1 kept { every, last, log: [{ t }] }: keep the feeds, choose the matching place.
    if (s.last && !s.log.some((x) => x.t === s.last)) s.log.unshift({ t: s.last });
    delete s.every; delete s.last;
    s.log = s.log.filter((x) => x && x.t).slice(0, 80);
    return s;
  }
  let s = read(), box = null, view = 'main', feeding = false;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const last = () => s.log[0] || null;
  const tRoom = () => (s.temp != null ? s.temp : Number(A.state().tRoom) || 21);
  const HM = (ms) => I18N.time(ms);
  const fmtH = (h) => (h < 1 ? T('{m} min', { m: Math.max(5, Math.round(h * 12) * 5) }) : E.fmtH ? E.fmtH(h) : num(Math.round(h * 10) / 10) + ' h');

  // ---------- timing model ----------
  // Hours from a feed to the peak: about 4 h at 27 °C for equal starter and flour, slower with more
  // flour per gram of starter (1:2 about 1,6×, 1:5 about 2,4×), scaled by temperature, then by the
  // user's own starter (k > 1 = faster than the estimate).
  function peakHours(r, temp, k = s.k) {
    const base = 4 * (1 + 0.6 * Math.log2(Math.max(1, r)));
    return base / (E.rate(temp) / E.rate(27)) / (k || 1);
  }
  const RATIOS = { solido: [[1, '1:1:0,5'], [2, '1:2:1'], [3, '1:3:1,5']], licoli: [[1, '1:1:1'], [2, '1:2:2'], [5, '1:5:5']] };
  const hydr = () => (s.type === 'licoli' ? 1 : 0.5);
  function grams(r = s.r, use = s.use) {
    return T('{m} g di lievito, {f} g di farina, {w} g di acqua', { m: Math.round(use), f: Math.round(use * r), w: Math.round(use * r * hydr()) });
  }
  const ratioTxt = (r = s.r) => (RATIOS[s.type].find(([x]) => x === r) || [r, `1:${num(r)}:${num(r * hydr())}`])[1];

  // Where the latest feed stands: rising (with predicted double/peak), or resting in the fridge.
  function phase(now = Date.now()) {
    const f = last(); if (!f) return null;
    if ((f.where || s.where) === 'frigo') return { fridge: true, f };
    const ph = peakHours(f.r || s.r, f.temp || tRoom(), f.k || s.k);
    return { f, double: f.t + ph * 0.7 * H, peak: f.t + ph * H, over: f.t + ph * 1.6 * H, now, ph };
  }
  // Next feed: fridge = N days at a set time; room = next fixed time at least 70% of a rise after the feed.
  function nextFeed() {
    const f = last(); if (!f) return 0;
    if ((f.where || s.where) === 'frigo' || s.where === 'frigo') {
      // Calendar days, not 24 h blocks: across a daylight-saving change 48 h can land on the wrong day.
      const d = new Date(f.t); d.setDate(d.getDate() + s.fridgeDays); const [h, m] = s.fridgeTime.split(':').map(Number); d.setHours(h, m, 0, 0); return d.getTime();
    }
    const min = f.t + peakHours(f.r || s.r, f.temp || tRoom()) * 0.9 * H;
    const times = (s.times || []).filter((x) => /^\d\d:\d\d$/.test(x)).sort();
    if (!times.length) return f.t + peakHours(f.r || s.r, f.temp || tRoom()) * 1.3 * H;
    for (let d = 0; d < 4; d++) for (const x of times) {
      const [h, m] = x.split(':').map(Number), dt = new Date(f.t); dt.setDate(dt.getDate() + d); dt.setHours(h, m, 0, 0);
      if (dt.getTime() >= min) return dt.getTime();
    }
    return min;
  }
  // Strength from the observed peaks: k averaged over the last observations.
  function strength() {
    if (!s.obs.length) return null;
    const k = s.k;
    return k >= 1.15 ? [T('Vivace'), 'top'] : k >= 0.85 ? [T('In forma'), 'good'] : k >= 0.6 ? [T('Un po\' lento'), 'meh'] : [T('Debole'), 'bad'];
  }

  // ---------- reminders ----------
  // What is due next, for the phone's calendar: it rings even with the app closed.
  function reminders() {
    const now = Date.now();
    if (s.create) return plan(s.create).filter((st) => !s.create.done[st.i] && st.at > now).map((st) => ({ t: st.at, title: st.title, text: st.body }));
    const out = [], n = nextFeed(), p = phase();
    if (p && !p.fridge && !p.f.peakSeen) out.push({ t: p.peak, title: T('Il lievito madre è al picco'), text: T('Ora è il momento di usarlo o di rinfrescarlo.') });
    if (n) out.push({ t: n, title: T('È ora di rinfrescare il lievito madre'), text: T('Rinfresco {r}: {g}.', { r: ratioTxt(), g: grams() }) });
    return out.filter((x) => x.t > now);
  }
  const icsButton = () => (reminders().length ? `<button type="button" class="btn alt" id="mdIcs">${esc(T('Promemoria nel calendario'))}</button>` : '');

  // ---------- creating a starter from scratch ----------
  function plan(c) {
    const at = (h) => c.start + h * H, out = [];
    let i = 0; const step = (h, title, body) => out.push({ i: i++, at: at(h), title, body });
    if (c.type === 'licoli') {
      step(0, T('Giorno 1: l\'impasto iniziale'), T('Mescola con una forchetta 50 g di farina di segale integrale (va bene anche un\'altra farina integrale) e 50 g di acqua tiepida a 35 °C, finché è omogeneo. Copri con un tovagliolo e lascia 48 ore a temperatura ambiente.'));
      for (let d = 3; d <= 7; d++) step(48 + 24 * (d - 3), T('Giorno {d}: rinfresco', { d }), T('Tieni 50 g del composto e butta il resto. Aggiungi 50 g di farina di grano tenero di media forza (una 0) e 50 g di acqua tiepida a 30 °C, mescola bene e copri con un tovagliolo. Un rinfresco ogni 24 ore. Segna il livello sul barattolo con un elastico.'));
      step(48 + 24 * 5, T('Giorno 8: è pronto?'), T('È pronto quando, entro 4-5 ore dal rinfresco, raddoppia di volume ed è pieno di bolle grandi. Se non ci arriva, continua con un rinfresco al giorno. Poi tienilo nella parte meno fredda del frigo (8-10 °C): resta fino a 3-4 giorni senza rinfresco.'));
    } else {
      step(0, T('Giorno 1: l\'impasto iniziale'), T('Sciacqua 50 g di uvetta in acqua calda e lasciala 20 minuti in 120 g di acqua; frulla tutto e impasta con 100 g di farina Manitoba e 50 g di farina 0. Mettilo in un barattolo di vetro ampio, chiuso senza guarnizione, e lascia 48 ore a temperatura ambiente.'));
      for (let k = 1; k <= 15; k++) step(48 * k, T('Giorno {d}: rinfresco', { d: 2 * k + 1 }), T('Prendi 150 g dal centro e butta il resto. Aggiungi 100 g di farina Manitoba, 50 g di farina 0 e 75 g di acqua; lavora fino a un panetto liscio e morbido ma non appiccicoso. Rimetti nel barattolo senza guarnizione, meglio a 22-28 °C. Un rinfresco ogni 48 ore.'));
      step(48 * 15 + 24, T('Giorno 32: è pronto?'), T('Dopo un mese di rinfreschi è maturo: dopo il rinfresco triplica di volume in circa 4 ore a 26-28 °C. Prima di usarlo la prima volta fagli il bagnetto: taglialo a fette, lascialo 20 minuti in 1 litro di acqua tiepida con 10 g di zucchero, strizzalo e rinfrescalo. In frigo basta un rinfresco a settimana.'));
    }
    return out;
  }

  function creationTimers(c, step, steps) {
    if (step < 0) return [];
    if (step === steps.length - 1) return [
      { label: 'Controlla il lievito madre', min: 240 },
      ...(c.type === 'solido' ? [{ label: 'Fine bagnetto', min: 20 }] : []),
    ];
    const timers = [];
    if (c.type === 'solido' && step === 0) timers.push({ label: 'Ammollo dell’uvetta', min: 20 });
    return timers;
  }

  function createTimerView(c, step, steps) {
    const timer = c.timer;
    if (timer) return `<div class="g-timer"><p>${esc(T(timer.label))}</p><div class="g-timer-controls">
      <span id="mdTimerClock">${timer.end > Date.now() ? Lab.clockText(timer.end - Date.now()) : esc(T('Tempo!'))}</span>
      <button type="button" class="btn alt" id="mdTimerStop">${esc(T('Ferma'))}</button>
    </div></div>`;
    return creationTimers(c, step, steps).map(({ label, min }, i) => `<div class="g-timer"><p>${esc(T(label))}</p><div class="g-timer-controls">
      <span>${Lab.clockText(min * 60000)}</span><button type="button" class="btn" data-md-timer="${i}">${esc(T('Avvia timer'))}</button>
    </div></div>`).join('');
  }

  // ---------- views ----------
  function bar(p) {
    if (!p || p.fridge) return '';
    const span = p.over - p.f.t, x = (t) => Math.max(0, Math.min(100, (t - p.f.t) / span * 100));
    return `<div class="md-rise" aria-hidden="true"><span class="md-fill" style="width:${x(p.now)}%"></span>
      <i class="md-mark" style="left:${x(p.double)}%"></i><i class="md-mark pk" style="left:${x(p.peak)}%"></i></div>
      <div class="md-rise-l"><span>${esc(T('rinfresco'))} ${HM(p.f.t)}</span><span>${esc(T('raddoppio'))} ~${HM(p.double)}</span><span>${esc(T('picco'))} ~${HM(p.peak)}</span></div>`;
  }
  function status() {
    const p = phase(); const now = Date.now();
    if (!p) return `<p class="md-big">${esc(T('Segna il primo rinfresco per sapere quando fare il prossimo.'))}</p>`;
    if (p.fridge) {
      const n = nextFeed();
      return `<p class="md-big">${esc(T('In frigo'))}</p><p class="small">${esc(n > now ? T('Prossimo rinfresco: {w}.', { w: A.when(n) }) : T('Rinfresco in ritardo: fallo appena puoi.'))}</p>`;
    }
    let big;
    if (now < p.double) big = T('Sta crescendo: raddoppia verso le {t}', { t: HM(p.double) });
    else if (now < p.peak) big = T('Ha raddoppiato: al picco verso le {t}', { t: HM(p.peak) });
    else if (now < p.over) big = T('È al picco: usalo ora o rinfrescalo');
    else big = T('Ha passato il picco: rinfrescalo');
    const n = nextFeed();
    return `<p class="md-big">${esc(big)}</p>${bar(p)}
      <p class="small">${esc(T('Stima per {r} a {t} °C.', { r: ratioTxt(p.f.r || s.r), t: num(p.f.temp || tRoom()) }))}${n ? ' ' + esc(T('Prossimo rinfresco: {w}.', { w: A.when(n) })) : ''}</p>
      ${p.f.peakSeen ? '' : `<div class="actions md-obs"><button type="button" class="btn alt" data-obs="double">${esc(T('Ha raddoppiato adesso'))}</button><button type="button" class="btn alt" data-obs="peak">${esc(T('È al picco adesso'))}</button></div>`}`;
  }
  function metrics() {
    const st = strength(), ph = peakHours(s.r, tRoom());
    const bars = s.obs.slice(0, 8).reverse().map((o) => `<i style="height:${Math.round(Math.max(12, Math.min(100, o.k * 50)))}%" title="${esc(num(Math.round(o.h * 10) / 10))} h"></i>`).join('');
    return `<div class="card md-met"><h3>${esc(T('Il tuo lievito'))}</h3>
      <div class="md-grid">
        <div><span class="lbl">${esc(T('Forza'))}</span><b class="fit ${st ? 'fit-' + st[1] : ''}">${esc(st ? st[0] : T('da scoprire'))}</b></div>
        <div><span class="lbl">${esc(T('Al picco in'))}</span><b>${esc(fmtH(ph))}</b><small>${esc(T('{r} a {t} °C', { r: ratioTxt(), t: num(tRoom()) }))}</small></div>
        <div><span class="lbl">${esc(T('Rinfreschi'))}</span><b>${s.log.length}</b><small>${esc(T('ultimi 30 giorni: {n}', { n: s.log.filter((x) => x.t > Date.now() - 30 * DAY).length }))}</small></div>
      </div>
      ${bars ? `<div class="md-bars" aria-hidden="true">${bars}</div><p class="small">${esc(T('Ogni barra è una crescita che hai segnato: più alta = più veloce della stima.'))}</p>` : ''}
      <p class="hint">${esc(s.obs.length ? T('Ho imparato da {n} crescite che hai segnato: le prossime stime tengono conto del tuo lievito.', { n: s.obs.length }) : T('Quando raddoppia o arriva al picco tocca il pulsante: imparo quanto è veloce il tuo lievito e le stime diventano tue.'))}</p></div>`;
  }
  function feedForm() {
    const rs = RATIOS[s.type];
    return `<div class="card md-feed"><h3>${esc(T('Nuovo rinfresco'))}</h3>
      <span class="lbl">${esc(T('Rapporto (lievito:farina:acqua)'))}</span>
      <div class="seg2" id="mdR">${rs.map(([v, l]) => `<button type="button" data-v="${v}" aria-checked="${s.r === v}">${l}</button>`).join('')}</div>
      <div class="pair"><label>${esc(T('Lievito che rinfreschi'))}<span class="unit"><input type="number" id="mdUse" inputmode="numeric" min="10" max="2000" step="10" value="${s.use}">g</span></label>
      <label>${esc(T('Temperatura'))}<span class="unit"><input type="number" id="mdTemp" inputmode="decimal" min="4" max="35" step="0.5" value="${A.units ? A.units.out(tRoom()) : tRoom()}">°C</span></label></div>
      <span class="lbl">${esc(T('Dove lo lasci'))}</span>
      <div class="seg2" id="mdWhere">${[['stanza', T('A temperatura ambiente')], ['frigo', T('In frigo')]].map(([v, l]) => `<button type="button" data-v="${v}" aria-checked="${s.where === v}">${esc(l)}</button>`).join('')}</div>
      <p class="md-grams">${esc(grams())}</p>
      <div class="actions"><button type="button" class="btn" id="mdFeedOk">${esc(T('Segna il rinfresco'))}</button><button type="button" class="btn alt" id="mdFeedNo">${esc(T('Annulla'))}</button></div></div>`;
  }
  function settings() {
    return `<div class="card md-set"><h3>${esc(T('Impostazioni'))}</h3>
      <span class="lbl">${esc(T('Tipo'))}</span><div class="seg2" id="mdType">${[['solido', T('Solido')], ['licoli', T('Licoli (liquido)')]].map(([v, l]) => `<button type="button" data-v="${v}" aria-checked="${s.type === v}">${esc(l)}</button>`).join('')}</div>
      <span class="lbl">${esc(T('Dove lo tieni'))}</span><div class="seg2" id="mdKeep">${[['stanza', T('A temperatura ambiente')], ['frigo', T('In frigo')]].map(([v, l]) => `<button type="button" data-v="${v}" aria-checked="${s.where === v}">${esc(l)}</button>`).join('')}</div>
      ${s.where === 'frigo' ? `<div class="pair"><label>${esc(T('Ogni quanti giorni'))}<input type="number" id="mdDays" inputmode="numeric" min="2" max="14" value="${s.fridgeDays}"></label><label>${esc(T('A che ora'))}<input type="time" id="mdFT" value="${s.fridgeTime}"></label></div>
        <p class="hint">${esc(s.type === 'licoli' ? T('In frigo (8-10 °C) il licoli resta 3-4 giorni senza rinfresco; prima di usarlo rinfrescalo e lascialo maturare a temperatura ambiente.') : T('In frigo basta un rinfresco a settimana; il giorno prima di usarlo fanne uno o due a temperatura ambiente.'))}</p>`
      : `<span class="lbl">${esc(T('Orari dei rinfreschi'))}</span><div class="md-times" id="mdTimes">${s.times.map((x, i) => `<span class="md-time"><input type="time" data-ti="${i}" value="${x}"><button type="button" class="linkbtn" data-tdel="${i}" aria-label="${esc(T('Togli'))}">×</button></span>`).join('')}${s.times.length < 4 ? `<button type="button" class="linkbtn" id="mdTAdd">+ ${esc(T('Aggiungi un orario'))}</button>` : ''}</div>
        <p class="hint">${esc(s.type === 'licoli' ? T('A temperatura ambiente il licoli va rinfrescato una volta al giorno.') : T('A temperatura ambiente il lievito solido va rinfrescato una volta al giorno.'))}</p>`}
      <div class="actions"><button type="button" class="linkbtn" id="mdResetK">${esc(T('Dimentica quello che ho imparato'))}</button><button type="button" class="linkbtn danger" id="mdOff">${esc(T('Non ho più un lievito madre'))}</button></div></div>`;
  }
  function createView() {
    const c = s.create, steps = plan(c), now = Date.now();
    const nextI = steps.findIndex((x) => !c.done[x.i]);
    return `<div class="card md-new"><div class="st-head"><h3>${esc(c.type === 'licoli' ? T('Creo un licoli') : T('Creo un lievito madre solido'))}</h3><button type="button" class="linkbtn danger" id="mdNewStop">${esc(T('Annulla'))}</button></div>
      <p class="small">${esc(T('Iniziato {w}. Tienilo a 22-28 °C; più freddo cresce più piano.', { w: A.when(c.start) }))}</p>
      <ol class="md-plan">${steps.map((x, k) => `<li class="${c.done[x.i] ? 'done' : k === nextI ? 'next' : ''}">
        <label><input type="checkbox" data-cdone="${x.i}"${c.done[x.i] ? ' checked' : ''}><span><b>${esc(x.title)}</b> <small>${esc(A.when(x.at))}${x.at < now && !c.done[x.i] && k === nextI ? ' · ' + esc(T('adesso')) : ''}</small></span></label>
        ${k === nextI || k === steps.length - 1 ? `<p>${esc(x.body)}</p>` : ''}</li>`).join('')}</ol>
      ${createTimerView(c, nextI, steps)}
      <div class="actions"><button type="button" class="btn" id="mdNewReady">${esc(T('È pronto: inizio a curarlo'))}</button>${icsButton()}</div>
      <p class="hint src">${esc(c.type === 'licoli' ? T('Metodo di Davide Longoni; segnali di maturazione di Molino Petra.') : T('Metodo di Gabriele Bonci e Piergiorgio Giorilli; frigo e bagnetto di Iginio Massari.'))}</p></div>`;
  }
  function startView() {
    return `<div class="card md-start"><h3>${esc(T('Hai già un lievito madre?'))}</h3>
      <p class="small">${esc(T('Ti dico quando rinfrescarlo, ti do le dosi e imparo quanto è veloce il tuo lievito.'))}</p>
      <div class="actions"><button type="button" class="btn" data-have="solido">${esc(T('Sì, solido'))}</button><button type="button" class="btn alt" data-have="licoli">${esc(T('Sì, liquido (licoli)'))}</button></div></div>
      <div class="card md-start"><h3>${esc(T('Crealo da zero'))}</h3>
      <p class="small">${esc(T('Giorno per giorno, rinfresco dopo rinfresco. Il licoli è pronto in circa una settimana, il solido in circa un mese.'))}</p>
      <div class="actions"><button type="button" class="btn alt" data-new="solido">${esc(T('Crea un lievito solido'))}</button><button type="button" class="btn alt" data-new="licoli">${esc(T('Crea un lievito liquido'))}</button></div></div>`;
  }
  function html() {
    const head = `<h2 class="tab-title">${esc(T('Lievito madre'))}</h2>`;
    if (s.create) return head + createView();
    if (!s.on) return head + startView();
    return head + `<div class="card md-now"><div class="st-head"><h3>${esc(s.type === 'licoli' ? T('Il mio licoli') : T('Il mio lievito madre'))}</h3><button type="button" class="linkbtn" id="mdSet">${esc(view === 'set' ? T('Fatto') : T('Impostazioni'))}</button></div>
        ${status()}
        ${feeding ? '' : `<div class="actions"><button type="button" class="btn" id="mdFeed">${esc(T('Ho rinfrescato'))}</button>${icsButton()}</div>`}</div>
      ${feeding ? feedForm() : ''}
      ${view === 'set' ? settings() : ''}
      ${metrics()}
      ${s.log.length ? `<details class="st-log card"><summary>${esc(T('Ultimi rinfreschi'))}</summary><ul>${s.log.slice(0, 15).map((x) => `<li>${esc(new Date(x.t).toLocaleDateString(I18N.locale, { weekday: 'short', day: 'numeric', month: 'short' }) + ' ' + I18N.time(x.t))}${x.r ? ' · ' + esc(ratioTxt(x.r)) : ''}${x.temp ? ' · ' + num(x.temp) + ' °C' : ''}${(x.where || '') === 'frigo' ? ' · ' + esc(T('frigo')) : ''}${x.peakH ? ' · ' + esc(T('picco in {h}', { h: fmtH(x.peakH) })) : ''}</li>`).join('')}</ul></details>` : ''}`;
  }

  // ---------- events ----------
  function learn(kind) {
    const f = last(); if (!f) return;
    const hObs = (Date.now() - f.t) / H; if (hObs < 0.5) return;
    const hPeak = kind === 'double' ? hObs / 0.7 : hObs;
    const pred = peakHours(f.r || s.r, f.temp || tRoom(), 1);   // without the personal factor
    const kObs = Math.max(0.25, Math.min(4, pred / hPeak));
    s.k = Math.max(0.3, Math.min(3, s.obs.length ? s.k * 0.6 + kObs * 0.4 : kObs));
    s.obs.unshift({ t: Date.now(), k: kObs, h: hPeak, r: f.r || s.r, temp: f.temp || tRoom() }); s.obs = s.obs.slice(0, 30);
    f.peakSeen = true; f.peakH = Math.round(hPeak * 10) / 10;
    save(); paint();
  }
  function paint() {
    if (!box || !box.isConnected) return;
    box.innerHTML = html();
    const $ = (id) => document.getElementById(id);
    const on = (id, fn, ev = 'onclick') => { const el = $(id); if (el) el[ev] = fn; };
    box.querySelectorAll('[data-have]').forEach((b) => b.onclick = () => { s.on = true; s.type = b.dataset.have; s.r = 1; s.times = s.type === 'licoli' ? ['08:00', '20:00'] : ['09:00']; view = 'set'; feeding = true; save(); paint(); });
    box.querySelectorAll('[data-new]').forEach((b) => b.onclick = () => { s.create = { type: b.dataset.new, start: Date.now(), done: {} }; save(); paint(); window.scrollTo(0, 0); });
    box.querySelectorAll('[data-obs]').forEach((b) => b.onclick = () => learn(b.dataset.obs));
    on('mdSet', () => { view = view === 'set' ? 'main' : 'set'; paint(); });
    on('mdFeed', () => { feeding = true; paint(); });
    on('mdFeedNo', () => { feeding = false; paint(); });
    const seg = (id, fn) => { const el = $(id); if (el) el.onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) { fn(b.dataset.v); save(); paint(); } }; };
    seg('mdR', (v) => { s.r = Number(v); });
    seg('mdWhere', (v) => { s.where = v; });
    seg('mdKeep', (v) => { s.where = v; });
    seg('mdType', (v) => { s.type = v; s.r = 1; if (s.where === 'stanza') s.times = v === 'licoli' ? ['08:00', '20:00'] : ['09:00']; });
    on('mdUse', (e) => { const v = Number(e.target.value); if (v >= 10 && v <= 2000) { s.use = v; save(); const g = box.querySelector('.md-grams'); if (g) g.textContent = grams(); } }, 'oninput');
    on('mdFeedOk', () => {
      const tv = $('mdTemp') ? Number($('mdTemp').value.replace(',', '.')) : NaN, t = A.units ? A.units.in(tv) : tv;
      if (t >= 4 && t <= 35) s.temp = t;
      s.log.unshift({ t: Date.now(), r: s.r, use: s.use, temp: s.where === 'frigo' ? null : tRoom(), where: s.where, k: s.k }); s.log = s.log.slice(0, 80);
      feeding = false; save(); paint();
    });
    on('mdDays', (e) => { const v = Number(e.target.value); if (v >= 2 && v <= 14) { s.fridgeDays = v; save(); } }, 'onchange');
    on('mdFT', (e) => { if (e.target.value) { s.fridgeTime = e.target.value; save(); } }, 'onchange');
    box.querySelectorAll('[data-ti]').forEach((el) => el.onchange = () => { if (el.value) { s.times[Number(el.dataset.ti)] = el.value; s.times.sort(); save(); paint(); } });
    box.querySelectorAll('[data-tdel]').forEach((b) => b.onclick = () => { s.times.splice(Number(b.dataset.tdel), 1); save(); paint(); });
    on('mdTAdd', () => { s.times.push(s.times.length ? '20:00' : '09:00'); save(); paint(); });
    on('mdIcs', () => exportIcs(reminders(), 'La Madia'));
    on('mdResetK', () => { s.k = 1; s.obs = []; save(); paint(); });
    hold($('mdOff'), T('Cancello il lievito madre e i suoi rinfreschi da questo dispositivo?'), () => { s = Object.assign({}, DEF); view = 'main'; save(); paint(); });
    // creation
    box.querySelectorAll('[data-cdone]').forEach((el) => el.onchange = () => { s.create.done[el.dataset.cdone] = el.checked; save(); paint(); });
    box.querySelectorAll('[data-md-timer]').forEach((el) => el.onclick = () => {
      const c = s.create, steps = plan(c);
      const option = creationTimers(c, steps.findIndex((x) => !c.done[x.i]), steps)[Number(el.dataset.mdTimer)];
      if (!option) return;
      c.timer = { ...option, end: Date.now() + option.min * 60000 };
      save(); paint();
    });
    on('mdTimerStop', () => { delete s.create.timer; save(); paint(); });
    on('mdNewStop', () => { if (confirm(T('Interrompo la creazione del lievito madre?'))) { s.create = null; save(); paint(); } });
    on('mdNewReady', () => {
      const c = s.create; s.create = null; s.on = true; s.type = c.type; s.r = 1; s.use = c.type === 'licoli' ? 50 : 150; s.fridgeDays = c.type === 'licoli' ? 4 : 7;
      s.times = c.type === 'licoli' ? ['08:00', '20:00'] : ['09:00'];
      s.log.unshift({ t: Date.now(), r: 1, use: s.use, temp: tRoom(), where: 'stanza', k: s.k }); save(); paint();
    });
  }
  defineApi(Starter, { ready: true, mount(el) { box = el; paint(); }, refresh: paint, peakHours, plan });
  setInterval(() => {
    const timer = s.create?.timer, clock = box?.querySelector('#mdTimerClock');
    if (!timer || !clock || box.hidden || document.visibilityState !== 'visible') return;
    const left = timer.end - Date.now();
    clock.textContent = left > 0 ? Lab.clockText(left) : T('Tempo!');
    clock.classList.toggle('over', left <= 0);
    if (left <= 0 && !timer.rang) { timer.rang = true; save(); Lab.beep(); }
  }, 1000);
  setInterval(() => { if (box && box.isConnected && !box.hidden && document.visibilityState === 'visible' && !box.contains(document.activeElement)) paint(); }, 60000);
}
