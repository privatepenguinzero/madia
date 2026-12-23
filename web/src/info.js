// Info: a small "i" next to settings and fields; tapping it opens a short explanation.
// Elements with data-info="key" get the button. Each entry is a function so T() runs when the sheet
// opens, and scripts/i18n.mjs sees the T('…') literals.
import { T } from './i18n.js';
import { openDialog } from './dialogs.js';
import { defineApi } from './boot.js';

export const Info = {};

export function init() {
  const INFO = {
    when: () => [T('Inizio e infornata'), T('Scegli quando inizi a impastare e quando vuoi infornare. L\'app calcola il lievito perché l\'impasto sia pronto proprio all\'ora dell\'infornata: più tempo hai, meno lievito serve. La curva mostra come matura l\'impasto, i pallini sono i passaggi da fare.')],
    what: () => [T('Quantità'), T('Quanti pezzi e quanto pesa ognuno; per teglie e focacce, misure della teglia e spessore. Da qui l\'app ricava il peso totale dell\'impasto e tutte le dosi.')],
    leaven: () => [T('Lievitazione'), T('Diretto: tutto in un solo impasto, il metodo più semplice. Biga e poolish: una parte della farina fermenta prima (la biga è asciutta, il poolish liquido), per più sapore e un impasto più leggero. Lievito madre: lievito naturale, tempi più lunghi e un sapore leggermente acido.')],
    fridge: () => [T('Frigo'), T('In frigo il lievito rallenta: puoi impastare il giorno prima e avere più sapore e un impasto più digeribile. Misura il tuo frigo con un termometro: spesso sta a 6-8 °C, non a 4.')],
    temp: () => [T('Temperatura ambiente'), T('La temperatura del posto dove lievita l\'impasto. È il dato che conta di più: con 3 gradi in più la lievitazione può finire ore prima.')],
    oven: () => [T('Forno'), T('Cambia temperature e tempi di cottura nell\'ultimo passaggio. Con il forno di casa conviene una pietra o un acciaio ben preriscaldati.')],
    flour: () => [T('Farina e W'), T('Il W indica la forza della farina: quanto regge lievitazioni lunghe e tanta acqua. Per poche ore basta W 180-240, per 24 ore serve 280-320, oltre ancora di più. Scegli la tua farina dall\'elenco o scrivi il W del sacco: l\'app ti avvisa se è troppo debole e adatta l\'acqua.')],
    recipe: () => [T('Idratazione'), T('Acqua, sale e olio in percentuale sul peso della farina: 65% d\'acqua vuol dire 650 g d\'acqua per 1 kg di farina. Più acqua dà un impasto più morbido e alveolato, ma serve una farina più forte.')],
    work: () => [T('Lavorazione'), T('Come impasti: a mano, in planetaria o con la spirale (cambia quanto si scalda l\'impasto e quindi la temperatura dell\'acqua), l\'autolisi, le temperature dell\'impasto e della farina e la correzione personale del lievito.')],
    add: () => [T('Malto, aromi e semi'), T('Ingredienti in più. Il malto aiuta colore e fermentazione. Latte, burro, zucchero e uova ammorbidiscono ma rallentano il lievito: l\'app ne tiene conto. Aromi e semi vanno nell\'impasto o sopra.')],
    madreKeep: () => [T('Da rimettere nel barattolo'), T('Quanto lievito madre vuoi conservare dopo questo impasto. Il rinfresco ne prepara abbastanza per l\'impasto più questa scorta: la rimetti nel barattolo e diventa il lievito madre per la prossima volta. Metti 0 se lo usi tutto.')],
    yeast: () => [T('Tipo di lievito'), T('Il fresco è il cubetto. Il secco attivo si scioglie prima in acqua, l\'istantaneo si mescola alla farina. L\'app converte le dosi: secco attivo e istantaneo sono circa un terzo del fresco.')],
    pref: () => [T('Quota di prefermento'), T('Quanta parte di tutta la farina va nella biga o nel poolish. Più è alta, più sapore e struttura, ma servono più tempo e una farina più forte. Di solito tra il 20 e il 50%.')],
    tPref: () => [T('Dove matura'), T('La temperatura del posto dove matura la biga o il poolish: più è fresco, più matura lentamente. La biga sta bene intorno ai 18 °C, il poolish intorno ai 20-21 °C.')],
    madre: () => [T('Tipo di lievito madre'), T('Solido: lievito madre sodo, impastato come una pasta. Licoli: lievito madre liquido. L\'app ricalcola la quantità per il tipo che usi.')],
    thick: () => [T('Spessore'), T('Quanto impasto mettere per ogni centimetro quadrato di teglia: sottile, medio o alto. L\'app calcola il peso giusto per la tua teglia.')],
    method: () => [T('Impasto a'), T('Impastare scalda l\'impasto: a mano poco, con planetaria e spirale di più. L\'app ne tiene conto per dirti a che temperatura usare l\'acqua.')],
    tDough: () => [T('Temperatura finale'), T('La temperatura dell\'impasto appena finito. Ogni stile ha la sua, di solito 23-25 °C, e l\'app calcola l\'acqua per arrivarci. Misurala con un termometro a sonda.')],
    tFlour: () => [T('Temperatura della farina'), T('Se la farina sta in un posto più freddo o più caldo della cucina, scrivi qui la sua temperatura: serve per calcolare quella dell\'acqua.')],
    corr: () => [T('Correzione personale'), T('Ogni cucina e ogni lievito sono un po\' diversi. Se dopo una prova l\'impasto era pronto troppo presto abbassa la correzione, se era indietro alzala. Vale per tutte le ricette.')],
  };
  const $ = (id) => document.getElementById(id);
  function open(key) {
    const it = INFO[key]?.(); if (!it) return;
    let d = $('sheet-info');
    if (!d) {
      d = document.createElement('dialog'); d.className = 'sheet info-sheet'; d.id = 'sheet-info';
      document.body.appendChild(d);
      d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    }
    d.innerHTML = `<div class="sh-head"><h2></h2><button type="button" class="done">${T('Ho capito')}</button></div><p class="info-text"></p>`;
    d.querySelector('h2').textContent = it[0];
    d.querySelector('.info-text').textContent = it[1];
    d.querySelector('.done').onclick = () => d.close();
    if (!d.open) openDialog(d);
  }
  function add() {
    document.querySelectorAll('[data-info]').forEach((el) => {
      if (el.querySelector(':scope > .info-btn')) return;
      // A span, not a button: some hosts are buttons themselves (the settings rows).
      const b = document.createElement('span');
      b.className = 'info-btn'; b.setAttribute('role', 'button'); b.tabIndex = 0;
      b.dataset.infoOpen = el.dataset.info; b.setAttribute('aria-label', T('Spiegazione'));
      b.textContent = 'i';
      el.appendChild(b);
    });
  }
  // Capture phase: the tap must not also open the row's sheet or focus the field of a label.
  const hit = (e) => {
    const b = e.target.closest && e.target.closest('.info-btn');
    if (!b) return false;
    e.preventDefault(); e.stopPropagation();
    return b;
  };
  document.addEventListener('click', (e) => { const b = hit(e); if (b) open(b.dataset.infoOpen); }, true);
  document.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; const b = hit(e); if (b) open(b.dataset.infoOpen); }, true);
  add();
  defineApi(Info, { ready: true, open, add });
}
