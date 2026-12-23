// Guided setup in four steps (dough and tools, flour, quantity, time), each one a page with a few
// questions and a live result at the bottom, a tab strip to move between the steps already seen,
// and "Calcola la ricetta" at the end. Every answer goes straight into the normal settings, so
// closing it half way keeps what was chosen. A switch in the menu turns it on or off (madia.wizard).
import { I18N, T } from './i18n.js';
import * as Engine from './engine.js';
import { openDialog } from './dialogs.js';
import { FlourInfo } from './flourinfo.js';
import { ImpastiApp } from './app.js';
import { afterInit, defineApi } from './boot.js';
import { toast } from './app/share.js';
import { slide } from './app/motion.js';

export const Wizard = {};

export function init() {
  const A = ImpastiApp, E = Engine;
  if (!A) return;
  const $ = (id) => document.getElementById(id);
  const esc = A.esc;
  const KEY = 'madia.wizard';
  const isOn = () => { try { return localStorage.getItem(KEY) !== '0'; } catch { return true; } };
  function setOn(on) {
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch {}
    paint();
  }

  // ---------- entry card and menu switch ----------
  // A card with its own close: once the setup is known, the person can put it away (it comes back from the menu).
  const card = document.createElement('div');
  card.className = 'wiz-card'; card.id = 'wizCard';
  card.innerHTML = `<button type="button" class="wiz-open"><svg aria-hidden="true"><use href="#i-steps"/></svg><span><b>${esc(T('Imposta la ricetta'))}</b><small>${esc(T('Qualche domanda semplice e preparo io la ricetta'))}</small></span><svg class="chev" aria-hidden="true"><use href="#i-chev"/></svg></button><button type="button" class="wiz-x" aria-label="${esc(T('Non mostrare più'))}">✕</button>`;
  card.querySelector('.wiz-open').onclick = () => open();
  card.querySelector('.wiz-x').onclick = () => { setOn(false); toast(T('Puoi riattivarlo dal menu.')); };
  const view = $('viewImpasto');
  view.insertBefore(card, $('catBar'));
  const seg = $('wizList');
  function paint() {
    const on = isOn();
    card.hidden = !on;
    if (seg) for (const b of seg.children) b.setAttribute('aria-checked', String((b.dataset.v === '1') === on));
  }
  if (seg) seg.onclick = (e) => { const b = e.target.closest('button'); if (b) setOn(b.dataset.v === '1'); };

  // ---------- helpers ----------
  const dlg = document.createElement('dialog');
  dlg.className = 'guide wiz'; dlg.id = 'wizard'; dlg.setAttribute('aria-label', T('Imposta la ricetta'));
  document.body.appendChild(dlg);
  let idx = 0, reached = 0, done = new Set(), cat = null, customBake = false, customStart = false, flourMode = 'cat', fq = '', mixQ = '';
  const st = () => A.state(), P = () => E.PRODUCTS[st().product];
  const U = A.units || { out: (x) => x, in: (x) => x, step: (d) => d };
  const pref = () => st().leaven === 'biga' || st().leaven === 'poolish';
  const at = (dayOff, h, m) => { const d = new Date(); d.setDate(d.getDate() + dayOff); d.setHours(h, m, 0, 0); return d.getTime(); };
  const toLocal = (ms) => { const d = new Date(ms), z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`; };
  const norm = (x) => String(x).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const midW = (f) => Math.round((f.w[0] + f.w[1]) / 2);
  const opt = (v, title, sub, on) => `<button type="button" class="opt" role="radio" data-v="${esc(v)}" aria-checked="${!!on}"><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</button>`;
  const tile = (v, icon, title, on) => `<button type="button" class="wz-tile" role="radio" data-v="${esc(v)}" aria-checked="${!!on}"><svg aria-hidden="true"><use href="#${icon}"/></svg><b>${esc(title)}</b></button>`;
  const stepper = (id, val, unit, d) => `<div class="stepper big"><button type="button" data-wd="${-d}" data-wt="${id}" aria-label="${esc(T('Meno'))}">−</button><span class="unit"><input type="number" id="${id}" inputmode="decimal" value="${esc(val)}">${unit}</span><button type="button" data-wd="${d}" data-wt="${id}" aria-label="${esc(T('Più'))}">+</button></div>`;
  const sec = (title, sub, inner) => `<section class="wz-sec"><h3>${esc(title)}</h3>${sub ? `<p class="wz-sub">${esc(sub)}</p>` : ''}${inner}</section>`;
  const fitBadge = (fit) => `<span class="fit fit-${['bad', 'meh', 'good', 'top'][fit.level]}">${esc(fit.label)}</span>`;
  const alerts = (errOnly) => {
    const r = A.last; if (!r) return '';
    if (r.error) return `<div class="warn err">${esc(r.error)}</div>`;
    if (errOnly) return '';
    return (r.warnings || []).map((t) => `<div class="warn">${esc(t)}</div>`).join('');
  };
  const CHECK = '<svg class="wz-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const curFlour = () => st().flourId && A.flourById(st().flourId);

  // ---------- the four steps ----------
  const STEPS = [
    { id: 'what', name: T('Impasto'), title: () => T('Cosa prepariamo?'),
      body() {
        const cats = A.cats();
        cat = cat || (cats.find(([, , l]) => l.includes(st().product)) || cats[0])[0];
        const list = (cats.find(([c]) => c === cat) || cats[0])[2];
        const m = st().method || 'mano';
        return `<div class="cats tabs-u wiz-cats" role="tablist">${cats.map(([c, n]) => `<button type="button" role="tab" data-cat="${esc(c)}" aria-selected="${c === cat}">${A.catIcon(c)}${esc(n)}</button>`).join('')}</div>
          <div class="grid wiz-grid" role="radiogroup">${list.map((p) => `<button type="button" role="radio" data-p="${esc(p)}" aria-checked="${!A.blank && p === st().product}">${A.icon(p)}${esc(A.short(p))}</button>`).join('')}</div>
          <p class="g-text wiz-desc">${!A.blank && list.includes(st().product) ? `<b>${esc(A.short(st().product))}</b> ${esc(A.desc(st().product))}` : ''}</p>
          <details class="wz-equipment" id="wzEquipment"><summary>${T('Attrezzatura (facoltativo)')}</summary>
          ${sec(T('Con cosa impasti?'), T('Cambia i tempi di impasto e quanto si scalda l\'impasto.'), `<div class="wz-tiles" id="wzMethod" role="radiogroup">${tile('mano', 'i-knead', T('A mano'), m === 'mano')}${tile('planetaria', 'i-mixer', T('Planetaria'), m === 'planetaria')}${tile('spirale', 'i-spiral', T('Spirale'), m === 'spirale')}</div>`)}
          ${sec(T('Dove cuoci?'), '', `<div class="options" id="wzOven">${$('ovenList').innerHTML}</div>`)}</details>`;
      },
      bind(b) {
        b.querySelectorAll('[data-cat]').forEach((x) => x.onclick = () => { cat = x.dataset.cat; render(); });
        b.querySelectorAll('[data-p]').forEach((x) => x.onclick = () => { A.pickStyle(x.dataset.p); render(); });
        $('wzMethod').onclick = (e) => { const x = e.target.closest('[data-v]'); if (x) { A.change((s) => { s.method = x.dataset.v; }); render(); } };
        const box = $('wzOven');
        for (const x of box.children) x.setAttribute('aria-checked', String(x.dataset.v === (st().oven || 'casa')));
        box.onclick = (e) => { const x = e.target.closest('button'); if (x) { A.change((s) => { s.oven = x.dataset.v; }); render(); } };
      },
      live() {
        if (A.blank) return null;
        const r = A.last, w = r && !r.error ? r.wRange : null;
        return [T('Acqua dello stile'), `${A.num(P().hyd)}%`, w ? T('Farina consigliata W {a}-{b}', { a: w[0], b: w[1] }) : ''];
      },
      ok: () => !A.blank && A.cats().some(([c, , l]) => c === cat && l.includes(st().product)) },

    { id: 'flour', name: T('Farina'), title: () => T('Cosa hai in dispensa?'),
      body() {
        const modes = [['cat', T('Catalogo')], ['own', T('I miei valori')], ['mix', T('Mix di 2 farine')]];
        let h = `<div class="seg2 wz-modes" id="wzFMode" role="tablist">${modes.map(([k, l]) => `<button type="button" role="tab" data-v="${k}" aria-checked="${flourMode === k}">${esc(l)}</button>`).join('')}</div>`;
        const f = curFlour();
        if (flourMode === 'own') {
          const s = st();
          h += `<p class="wz-sub">${esc(T('Leggi la forza (W) o le proteine sulla confezione: basta uno dei due.'))}</p>
            <div class="pair"><label>${esc(T('Forza W'))}<input type="number" id="wzW" inputmode="numeric" step="10" min="80" max="500" value="${f ? '' : esc(s.w || '')}" placeholder="280"></label>
            <label>${esc(T('Proteine'))}<span class="unit"><input type="number" id="wzProt" inputmode="decimal" step="0.5" min="5" max="20" value="${f ? '' : esc(s.protein || '')}" placeholder="12,5">%</span></label></div>`;
        } else if (flourMode === 'mix' && f) {
          const s = st(), f2 = s.flourId2 && A.flourById(s.flourId2);
          h += pickedCard(f, true);
          if (f2) {
            const lo = Math.min(midW(f), midW(f2)), hi = Math.max(midW(f), midW(f2)), w = A.last && A.last.w;
            h += `<div class="picked mix"><b>${esc(T('Mix con {x}', { x: f2.n }))}</b><span>${esc(f2.m)} · ${esc(A.flourLabel(f2))}</span>
              <label class="mixrow">${esc(T('Seconda farina:'))} <output id="wzMixOut">${s.flourPct2}%</output><input type="range" id="wzMixPct" min="10" max="90" step="5" value="${s.flourPct2}"></label>
              <span id="wzMixW">${esc(T('W medio'))} ${w || ''}</span>
              ${hi - lo >= 20 ? `<div class="fi-blend"><label>${esc(T('W che vuoi'))}<input type="number" id="wzMixT" inputmode="numeric" step="10" min="${lo}" max="${hi}" placeholder="${Math.round((lo + hi) / 20) * 10}"></label><output id="wzMixT2"></output></div>` : ''}
              <div class="row"><button type="button" id="wzMixOff">${esc(T('Togli il mix'))}</button></div></div>`;
          } else {
            h += `<p class="wz-sub">${esc(T('Cerca la seconda farina del mix.'))}</p><input type="search" id="wzMixQ" value="${esc(mixQ)}" placeholder="${esc(T('Cerca farina, molino o W (es. 300)'))}" autocomplete="off"><div id="wzMixList" class="wz-flist">${flourList(mixQ, f.id)}</div>`;
          }
        } else if (flourMode === 'mix') {
          h += `<p class="wz-sub">${esc(T('Prima scegli la farina principale nel catalogo, poi la seconda.'))}</p><input type="search" id="wzQ" value="${esc(fq)}" placeholder="${esc(T('Cerca farina, molino o W (es. 300)'))}" autocomplete="off"><div id="wzList" class="wz-flist">${flourList(fq)}</div>`;
        } else if (f) {
          h += pickedCard(f, false);
        } else {
          h += `<input type="search" id="wzQ" value="${esc(fq)}" placeholder="${esc(T('Cerca farina, molino o W (es. 300)'))}" autocomplete="off"><div id="wzList" class="wz-flist">${flourList(fq)}</div>
            <p class="hint">${esc(T('Non la trovi o non la sai? Vai avanti: la puoi scegliere anche dopo.'))}</p>`;
        }
        h += sec(T('Quanta acqua?'), '', `<div id="wzWaterBox">${water()}</div>`);
        return h;
      },
      bind(b) {
        $('wzFMode').onclick = (e) => { const x = e.target.closest('[data-v]'); if (x) { flourMode = x.dataset.v; render(); } };
        const q = $('wzQ');
        if (q) q.oninput = () => { fq = q.value; $('wzList').innerHTML = flourList(fq); };
        const mq = $('wzMixQ');
        if (mq) mq.oninput = () => { mixQ = mq.value; $('wzMixList').innerHTML = flourList(mixQ, st().flourId); };
        b.addEventListener('click', (e) => {
          const it = e.target.closest('[data-fid]');
          if (it) {
            if (flourMode === 'mix' && st().flourId && it.closest('#wzMixList')) A.useBlend(st().flourId, it.dataset.fid, 30);
            else A.setFlour(it.dataset.fid);
            fq = ''; mixQ = ''; render(); return;
          }
          if (e.target.closest('#wzFChange')) { A.setFlour(null); render(); return; }
          if (e.target.closest('#wzFInfo') && FlourInfo.ready) { FlourInfo.open(st().flourId); $('sheet-flourinfo').addEventListener('close', () => { if (dlg.open) render(); }, { once: true }); return; }
          if (e.target.closest('#wzMixOff')) { A.setFlour(st().flourId); render(); }
        });
        const w = $('wzW'), pr = $('wzProt');
        if (w) w.oninput = () => { const v = Number(w.value); if (st().flourId) A.setFlour(null); A.change((s) => { s.w = v >= 80 && v <= 500 ? v : ''; if (s.w) s.protein = ''; }); if (st().w) pr.value = ''; refresh(); };
        if (pr) pr.oninput = () => { const v = Number(pr.value.replace(',', '.')); if (st().flourId) A.setFlour(null); A.change((s) => { s.protein = v >= 5 && v <= 20 ? v : ''; if (s.protein) s.w = ''; }); if (st().protein) w.value = ''; refresh(); };
        const mp = $('wzMixPct');
        if (mp) mp.oninput = () => { A.change((s) => { s.flourPct2 = Number(mp.value); }); $('wzMixOut').textContent = mp.value + '%'; $('wzMixW').textContent = `${T('W medio')} ${A.last.w || ''}`; rewater(); refresh(); };
        const mt = $('wzMixT');
        if (mt) mt.oninput = () => {
          const f = curFlour(), f2 = A.flourById(st().flourId2), p = E.blendFor(midW(f), midW(f2), Number(mt.value));
          $('wzMixT2').textContent = p == null ? T('Fuori portata') : T('{a}% {x} + {b}% {y}', { a: 100 - p, x: f.n, b: p, y: f2.n });
          if (p != null) { A.change((s) => { s.flourPct2 = p; }); mp.value = p; $('wzMixOut').textContent = p + '%'; $('wzMixW').textContent = `${T('W medio')} ${A.last.w || ''}`; rewater(); refresh(); }
        };
        bindWater();
      },
      live() {
        const r = A.last, hyd = r && !r.error ? r.hyd : A.pp().hyd;
        return [T('Acqua da pesare'), `${Math.round(hyd * 10)} g`, T('per 1 kg di farina')];
      } },

    { id: 'qty', name: T('Quantità'), title: () => (P().tray ? T('Quante teglie, e di che misura?') : T('Quanto impasto prepariamo?')),
      body() {
        const p = A.pp(), T0 = P().tray;
        let h = `<span class="lbl">${esc(P().qtyLabel)}</span>${stepper('wzPieces', p.pieces, '', 1)}`;
        if (T0) {
          h += `<span class="lbl">${esc(T('Forma della teglia'))}</span><div class="seg2" id="wzShape"><button type="button" data-v="rett" aria-checked="${p.trayShape !== 'tonda'}">${esc(T('Rettangolare'))}</button><button type="button" data-v="tonda" aria-checked="${p.trayShape === 'tonda'}">${esc(T('Tonda'))}</button></div>`
            + (p.trayShape === 'tonda'
              ? `<div class="pair"><label>${esc(T('Diametro'))}<span class="unit"><input type="number" id="wzD" inputmode="decimal" value="${p.trayD}">cm</span></label></div>`
              : `<div class="pair"><label>${esc(T('Lunghezza'))}<span class="unit"><input type="number" id="wzL" inputmode="decimal" value="${p.trayL}">cm</span></label><label>${esc(T('Larghezza'))}<span class="unit"><input type="number" id="wzWd" inputmode="decimal" value="${p.trayW}">cm</span></label></div>`)
            + `<p class="hint" id="wzTrayHint">${esc(T('Misura il fondo della teglia: l\'impasto giusto lo calcolo io ({g} g per teglia).', { g: A.trayWeight(p) }))}</p>`;
        } else {
          const def = P().pieceW;
          h += `<span class="lbl">${esc(P().wLabel)}</span>${stepper('wzPieceW', p.pieceW, 'g', 10)}<p class="hint">${esc(T('Se non sai, lascia {g} g: è la misura classica di questo stile.', { g: def }))}</p>`;
        }
        return h;
      },
      bind(b) {
        const num = (id) => { const v = Number(String(($(id) || {}).value || '').replace(',', '.')); return v > 0 ? v : null; };
        const apply = () => {
          A.change((s, p) => {
            const n = num('wzPieces'); if (n) p.pieces = Math.min(60, Math.round(n));
            if (P().tray) { for (const [id, k] of [['wzD', 'trayD'], ['wzL', 'trayL'], ['wzWd', 'trayW']]) { const v = num(id); if (v) p[k] = v; } }
            else { const w = num('wzPieceW'); if (w >= 5) p.pieceW = w; }
          });
          const th = $('wzTrayHint'); if (th) th.textContent = T('Misura il fondo della teglia: l\'impasto giusto lo calcolo io ({g} g per teglia).', { g: A.trayWeight(A.pp()) });
          refresh();
        };
        b.querySelectorAll('input').forEach((x) => x.oninput = apply);
        const sh = $('wzShape'); if (sh) sh.onclick = (e) => { const x = e.target.closest('button'); if (x) { A.change((s, p) => { p.trayShape = x.dataset.v; }); render(); } };
        stepperBind(b, apply);
      },
      live() {
        const p = A.pp(), each = P().tray ? A.trayWeight(p) : p.pieceW, tot = each * (p.pieces || 1);
        return [T('Impasto in tutto'), A.fmtG(tot), P().tray ? T('{n} × {g} g per teglia', { n: p.pieces, g: each }) : T('{n} × {g} g', { n: p.pieces, g: each })];
      } },

    { id: 'time', name: T('Tempo'), title: () => T('Quando impastiamo?'),
      body() {
        const s = st(), now = Date.now(), bakes = [];
        const addB = (t, label) => { if (t - now > 2 * 3.6e6) bakes.push([t, label]); };
        addB(at(0, 20, 0), T('Stasera {h}', { h: I18N.time(at(0, 20, 0)) }));
        addB(at(1, 12, 30), T('Domani {h}', { h: I18N.time(at(1, 12, 30)) }));
        addB(at(1, 20, 0), T('Domani {h}', { h: I18N.time(at(1, 20, 0)) }));
        addB(at(2, 12, 30), T('Dopodomani {h}', { h: I18N.time(at(2, 12, 30)) }));
        addB(at(2, 20, 0), T('Dopodomani {h}', { h: I18N.time(at(2, 20, 0)) }));
        const bhit = bakes.some(([t]) => t === s.bake);
        const n0 = new Date(); n0.setMinutes(Math.ceil((n0.getMinutes() + (n0.getSeconds() || n0.getMilliseconds() ? 1 : 0)) / 5) * 5, 0, 0);
        const starts = [[n0.getTime(), T('Adesso')]];
        const addS = (t, label) => { if (t > n0.getTime() + 30 * 60000 && s.bake - t >= 2 * 3.6e6) starts.push([t, label]); };
        addS(n0.getTime() + 3.6e6, T('Tra un\'ora'));
        addS(at(0, 18, 0), T('Oggi {h}', { h: I18N.time(at(0, 18, 0)) }));
        addS(at(0, 21, 0), T('Stasera {h}', { h: I18N.time(at(0, 21, 0)) }));
        addS(at(1, 8, 0), T('Domattina {h}', { h: I18N.time(at(1, 8, 0)) }));
        addS(at(1, 13, 0), T('Domani {h}', { h: I18N.time(at(1, 13, 0)) }));
        const shit = starts.some(([t]) => t === s.start);
        const chip = (id, list, cur, custom, otherLabel) => `<div class="quick wz-quick" id="${id}">${list.map(([t, l]) => `<button type="button" data-v="${t}" aria-pressed="${!custom && t === cur}">${esc(l)}</button>`).join('')}<button type="button" data-v="x" aria-pressed="${custom || !list.some(([t]) => t === cur)}">${esc(otherLabel)}</button></div>`;
        const tR = s.tRoom || 21, I = A.leavenInfo;
        const temps = [[18, T('Fresca')], [21, T('Normale')], [25, T('Calda')], [28, T('Molto calda')]];
        let h = sec(T('Quando vuoi infornare?'), T('Pensa a quando vuoi mangiare: l\'orario di partenza lo trovo io.'),
          chip('wzBakeList', bakes, s.bake, customBake, T('Altro')) + (customBake || !bhit ? `<input type="datetime-local" class="wz-dt" id="wzBake" value="${toLocal(s.bake)}">` : ''));
        h += sec(T('Quando inizi a impastare?'), T('Più tempo dai all\'impasto, meno lievito serve.'),
          chip('wzStartList', starts, s.start, customStart, T('Altro')) + (customStart || !shit ? `<input type="datetime-local" class="wz-dt" id="wzStart" value="${toLocal(s.start)}">` : ''));
        h += sec(T('Quanto fa caldo in cucina?'), T('Dove lieviterà l\'impasto.'),
          `<div class="quick wz-quick" id="wzTempList">${temps.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${v === tR}">${esc(l)} · ${v} °C</button>`).join('')}</div>${stepper('wzTRoom', U.out(tR), '°C', U.step(0.5))}`);
        if (!P().noYeast) {
          const subs = { diretto: T('Il più semplice: va bene se è la prima volta.'), biga: I.biga[1], poolish: I.poolish[1], madre: I.madre[1] };
          let lv = `<div class="options" id="wzLeaven">${Object.keys(I).map((k) => opt(k, I[k][0], subs[k], s.leaven === k)).join('')}</div>`;
          if (s.leaven === 'diretto') lv += `<div class="seg2" id="wzYeast">${[['fresco', T('Fresco (cubetto)')], ['secco', T('Secco attivo')], ['istantaneo', T('Istantaneo')]].map(([v, l]) => `<button type="button" data-v="${v}" aria-checked="${s.yeastType === v}">${esc(l)}</button>`).join('')}</div>`;
          if (s.leaven === 'madre') lv += `<div class="seg2" id="wzMadre">${[['solido', T('Solido')], ['licoli', T('Licoli (liquido)')]].map(([v, l]) => `<button type="button" data-v="${v}" aria-checked="${s.madreType === v}">${esc(l)}</button>`).join('')}</div>`;
          h += sec(T('Con che lievito?'), '', lv);
          if (!pref()) {
            h += `<button type="button" class="wz-switch" id="wzFridge" role="switch" aria-checked="${!!s.fridge}"><svg aria-hidden="true"><use href="#i-cold"/></svg><span><b>${esc(T('Maturazione in frigo'))}</b><small>${esc(s.fridge ? T('Più sapore, e puoi prepararlo uno o due giorni prima.') : T('Più semplice: tutto a temperatura ambiente.'))}</small></span><i></i></button>`;
            if (s.fridge) h += `<span class="lbl">${esc(T('Temperatura del frigo'))}</span>${stepper('wzTFridge', U.out(s.tFridge === '' ? 4 : s.tFridge ?? 4), '°C', U.step(0.5))}<p class="hint">${esc(T('Molti frigoriferi di casa stanno a 6-8 °C, non a 4: se puoi misuralo con un termometro.'))}</p>`;
          }
        }
        return h + `<div id="wzAlerts">${alerts()}</div>`;
      },
      bind(b) {
        const pick = (id, custom, set) => { $(id).onclick = (e) => { const x = e.target.closest('button'); if (!x) return; if (x.dataset.v === 'x') custom(true); else { custom(false); set(Number(x.dataset.v)); } render(); }; };
        pick('wzBakeList', (v) => { customBake = v; }, (t) => A.change((s) => { s.bake = t; if (s.start >= s.bake) s.start = Date.now(); }));
        pick('wzStartList', (v) => { customStart = v; }, (t) => A.change((s) => { s.start = t; }));
        const ib = $('wzBake'); if (ib) ib.onchange = () => { const t = new Date(ib.value).getTime(); if (t) { A.change((s) => { s.bake = t; }); render(); } };
        const is = $('wzStart'); if (is) is.onchange = () => { const t = new Date(is.value).getTime(); if (t) { A.change((s) => { s.start = t; }); render(); } };
        const setT = (v) => { if (v >= 10 && v <= 35) A.change((s) => { s.tRoom = v; }); };
        $('wzTempList').onclick = (e) => { const x = e.target.closest('button'); if (x) { setT(Number(x.dataset.v)); render(); } };
        const tr = $('wzTRoom'); tr.oninput = () => { setT(U.in(Number(tr.value.replace(',', '.')))); refresh(); };
        const lv = $('wzLeaven'); if (lv) lv.onclick = (e) => { const x = e.target.closest('button'); if (x) { A.change((s) => { s.leaven = x.dataset.v; }); render(); } };
        const y = $('wzYeast'); if (y) y.onclick = (e) => { const x = e.target.closest('button'); if (x) { A.change((s) => { s.yeastType = x.dataset.v; }); render(); } };
        const m = $('wzMadre'); if (m) m.onclick = (e) => { const x = e.target.closest('button'); if (x) { A.change((s) => { s.madreType = x.dataset.v; }); render(); } };
        const fr = $('wzFridge'); if (fr) fr.onclick = () => { A.change((s) => { s.fridge = !s.fridge; }); render(); };
        const tf = $('wzTFridge');
        const setFridgeTemperature = () => {
          if (!tf?.value.trim()) return;
          const v = U.in(Number(tf.value.replace(',', '.')));
          if (v >= 0 && v <= 12) A.change(s => { s.tFridge = v; });
        };
        if (tf) tf.oninput = () => { setFridgeTemperature(); refresh(); };
        stepperBind(b, () => { if (tr) setT(U.in(Number(tr.value.replace(',', '.')))); setFridgeTemperature(); refresh(); });
      },
      live() {
        const r = A.last;
        if (!r || r.error) return [T('Lievito'), '—', ''];
        const yeasts = r.sections.filter(s => s.k !== 'refresh').flatMap(s => s.rows.filter(row => row.k === 'yeast' || row.k === 'madre'));
        const weight = yeasts.reduce((total, row) => total + row.g, 0);
        return [yeasts[0]?.name || T('Lievito'), weight ? A.fmtG(weight) : '—', T('{h} in tutto, dall\'impasto all\'infornata', { h: A.fmtH(r.totalH) })];
      },
      ok: () => !(A.last && A.last.error) },
  ];

  // Selected flour: name, mill, W and type, fit for the chosen style, link to its sheet.
  function pickedCard(f, mix) {
    const fit = E.flourFit(f, st().product);
    return `<div class="wz-picked"><div class="wz-ph"><b>${CHECK}${esc(f.n)}</b><span>${esc(f.m)}</span></div>
      <div class="wz-pstats"><div><span>${esc(T('Forza'))}</span><b>${esc(A.flourLabel(f))}</b></div><div><span>${esc(T('Tipo'))}</span><b>${esc(f.t || '—')}</b></div></div>
      <div class="wz-pfit"><span>${esc(T('Per {s}', { s: A.short(st().product) }))}</span>${fitBadge(fit)}</div>${fit.why ? `<p class="wz-sub">${esc(fit.why)}</p>` : ''}
      <div class="row"><button type="button" class="linkbtn" id="wzFInfo">${esc(T('Scheda della farina'))}</button>${mix ? '' : `<button type="button" class="linkbtn" id="wzFChange">${esc(T('Cambia farina'))}</button>`}</div></div>`;
  }
  // Flours that match the search, or the best ones for this style (favourites first).
  function flourList(q, skip) {
    const toks = norm(q.trim()).split(/\s+/).filter(Boolean), key = st().product;
    let list = A.flours().filter((f) => f.id !== skip);
    if (toks.length) {
      list = list.filter((f) => toks.every((t) => {
        const n = Number(t.replace(/^w/, '')); if (n >= 80 && n <= 500) return f.w[0] - 15 <= n && n <= f.w[1] + 15;
        return norm(`${f.m} ${f.n} ${f.t ? 'tipo ' + f.t : ''}`).includes(t);
      })).slice(0, 30);
    } else {
      const r = A.last && !A.last.error ? A.last.wRange : E.styleW(P()), mid = (r[0] + Math.min(r[1], 450)) / 2;
      list = list.map((f) => [f, E.flourFit(f, key).level + (A.isFav(f.id) ? 2 : 0)]).sort((a, b) => (b[1] - a[1]) || Math.abs(midW(a[0]) - mid) - Math.abs(midW(b[0]) - mid)).slice(0, 8).map(([f]) => f);
    }
    const head = toks.length ? (list.length ? '' : `<p class="hint">${esc(T('Nessuna farina trovata'))}</p>`) : `<p class="wz-sub">${esc(T('Le più adatte a {s}:', { s: A.short(key) }))}</p>`;
    return head + list.map((f) => { const fit = E.flourFit(f, key); return `<button type="button" class="fitem" data-fid="${esc(f.id)}"><b>${A.isFav(f.id) ? '\u2665\uFE0E ' : ''}${esc(f.n)}${fitBadge(fit)}</b><span>${esc(f.m)} · ${esc(A.flourLabel(f))}${f.t ? ' · ' + esc(T('tipo {t}', { t: f.t })) : ''}</span></button>`; }).join('');
  }
  // Water slider over the comfortable range of the chosen flour (or of the style when no flour is set).
  function water() {
    const p = A.pp(), r = A.last, w = r && !r.error && r.w, f = curFlour();
    let [lo, hi] = w ? E.absorption(w, f && f.t) : [P().hyd - 8, P().hyd + 4];
    // A blend: the engine's cap already weighs both flours and their types.
    if (w && st().flourId2 && r.hydInfo) { hi = Math.round(r.hydInfo.cap); lo = Math.min(lo, hi - 6); }
    const min = Math.max(40, Math.min(lo - 6, p.hyd)), max = Math.min(100, Math.max(hi + 6, p.hyd));
    return `<div class="wz-water"><output id="wzHydOut">${A.num(p.hyd)}%</output><input type="range" id="wzHyd" min="${min}" max="${max}" step="1" value="${p.hyd}" style="--lo:${(lo - min) / (max - min) * 100}%;--hi:${(hi - min) / (max - min) * 100}%"></div>
      <div class="wz-wscale"><span>${min}%</span><span>${esc(w ? T('fascia comoda {a}-{b}%', { a: lo, b: hi }) : T('acqua dello stile {h}%', { h: A.num(P().hyd) }))}</span><span>${max}%</span></div>
      <p class="hint" id="wzHydHint">${esc(hydHint())}</p>`;
  }
  function hydHint() {
    const r = A.last, info = r && !r.error && r.hydInfo;
    if (info && info.lowered) return T('Questa farina regge fino al {c}%: l\'acqua viene abbassata lì. Puoi cambiarlo nelle impostazioni della ricetta.', { c: info.cap });
    if (A.pp().hyd !== P().hyd) return T('Lo stile prevede il {h}% di acqua.', { h: A.num(P().hyd) });
    return T('È l\'acqua prevista dallo stile. Più acqua: impasto più morbido ma più difficile da lavorare.');
  }
  // Redraw the water slider after the blend changes (its band depends on the mix).
  function rewater() { const b = $('wzWaterBox'); if (b) { b.innerHTML = water(); bindWater(); } }
  function bindWater() {
    const i = $('wzHyd'); if (!i) return;
    i.oninput = () => { A.change((s, p) => { p.hyd = Number(i.value); }); $('wzHydOut').textContent = A.num(Number(i.value)) + '%'; $('wzHydHint').textContent = hydHint(); refresh(); };
  }

  function stepperBind(b, after) {
    b.querySelectorAll('[data-wd]').forEach((x) => x.onclick = () => {
      const i = $(x.dataset.wt), d = Number(x.dataset.wd);
      const v = Math.round(((Number(String(i.value).replace(',', '.')) || 0) + d) * 10) / 10;
      if (v <= 0) return;
      i.value = v; after();
    });
  }

  // Live result and Next button follow changes made without a full redraw (typing, sliders).
  function liveHtml(S) {
    const live = S.live();
    if (!live) return '';
    const [l, v, sub] = live;
    return `<svg aria-hidden="true"><use href="#${S.id === 'flour' ? 'i-drop' : S.id === 'qty' ? 'i-qty' : S.id === 'time' ? 'i-yeast' : 'i-flour'}"/></svg><span><b>${esc(l)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span><strong>${esc(v)}</strong>`;
  }
  function refresh() {
    const S = STEPS[idx];
    const lv = $('wzLive'); if (lv) lv.innerHTML = liveHtml(S);
    const al = $('wzAlerts'); if (al) al.innerHTML = alerts();
    const nx = $('wzNext'); if (nx && S.ok) nx.disabled = !S.ok();
  }

  function render() {
    const S = STEPS[idx], last = idx === STEPS.length - 1;
    const equipmentOpen = $('wzEquipment')?.open;
    const keep = dlg.dataset.step === S.id && dlg.querySelector('.g-body') ? dlg.querySelector('.g-body').scrollTop : 0;
    const body = S.body();   // before ok(): the body sets what ok() reads (e.g. the open category)
    const ok = !S.ok || S.ok();
    dlg.dataset.step = S.id;
    dlg.innerHTML = `<div class="g-top"><span>${esc(T('Imposta la ricetta'))}</span><button type="button" class="g-x" id="wzX" aria-label="${esc(T('Chiudi'))}">✕</button></div>
      <div class="wz-head">
        <div class="wz-tabs" role="tablist">${STEPS.map((x, i) => `<button type="button" role="tab" data-i="${i}" aria-selected="${i === idx}"${i > reached ? ' disabled' : ''}><i>${done.has(x.id) && i !== idx ? CHECK : i + 1}</i><span>${esc(x.name)}</span></button>`).join('')}</div></div>
      <div class="g-body"><h2>${esc(S.title())}</h2><div id="wzBody">${body}</div></div>
      <div class="wz-foot"><div class="wz-live" id="wzLive">${liveHtml(S)}</div>
        <div class="g-foot">${idx > 0 ? `<button type="button" class="btn alt" id="wzBack">← ${esc(T('Indietro'))}</button>` : ''}
          ${ok || S.id !== 'what' ? '' : `<p class="wz-required">${T('Scegli uno stile per continuare.')}</p>`}<button type="button" class="btn" id="wzNext"${ok ? '' : ' disabled'}>${esc(last ? T('Calcola la ricetta') : STEPS[idx + 1].name)} →</button></div></div>`;
    if (equipmentOpen && $('wzEquipment')) $('wzEquipment').open = true;
    S.bind && S.bind($('wzBody'));
    dlg.querySelector('.g-body').scrollTop = keep;
    $('wzX').onclick = () => dlg.close();
    dlg.querySelectorAll('.wz-tabs [data-i]').forEach((b) => b.onclick = () => go(Number(b.dataset.i)));
    if ($('wzBack')) $('wzBack').onclick = () => go(idx - 1);
    $('wzNext').onclick = () => {
      if (S.ok && !S.ok()) return;
      done.add(S.id);
      if (last) { if (A.markSeen) A.markSeen(['what', 'leaven', 'when', 'temp', 'oven', 'flour']); dlg.close(); A.goTab('dosi'); window.scrollTo(0, 0); return; }
      go(idx + 1);
    };
  }
  function go(i) {
    if (i < 0 || i >= STEPS.length) return;
    const dir = i - idx;
    idx = i; reached = Math.max(reached, i);
    dlg.dataset.step = '';
    render();
    slide(dlg.querySelector('.g-body'), dir);
    const t = dlg.querySelector('.wz-tabs [aria-selected="true"]'); if (t) t.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function open() {
    idx = 0; reached = 0; done = new Set(); cat = null; customBake = false; customStart = false; fq = ''; mixQ = '';
    flourMode = st().flourId2 ? 'mix' : !st().flourId && (st().w || st().protein) ? 'own' : 'cat';
    dlg.dataset.step = '';
    render();
    if (!dlg.open) { openDialog(dlg); if (document.activeElement) document.activeElement.blur(); }
  }

  defineApi(Wizard, { ready: true, open, isOn, setOn });
  paint();
  // First visit on this phone, nothing chosen and no shared recipe: the setup opens by itself, so a
  // newcomer starts from the questions instead of a screen of settings. Closing it leaves the calculator.
  if (A.firstRun && isOn() && st().blank && !/[?&]r=/.test(location.search)) afterInit(() => setTimeout(open, 300));
}
