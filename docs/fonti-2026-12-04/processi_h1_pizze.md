# La Madia · Pizza process audit

All seven styles have an authoritative Italian reference. The patches below apply to `h1_pizze.json`. Ingredient discrepancies are listed separately. No files were edited.

A source range supports a timer chosen within that range. A zero-fold setting means the published sequence has no separate fold rounds. The fridge and preferment options sometimes extend beyond the reference method. The Italian copy marks those defaults as **valore indicativo La Madia** and domestic oven adaptations as **adattamento La Madia per il forno di casa**.

## 1. Pizza classica · `pizza`

**Chosen method.** Carlo Sammarco, *Come fare la pizza perfetta a casa con la ricetta di Carlo Sammarco*. The Campanian pizzaiolo gives a complete Italian home method from hand mixing through baking on a hot stone. His water and salt match the app, and he gives a total rise window while leaving the timing of the division open. [Sammarco’s method](https://www.scattidigusto.it/ricetta-pizza-fatta-casa-carlo-sammarco)

**`patch`**

```json
{
  "data": {
    "folds": [0, 0, ""],
    "bakeProMin": 3
  },
  "texts_it": {
    "desc": "Pizza tonda da forno di casa, con centro sottile e bordo morbido. Stendila a mano.",
    "shape": "Staglio: forma i panetti a mano, distanziali e coprili",
    "proofNote": "Punta a 15–18 ore di lievitazione complessiva. La ripartizione tra puntata e appretto e i tempi con biga o poolish sono un valore indicativo La Madia.",
    "note": "Lascia riprendere i panetti coperti, poi stendili a mano. Il tempo fuori frigo è un valore indicativo La Madia.",
    "bake": "Stendi a mano dal centro verso il bordo, condisci e cuoci sulla pietra ben calda, al massimo del forno, circa 250 °C, per 7–8 min. Preriscaldo di 60 min, adattamento La Madia per il forno di casa.",
    "bakePro": "Stendi a mano, condisci e cuoci nel forno per pizza a 340 °C per 2 min 50 s–3 min 30 s. Controlla la doratura."
  }
}
```

**`provenance`**

- `folds` `[0,0,""]` — **source**, Sammarco. His mixing rests are followed by covered bulk and division, with no scheduled folds. `split` `0.4` — **adattamento**, retained. Sammarco gives **15–18 h total**, the only number in `proofNote`, and leaves the time before division open.
- `outHours` `3` and `prefFinal` `[1,3]` — **adattamento**, retained calculator defaults. `tDough` `24 °C` — **source**, Le 5 Stagioni’s direct round pizza method gives about **24 °C** at the end of mixing. [Le 5 Stagioni method](https://pizzastories.le5stagioni.com/it/ricetta/pizza-tonda-classica-metodo-diretto/)
- `bakeMin` `7` and `bake` **about 250 °C, 7–8 min** — **source**, Sammarco’s domestic oven and hot stone. The timer takes the lower end. `preheat` and `bake` **60 min** — **adattamento**, retained. Sammarco specifies a fully heated stone.
- `bakeProMin` `3` and `bakePro` **340 °C, 2 min 50 s–3 min 30 s** — **source**, Moretti Forni’s *Pizza tonda classica* setting for **220–250 g** balls. Timer conversion is `180 ÷ 60 = 3 min`, within the published range. [Moretti Forni’s Neapolis settings](https://morettiforni.com/neapolis-impostazioni-e-consigli-duso)

## 2. Pizza napoletana · `napoletana`

**Chosen method.** Associazione Verace Pizza Napoletana, *Il Disciplinare*, 2024, §§2.1–2.3. The Naples association specifies a direct mix, covered bulk, hand division, variable proof in boxes, hand stretching and deck baking. The sequence and formula fit the app’s AVPN designation. [AVPN 2024 specification](https://www.pizzanapoletana.org/public/pdf/Disciplinare-2024-ITA.pdf#page=6)

**`patch`**

```json
{
  "data": {
    "folds": [0, 0, ""],
    "bakeMin": 13
  },
  "texts_it": {
    "desc": "Pizza napoletana morbida ed elastica, con centro sottile e cornicione rialzato. Il disciplinare AVPN prevede la cottura diretta sulla platea.",
    "mixText": "Parti dall’acqua, poi unisci sale, lievito e farina a pioggia. Lavora fino a ottenere un impasto morbido e plastico. Temperatura finale di 23 °C, valore indicativo La Madia.",
    "proofNote": "Calcola 12–24 ore di fermentazione complessiva secondo il disciplinare. La durata dell’appretto varia con ambiente e farina. La ripartizione proposta e i tempi con biga o poolish sono un valore indicativo La Madia.",
    "note": "Lascia riprendere i panetti coperti. La gestione in frigo e il tempo fuori frigo sono un valore indicativo La Madia.",
    "bake": "Stendi a mano in una teglia unta, lasciando libero il bordo, e condisci. Cuoci in statico al massimo, tra 250 e 300 °C, per 5–6 min sul fondo e 7–8 min al centro. Preriscalda per 60 min. È un adattamento La Madia per il forno di casa, con la cottura in teglia di Ciro Salvo.",
    "bakePro": "Stendi a mano dal centro verso il bordo. Inforna direttamente sulla platea a circa 380–430 °C, con la volta a circa 485 °C. Cuoci per 60–90 s, ruotando la pizza per uniformare la cottura."
  }
}
```

**`provenance`**

- `folds` `[0,0,""]` — **source**, AVPN §§2.1.3–2.1.4 go from mixing to covered rest and *mozzatura*. `split` `0.3` — **adattamento**, retained because AVPN leaves the two stages variable. `proofNote` **12–24 h** — **source**, AVPN’s total fermentation window.
- `outHours` `4`, `prefFinal` `[2,4]`, `tDough` `23 °C` — **adattamento**, retained. AVPN specifies a direct dough and gives **18–20 °C** for the controlled fermentation environment. The **23 °C** in `mixText` is an app mixing target.
- `bakeMin` `13` and `bake` **250–300 °C, 5–6 min on the oven floor, 7–8 min in the centre** — **source**, Ciro Salvo’s domestic tray bake, transferred to the app’s AVPN dough as an **adattamento**. Timer arithmetic is `(5 + 6) ÷ 2 + (7 + 8) ÷ 2 = 13 min`. `preheat` and `bake` **60 min** — **adattamento**, retained. [Ciro Salvo’s home method](https://www.cucchiaio.it/articolo/la-ricetta-della-pizza-fatta-in-casa-di-ciro-salvo/)
- `bakeProMin` `1.5` and `bakePro` **380–430 °C deck, about 485 °C dome, 60–90 s** — **source**, AVPN §2.3. `90 ÷ 60 = 1.5 min`, the published upper end. The specification calls for rotation to cook evenly.

## 3. Pizza contemporanea · `contemporanea`

**Chosen method.** Vincenzo Capuano, *Pizza napoletana: la ricetta perfetta per farla a canotto*. The Neapolitan pizzaiolo demonstrates a canotto and publishes the full formula, the biga schedule, final mixing, division and the window for using the balls. His written instructions give a usable final-dough schedule. The domestic and professional bake settings come from separately identified Campanian demonstrations. [Capuano’s canotto method](https://www.youtube.com/watch?v=7k9--8-7eA4)

**`patch`**

```json
{
  "data": {
    "folds": [0, 0, ""],
    "prefFinal": [0.5, 6],
    "bakeProMin": 1.67
  },
  "texts_it": {
    "desc": "Pizza contemporanea campana, con un cornicione alto e alveolato. La versione di riferimento usa la biga.",
    "mixText": "Impasta fino a ottenere una massa liscia. Temperatura finale di 24 °C, valore indicativo La Madia.",
    "shape": "Staglio: dividi la massa, chiudi i panetti e tienili coperti",
    "proofNote": "Con la biga di Capuano, lascia puntare almeno 30 min e usa i panetti entro 6 ore dallo staglio. Con l’impasto diretto, la ripartizione dei tempi è un valore indicativo La Madia.",
    "note": "Lascia riprendere i panetti coperti. Il tempo fuori frigo dell’impasto finale è un valore indicativo La Madia.",
    "bake": "Stendi dal centro senza schiacciare il bordo. Cuoci sulla pietra ben calda a 250 °C per 6 min. Preriscalda per 60 min. È un adattamento La Madia per il forno di casa.",
    "bakePro": "Stendi dal centro senza schiacciare il bordo. Cuoci nel forno elettrico per pizza impostato a 440 °C per circa 100 s."
  }
}
```

**`provenance`**

- `folds` `[0,0,""]` — **source**, Capuano’s written sequence goes from final mixing to bulk and division without separate folds. `prefFinal` `[0.5,6]` and `proofNote` **at least 30 min, use within 6 h** — **source**, Capuano. `30 ÷ 60 = 0.5 h`. The **6 h** timer represents the published ceiling, and the source gives no final-proof temperature for a conversion to the app’s 24 °C reference.
- `split` `0.35`, `outHours` `4` and `tDough` `24 °C` — **adattamento**, retained. Capuano’s refrigerated option is for the **biga**. The app’s `outHours` is for the **final dough**.
- `bakeMin` `6` and `bake` **250 °C for 6 min** — **source**, Capuano’s separate domestic *Pizza contemporanea* demonstration on Rai, carried over to this dough as an **adattamento**. `preheat` and `bake` **60 min** — **adattamento**, retained. [Capuano’s domestic bake on Rai](https://www.raiplay.it/video/2023/02/Pizza-contemporanea---e-sempre-mezzogiorno---02022023-d8f7b9db-a1cf-41af-977c-bd2240b60b02.html)
- `bakeProMin` `1.67` and `bakePro` **440 °C for about 100 s** — **source**, Diego Vitagliano’s electric-oven canotto. `100 ÷ 60 = 1.666… min`, rounded to `1.67`. The reported **440 °C** is an oven setting. [Vitagliano’s professional bake](https://www.scattidigusto.it/pizza-canotto-forno-elettrico)

**Formula discrepancy.** Capuano’s canotto uses 80% water, 2.5% salt and 280 g balls, versus the app’s 72%, 2.7% and 260 g. His method also uses a 100% biga. Those are material differences if the app presents the complete Capuano recipe. [Capuano’s published formula](https://www.youtube.com/watch?v=7k9--8-7eA4)

## 4. Pizza in pala · `pala`

**Chosen method.** Alessandro Lo Stocco, *Lezioni di Pizza. Pala alla romana, la ricetta scientifica*. The Lazio master pizzaiolo gives an 80%-hydration biga recipe with a defined bulk, proof and refractory bake, including settings for a high-temperature home-capable pizza oven. [Lo Stocco’s pala method](https://www.scattidigusto.it/lezioni-di-pizza-in-pala-romana)

**`patch`**

```json
{
  "data": {
    "folds": [0, 0, ""],
    "prefFinal": [2.5, 2.5],
    "bakeMin": 7,
    "bakeProMin": 7
  },
  "texts_it": {
    "shape": "Staglio: forma filoni allungati e lasciali lievitare coperti",
    "proofNote": "Con la biga, fai puntare la massa per 2–3 ore e lascia poi lievitare i filoni per 2–3 ore, o fino al raddoppio in ciascuna fase. Per l’impasto diretto, la ripartizione è un valore indicativo La Madia.",
    "note": "Lascia riprendere i filoni coperti prima di stenderli. Il tempo fuori frigo è un valore indicativo La Madia.",
    "bake": "Allunga l’impasto a mano e trasferiscilo con la pala sulla pietra. Cuoci a 280 °C in statico per 6–8 min. Preriscaldo della pietra di 60 min, adattamento La Madia per il forno di casa.",
    "bakePro": "Allunga l’impasto a mano e inforna con la pala direttamente sul refrattario. Cuoci a 280 °C per 6–8 min. Su un forno con comandi come il Proven, imposta il cielo al 60% e la platea al 40%."
  }
}
```

**`provenance`**

- `folds` `[0,0,""]` — **source**, Lo Stocco’s sequence moves from final mixing to covered bulk, then division. `prefFinal` `[2.5,2.5]` and `proofNote` **2–3 h per stage** — **source**, Lo Stocco. `(2 + 3) ÷ 2 = 2.5 h` per stage. The recipe gives no precise room temperature for further normalization.
- `split` `0.6` and `outHours` `3` — **adattamento**, retained for the app’s direct and cold options. `tDough` `23 °C` — **source**, the Associazione Pizza Romana’s pala specification gives **22–26 °C** for the final dough. [Roman pala specification](https://associazionepizzaromana.com/disciplinare/)
- `bakeMin` and `bakeProMin` `7`, `bake` and `bakePro` **280 °C and 6–8 min**, and `bakePro` **60% top, 40% deck** — **source**, Lo Stocco. `(6 + 8) ÷ 2 = 7 min`. The heat percentages are Proven controls. The home instructions require a domestic oven capable of 280 °C.
- `preheat` and `bake` **60 min** — **adattamento**, retained. The source specifies a hot refractory surface.

**Formula discrepancy.** Lo Stocco uses 2% salt and a flour blend with 20% coarse wholemeal. The app uses 2.4% salt, within the Roman association’s 2–3% range. The process patch therefore makes no formula correction.

## 5. Pizza in teglia · `teglia`

**Chosen method.** Quelli di Bonci, *Disciplinare della pizza in teglia Quelli di Bonci*, hand-mixed method. The Roman group publishes a 75%-hydration example from mixing and folds through bulk refrigeration, division, proof, stretching and baking. [Quelli di Bonci specification](https://www.quellidibonci.com/wp-content/uploads/2025/10/disciplinare-qdb.pdf#page=12)

**`patch`**

```json
{
  "data": {
    "split": 0.33,
    "outHours": 4.5,
    "bakeMin": 15
  },
  "texts_it": {
    "mixText": "Impasta farina, lievito e quasi tutta l’acqua. Dopo una pausa unisci il sale e l’acqua rimasta poco per volta, poi l’olio. Le pieghe in ciotola sono un valore indicativo La Madia.",
    "shape": "Staglio: porziona con delicatezza, chiudi con una piega di rinforzo e copri",
    "fridgeShape": "Riposo in massa: lascia l’impasto intero in un contenitore capiente e chiuso",
    "note": "Lascia stemperare la massa per 30–60 min. Dividi, chiudi con una piega e fai lievitare i panetti coperti per 2–6 ore, o fino al raddoppio. Stendi subito prima di condire e infornare.",
    "proofNote": "Lascia lievitare il panetto coperto. Quando è pronto, stendilo sulla semola, trasferiscilo nella teglia oliata, condisci e inforna. La ripartizione senza frigo e i tempi con biga o poolish sono un valore indicativo La Madia.",
    "bake": "Cuoci in teglia oliata a 250 °C statico, per 8–9 min sul fondo e 6–7 min al centro. Controlla che il fondo sia dorato. Preriscaldo di 45 min, adattamento La Madia per il forno di casa."
  }
}
```

**`provenance`**

- `folds` `[3,20,"bowl"]` — **source**, Bonci gives **three rounds** and **15–20 min** rests in the written sequence. The timer takes 20 min. The bowl style is **adattamento** because the written hand schedule gives no fold geometry. The reinforcement fold at division is separate.
- `split` `0.33` — **adattamento**, derived for the no-fridge option from the same method’s warm stages. Allow `3 × 20 + 60 = 120 min` from the first rest through the post-fold bulk, and choose 4 h within the published final proof range. `120 ÷ (120 + 240) = 0.333…`.
- `outHours` `4.5` and `note` **30–60 min** to acclimatise the bulk and **2–6 h** in balls — **source**, Bonci. The default chooses `30 ÷ 60 + 4 = 4.5 h`. The source’s **18–24 h at 4 °C** takes place before division. `fridgeShape` and `note` preserve that order in the app.
- `prefFinal` `[2,2.5]` — **adattamento**, retained for the app’s preferment option. `tDough` `24 °C` — **source**, the lower end of Bonci’s **24–26 °C** ideal for dough leaving the mixer.
- `bakeMin` `15` and `bake` **250 °C static, 8–9 min on the floor, 6–7 min in the centre** — **source**, Bonci. The PDF uses *preriscaldiamo* in the line that gives the two oven positions. I read the position-specific intervals as bake stages. `(8 + 9) ÷ 2 + (6 + 7) ÷ 2 = 15 min`. `preheat` and `bake` **45 min** — **adattamento**, retained. `bakeProMin` is absent.

**Loading discrepancy.** The listed Bonci ingredients total about 601 g for a 40 × 30 cm tray, or about `601 ÷ 1,200 = 0.50 g/cm²`. The procedure then says two 330 g balls, which would total 660 g. That internal discrepancy prevents reading the example as a single exact replacement for the app’s tray load. [Bonci’s ingredient list and procedure](https://www.quellidibonci.com/wp-content/uploads/2025/10/disciplinare-qdb.pdf#page=11)

## 6. Pinsa romana · `pinsa`

**Chosen method.** Corrado Di Marco, *La ricetta di Corrado Di Marco per la perfetta pinsa romana!* The Roman pinsa’s creator gives a complete mix-to-bake workflow with bulk refrigeration, division after chilling, covered proof, hand stretching and a timed domestic bake. [Di Marco’s complete recipe](https://www.dimarco.it/notizie/la-ricetta-di-corrado-di-marco-per-la-perfetta-pinsa-romana)

**`patch`**

```json
{
  "data": {
    "folds": [0, 0, ""],
    "bakeMin": 20
  },
  "texts_it": {
    "shape": "Staglio: dividi l’impasto e lascia lievitare i panetti coperti",
    "fridgeShape": "Riposo in massa: metti l’impasto intero in una ciotola coperta",
    "fridgeHint": "Per seguire il metodo Di Marco, lascia maturare l’impasto in frigo per almeno 24 ore.",
    "note": "Dividi l’impasto appena tolto dal frigo. Copri i panetti e lasciali lievitare per almeno 3 ore prima di stenderli.",
    "proofNote": "I tempi con impasto diretto senza frigo, biga o poolish sono un valore indicativo La Madia.",
    "bake": "Spolvera con farina di riso, stendi a ovale con pressioni leggere delle dita e farcisci. Cuoci a 200 °C per circa 20 min. Preriscaldo di 60 min, adattamento La Madia per il forno di casa.",
    "bakePro": "Stendi a mano e cuoci a 310–320 °C con un filo d’olio. Aggiungi i condimenti dopo la precottura e rimetti in forno fino a doratura. Il timer di 4 min è un valore indicativo La Madia."
  }
}
```

**`provenance`**

- `folds` `[0,0,""]` — **source**, Di Marco moves from mixing to a covered bowl in the fridge. `outHours` `3` and `note` **at least 3 h** — **source**, Di Marco’s covered proof after division. The `fridgeHint` minimum of **24 h** comes from the same method.
- `split` `0.5` and `prefFinal` `[1.5,3]` — **adattamento**, retained for modes outside the recipe. `tDough` `23 °C` — **source**, within the **21–24 °C** final dough range of the Associazione Originale Pinsa Romana, based in Guidonia Montecelio. [Originale Pinsa Romana protocol](https://www.pinsaromana.org/wp-content/uploads/2022/10/Regolamento-e-Protocollo.pdf#page=4)
- `bakeMin` `20` and `bake` **200 °C for about 20 min** — **source**, Di Marco’s complete recipe. `preheat` and `bake` **60 min** — **adattamento**, retained.
- `bakePro` **310–320 °C** and the two baking stages — **source**, Di Marco’s separate professional shaping and baking guide. `bakeProMin` and `bakePro` **4 min** — **adattamento**, the retained check timer. Di Marco gives no duration for either stage in that guide. [Di Marco’s professional bake](https://www.dimarco.it/notizie/come-si-stende-la-pinsa-romana-un-lavoro-fatto-a-mano)

**Formula discrepancy.** Corrado’s timed recipe uses `500 ÷ 720 × 100 = 69.4%` water and the proprietary mix. The app’s 78% falls within the association’s broader hydration range. Its 10% rice and 3% soy remain an app approximation, as the existing `flourNote` says. [Di Marco’s formula](https://www.dimarco.it/notizie/la-ricetta-di-corrado-di-marco-per-la-perfetta-pinsa-romana) · [Association protocol](https://www.pinsaromana.org/wp-content/uploads/2022/10/Regolamento-e-Protocollo.pdf#page=4)

## 7. Pizza al padellino · `padellino`

**Chosen method.** Debora Rossetto, *Pizze & Focacce*, lesson 8, *Pizza al padellino piemontese (con grani del mio territorio)*. The Piedmontese baker publishes a complete regional variant with biga and local grains, including final dough temperature, the two parts of stretching and proof in the oiled pan, and a timed bake. The public course PDF supplies the URL missing from the input. [Rossetto’s lesson]((book: Maestri dell’Arte Bianca, Pizze & Focacce))

**`patch`**

```json
{
  "data": {
    "folds": [0, 0, ""],
    "prefFinal": [1.5, 1.42],
    "tDough": 26
  },
  "texts_it": {
    "shape": "In padellino: porziona nei padellini oliati, lascia riposare almeno 10 min e completa la stesura",
    "fridgeShape": "Staglio: porziona, copri e passa in frigo",
    "note": "Lascia riprendere i panetti coperti, trasferiscili nei padellini oliati e completa la stesura quando si rilassano. Il tempo fuori frigo è un valore indicativo La Madia.",
    "proofNote": "Dopo aver completato la stesura, lascia lievitare per 60–75 min circa, fino al raddoppio. La ripartizione per l’impasto diretto è un valore indicativo La Madia.",
    "bake": "Cuoci nel padellino a 250 °C per 12–14 min. Sforna e spennella con olio extravergine. Preriscaldo di 45 min, adattamento La Madia per il forno di casa."
  }
}
```

**`provenance`**

- `folds` `[0,0,""]` — **source**, Rossetto moves from the mixer to bulk in an oiled container, then divides directly into the pans. `split` `0.5` — **adattamento** for direct dough. Rossetto’s room-temperature bulk and the selected post-division times give `90 ÷ (90 + 10 + 75) ≈ 0.51`, close to the retained `0.5`.
- `prefFinal` `[1.5,1.42]`, `shape` **at least 10 min**, and `proofNote` **60–75 min** — **source**, Rossetto gives **90 min** bulk at room temperature, **at least 10 min** before completing the stretch, and **60–75 min** thereafter. `90 ÷ 60 = 1.5 h` and `(10 + 75) ÷ 60 ≈ 1.42 h`. The second value includes the stretching rest, since it happens after portioning. The source gives no numerical room temperature for normalization.
- `outHours` `3` — **adattamento**, retained for the app’s cold option. `tDough` `26 °C` — **source**, Rossetto’s explicit final mixing temperature.
- `bakeMin` `14` and `bake` **250 °C for 12–14 min** — **source**, Rossetto. The timer takes the upper end. `preheat` and `bake` **45 min** — **adattamento**, retained. `bakeProMin` is absent.

**Formula discrepancy.** Rossetto uses 220 g per 20 cm pan, versus the app’s 235 g, and combines biga with a monococco starter and multigrain flour. Her schedule is a reference for that specific Piedmontese variant. [Rossetto’s published formula]((book: Maestri dell’Arte Bianca, Pizze & Focacce))

The patches can correct the displayed sequence for Bonci and Di Marco by telling users to chill the dough in bulk and portion it after refrigeration. The engine still reserves its generic shaping slot before refrigeration and calculates the cold schedule from that model. The same limitation applies to folding when the available first rise is shorter than the reference sequence. [La Madia timeline implementation](web/engine.js:659)