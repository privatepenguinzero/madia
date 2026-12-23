# La Madia

La Madia, impasti all'ora giusta: calcolatore per impasti lievitati (pizza, focaccia, pane, snack da forno). Dall'ora di inizio e dall'ora di infornata ricava lievito (fresco, secco, lievito madre, biga, poolish), acqua, sale, temperatura dell'acqua, forza della farina consigliata e la tabella di marcia, anche con il frigo; poi guida l'impasto passo passo con i timer.

**https://privatepenguinzero.github.io/madia/** · gratis, senza account, installabile sul telefono, funziona offline.

## Dati e privacy

Non c'è un server: ricette, diario e lievito madre restano nel browser. Menu → Backup li salva in un file e li riporta su un altro dispositivo (`web/src/backupfile.js` ha il formato). Il sito non contatta altri indirizzi; la Content Security Policy lo impedisce e i test lo controllano.

## Struttura

- `web/src/engine.js`: il modello (lievito da tempo e temperatura, ricetta, tabella di marcia). Funzioni pure, usabili da Node. Le costanti del modello sono in un unico blocco in cima, con le fonti; la scheda "Come calcola" dell'app è generata da quelle.
- `web/src/app.js` e `web/src/app/`: la calcolatrice, una cartella per schermata. Gli altri moduli (`lab.js` guida e diario, `starter.js` lievito madre, `wizard.js`, `backup.js`, …) sono moduli ES.
- `i18n/`: traduzioni (en, fr, de, es); l'italiano del codice è la chiave. Vedi `i18n/README.md`.
- `data/`: il catalogo, un elemento per riga. `flours.json` (molino `m`, nome `n`, tipo `t`, `w_min`, `w_max`, proteine `p`, `pl`, uso `u`, scheda `src`, `official`, `est` se il W è stimato), `styles.json`, `style_categories.json`. `npm test` controlla che sia valido.
- `docs/fonti*.md`: le fonti di ogni ricetta e numero.

## Comandi

    npm ci             # serve Node 22 o più recente
    npx playwright install chromium webkit   # solo per test:e2e
    npm run dev        # build di sviluppo servita su http://localhost:8000
    npm test           # test del motore (audit ricette, piani di riferimento, testi)
    npm run lint
    npm run build      # dist/: file con hash, service worker generato
    npm run test:e2e   # prova il sito costruito in Chromium e WebKit (WebKit saltato se non gira)
    npm run test:security   # rigioca gli attacchi dell'audit di sicurezza

Prima di una versione nuova alza il numero in `web/src/version.js`: dà il nome alla copia offline. La CI (`.github/workflows/ci.yml`) prova ogni push; quelli su `main` che passano vanno online su GitHub Pages.
