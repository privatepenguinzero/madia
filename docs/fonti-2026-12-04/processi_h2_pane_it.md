Six presets have an Italian method that can serve as the process reference. **Pane in pala** should be labelled **ricetta La Madia**. The patches below are proposals. No files were edited.

The app schedules several stages independently of the recipe. In fridge mode it inserts a fixed one-hour rest before shaping. It also scales `prefFinal` from 24 °C and may adjust fold timing to fit the available window. Where a published method gives room-temperature timings without a setpoint, the proposed `prefFinal` treats them as reference timings without applying an unsupported temperature correction. Each patch labels the app estimates in Italian. `bakeProMin` and `bakePro` are absent and inapplicable for all seven presets.

## 1. Pane (pagnotta) · `pane`

**Chosen method.** Fulvio Marino, *Pane facile in pentola*. The Italian baker’s Rai demonstration covers the direct dough, basket shaping, room-temperature and cold proof, and a two-stage home bake in cast iron. The programme recap gives the order of the oven stages and the lid-removal point. [RaiPlay](https://www.raiplay.it/video/2026/11/La-ricetta-del-Pane-facile-in-pentola-di-Fulvio-Marino---e-sempre-mezzogiorno-17112026-42e59e64-74c0-4c01-ae09-bd40a4b59acb.html), [demonstration recap](https://www.ricetteintv.com/e-sempre-mezzogiorno-pane-facile-in-pentola-di-fulvio-marino/)

**`patch`**

```json
{
  "data": {
    "folds": [0, 0, ""],
    "split": 0.6667,
    "outHours": 0.5,
    "prefFinal": [3, 1.5]
  },
  "texts_it": {
    "mixText": "Mescola farina, lievito e quasi tutta l’acqua. Aggiungi sale e acqua rimasta e impasta. Punta a 24 °C a fine impasto, valore indicativo La Madia.",
    "shape": "Formatura: sul piano infarinato ripiega i lembi verso il centro e metti la pagnotta nel cestino infarinato con la chiusura in alto",
    "note": "Nel metodo di Marino la pagnotta fa 90 min nel cestino prima di 1 h in frigo, poi va subito in forno. La mezz’ora del timer fuori frigo è un valore indicativo La Madia.",
    "proofNote": "La ripartizione senza frigo e i tempi con biga o poolish sono un valore indicativo La Madia, ricavato dai riposi a temperatura ambiente di Marino.",
    "bake": "Scalda la ghisa con il coperchio. Capovolgi la pagnotta nella pentola calda su carta forno e incidila. Cuoci coperto a 250 °C per 20 min, poi a 220 °C per 25 min, scoprendo negli ultimi 5 min. Preriscaldo di 45 min e timer di cottura per la pezzatura dell’app: adattamento La Madia per il forno di casa."
  }
}
```

**`provenance`**

- `folds` `[0,0,""]` — **source, Marino**. The dough goes from mixing to a covered 3 h bulk, then to bench shaping. The folds at shaping occur after bulk.
- `split` `0.6667` and `prefFinal` `[3,1.5]` — **adattamento**, using Marino’s **3 h bulk** and **90 min shaped at room temperature**. His direct dough also has a subsequent cold proof. Arithmetic: `90 / 60 = 1.5 h`, then `3 / (3 + 1.5) ≈ 0.6667`.
- `outHours` `0.5` and `note` — **adattamento** for the timer, which uses the app’s minimum of **0.5 h**. **Source, Marino** for **90 min before refrigeration**, **1 h in the fridge**, and loading straight from cold. The preset cannot schedule that exact sequence.
- `tDough` `24 °C` and `preheat` `45 min` — **adattamento**. The demonstration calls for heating the covered pot and gives its setpoint. It supplies neither of these two numbers.
- `bakeMin` `45` and `bake` — **source, Marino** for **20 min at 250 °C**, then **25 min at 220 °C**, lid off for the last **5 min**. Arithmetic: `20 + 25 = 45 min`. **Adattamento** for applying that timer to the app’s larger loaf and for the **45 min** preheat. `shape` and `proofNote` contain no additional numbers.

**Formula check.** Marino’s two loaves are about `971 / 2 ≈ 486 g` raw each. The app’s 900 g loaf makes the bake timer indicative. His added water is `375 / 580 ≈ 64.7%`, compared with the preset’s 68%.

## 2. Pane in pala · `panepala`

**Chosen method.** No authoritative local method surfaced for this high-hydration filone as a distinct Roman bread. Roman baker Gabriele Bonci’s *pane casereccio* provides a bread comparison. The Associazione Pizza Romana’s *Il disciplinare* documents pizza in pala. Neither establishes the process for this preset. [Bonci-style pane casereccio](https://www.dissapore.com/cucina/panepizza-la-ricetta-del-pane-come-insegna-bonci-vantaggi-e-svantaggi/), [Associazione Pizza Romana](https://associazionepizzaromana.com/disciplinare/)

**`patch`**

```json
{
  "texts_it": {
    "label": "Pane in pala (ricetta La Madia)",
    "desc": "Ricetta La Madia per un filone lungo, basso e molto idratato. Si cuoce su pietra o acciaio, con crosta sottile e mollica alveolata.",
    "mixText": "Impasta fino a ottenere una massa liscia. Temperatura finale di 24 °C e programma di pieghe: valore indicativo La Madia.",
    "shape": "Formatura: rovescia su un telo infarinato, piega in tre senza sgonfiare e lascia la chiusura sotto. Piega e posizione della chiusura: valore indicativo La Madia",
    "note": "Lascia il filone coperto per 2 h a temperatura ambiente, valore indicativo La Madia.",
    "proofNote": "La ripartizione delle lievitazioni e i tempi con biga o poolish sono un valore indicativo La Madia.",
    "bake": "Come adattamento La Madia per il forno di casa, scalda pietra o acciaio per 60 min. Inforna con la pala a 250 °C con vapore per 15 min, poi passa a 220 °C senza vapore per 20–25 min. Controlla la crosta dal suono del timer, a 35 min."
  }
}
```

**`provenance`**

- `folds` `[4,20,"coil"]`, `split` `0.65`, `prefFinal` `[2,1.5]`, and `tDough` `24 °C` — **adattamento**, all existing La Madia defaults. The folds are four coil rounds at 20 min intervals. The preferment pair means **2 h bulk and 1.5 h proof**.
- `outHours` and `note` **2 h**, and `shape` **fold in three** — **adattamento**, existing La Madia process.
- `preheat` **60 min**, `bakeMin` **35 min**, and `bake` **250 °C for 15 min** plus **220 °C for 20–25 min** — **adattamento**, existing La Madia oven settings. Arithmetic: `15 + 20 = 35 min` for the first check and `15 + 25 = 40 min` for the top of the range. Bonci’s comparison gives **30 min at maximum oven heat** for his own bread. `proofNote` contains no numbers.

## 3. Ciabatta · `ciabatta`

**Chosen method.** Ezio Marinato, *Ciabatta con biga 20/24 ore con Performa+*. The northeastern Italian master baker’s Molino di Pordenone sheet covers the biga, final dough, rest, cutting, proof, inversion and steam bake. Its soft-wheat dough is close to the preset at 80% water, 2% salt and no oil in the dough. The sheet makes baking duration depend on piece size. [Molino di Pordenone technical sheet](https://www.molinopordenone.it/images/ricette/pdf/Ciabatta.pdf#page=1)

**`patch`**

```json
{
  "data": {
    "folds": [0, 0, ""],
    "split": 0.6,
    "prefFinal": [1, 0.6667],
    "tDough": 28
  },
  "texts_it": {
    "shape": "Taglio: rovescia delicatamente l’impasto, taglialo col tarocco e appoggia i pezzi su un piano ben infarinato col taglio verso l’alto",
    "note": "Tieni le ciabatte coperte fuori dal frigo per 2 h, valore indicativo La Madia.",
    "proofNote": "Tieni i pezzi coperti per 35–40 min nel metodo con biga. La ripartizione senza biga e l’uso di questi tempi con poolish sono un valore indicativo La Madia.",
    "bake": "Capovolgi le ciabatte e allungale appena. Inforna a 230–240 °C con vapore. Per l’adattamento La Madia per il forno di casa, preriscalda per 60 min, fai uscire il vapore verso fine cottura e controlla la crosta al timer di 25 min."
  }
}
```

**`provenance`**

- `folds` `[0,0,""]` — **source, Marinato**. The sheet moves from final mixing to a single covered-by-container rest and then to turnout and cutting, with no folds during bulk.
- `prefFinal` `[1,0.6667]` and `proofNote` **35–40 min** — **source, Marinato** for the biga method, with **about 60 min** bulk and **35–40 min** proof. Arithmetic: `60 / 60 = 1 h` and `40 / 60 ≈ 0.6667 h`, using the upper proof endpoint. Applying the same times to poolish is **adattamento**.
- `split` `0.6` — **adattamento** for direct dough. Arithmetic from the biga method’s final stages: `60 / (60 + 40) = 0.6`.
- `tDough` `28 °C` — **source, Marinato**, upper endpoint of **27–28 °C**. `outHours` and `note` **2 h** — **adattamento**, existing cold-mode default.
- `preheat` **60 min** and `bakeMin` **25 min** — **adattamento**, existing timers. `bake` **230–240 °C**, steam at loading and an open vent to finish are **source, Marinato**. Releasing steam in the home oven and using the app timers are **adattamento**. `shape` contains no numbers.

**Formula check.** Marinato’s biga uses `4,500 / 10,000 = 45%` water and `10,000 / 11,000 ≈ 90.9%` of the total flour. The sheet’s biga schedule is **20–22 h at 18 °C**. These are method specifications distinct from the original-ciabatta note removed from the bake text.

## 4. Grissini stirati · `grissini`

**Chosen method.** Fulvio Marino, *Grissini torinesi*. The Piedmontese baker’s Rai demonstration gives the full sequence for his einkorn version, including shaping by pulling the ends, a timed proof and an optional second bake. The regional PAT confirms the local stretch-and-dry technique. [RaiPlay](https://www.raiplay.it/video/2021/10/Grissini-torinesi---e-sempre-mezzogiorno-26102021-86a88dcc-9224-41b6-a269-803c54906eb7.html), [Regione Piemonte PAT](https://www.piemonteagri.it/qualita/it/prodotti/paste-e-dolci/306-grissino-stirato)

**`patch`**

```json
{
  "data": {
    "split": 0.75,
    "prefFinal": [1.5, 0.5],
    "bakeMin": 20
  },
  "texts_it": {
    "mixText": "Impasta farina, lievito e acqua, poi aggiungi il sale e infine l’olio a filo. Punta a 25 °C a fine impasto, valore indicativo La Madia.",
    "shape": "Taglio e stiratura: dai all’impasto una forma rettangolare su un piano spolverato di farina di mais. Taglia fettine sottili, tirale dai capi e mettile in teglia",
    "note": "Lascia i grissini già stirati in teglia e coperti per 1 h fuori frigo, valore indicativo La Madia.",
    "proofNote": "Nel metodo diretto lascia riposare i grissini stirati e coperti per 30 min. I tempi con biga o poolish sono un valore indicativo La Madia.",
    "bake": "Cuoci in forno statico a 200 °C per 20 min. Se sono ancora morbidi, falli raffreddare sulla griglia e rimettili in forno per altri 10 min. Preriscaldo di 20 min: adattamento La Madia per il forno di casa."
  }
}
```

**`provenance`**

- `folds` absent, effectively zero at the preset hydration — **source, Marino**. He rests the covered dough after mixing and then cuts and stretches it.
- `split` `0.75` — **source, Marino**, **90 min bulk** and **30 min after stretching**, both at room temperature. Arithmetic: `90 / (90 + 30) = 0.75`.
- `prefFinal` `[1.5,0.5]` — **adattamento** for biga or poolish, using Marino’s direct timings. Arithmetic: `[90 / 60, 30 / 60] = [1.5, 0.5] h`.
- `outHours` and `note` **1 h**, `tDough` **25 °C**, and `preheat` **20 min** — **adattamento**, existing app defaults. The **30 min** in `proofNote` is **source, Marino**.
- `bakeMin` **20** and `bake` **200 °C static for 20 min**, with **10 min** more after cooling if still soft — **source, Marino**. The **20 min** preheat is **adattamento**. `shape` contains no numbers.

## 5. Panini morbidi al latte · `panini`

**Chosen method.** Fulvio Marino, *Panini al latte in teglia*. The Rai demonstration is a complete Italian bakery method for milk-and-butter tray rolls. The recap gives an approximate duration for the shaped rise, and Marco De Grada’s professional IRCA sheet supplies the final-dough temperature separately. [RaiPlay](https://www.raiplay.it/video/2024/09/Panini-al-latte-in-teglia---e-sempre-mezzogiorno-24092024-b36450e1-97d0-48d8-94a1-1dcb089e38d9.html), [demonstration recap](https://www.ricetteintv.com/e-sempre-mezzogiorno-panini-al-latte-in-teglia-di-fulvio-marino/), [De Grada’s IRCA sheet](https://www.ircagroup.com/it/ricette/panini-al-latte-soffici)

**`patch`**

```json
{
  "data": {
    "split": 0.5263,
    "prefFinal": [0.8333, 0.75]
  },
  "texts_it": {
    "mixText": "Mescola farina, lievito e quasi tutto il latte. Unisci zucchero, sale e latte rimasto. Quando l’impasto è liscio, incorpora il burro a pezzetti.",
    "shape": "Formatura: ripiega ogni pezzo su se stesso, fai una pallina liscia e mettila in una pirofila imburrata, lasciando un po’ di spazio tra i panini",
    "note": "Lascia i panini già formati e coperti per 2 h fuori frigo, valore indicativo La Madia.",
    "proofNote": "Lascia lievitare fino al raddoppio, circa 45 min nel metodo diretto. I tempi con biga o poolish sono un valore indicativo La Madia.",
    "bake": "Spennella con latte e cuoci in forno statico a 240 °C per 12–14 min. Preriscaldo di 20 min: adattamento La Madia per il forno di casa."
  }
}
```

**`provenance`**

- `folds` absent, effectively zero at the preset hydration — **source, Marino**. The covered bulk goes directly to dividing and shaping.
- `split` `0.5263` — **source, Marino**, **50 min bulk** and approximately **45 min shaped or until doubled**. Arithmetic: `50 / (50 + 45) ≈ 0.5263`.
- `prefFinal` `[0.8333,0.75]` — **adattamento** for biga or poolish, using the same direct timings. Arithmetic: `[50 / 60, 45 / 60] ≈ [0.8333, 0.75] h`. The **45 min** in `proofNote` is **source, Marino**, as reported in the recap.
- `outHours` and `note` **2 h** and `preheat` **20 min** — **adattamento**, existing app defaults.
- `tDough` **26 °C** — **source, De Grada**, lower endpoint of **26–27 °C** for his milk-roll formula.
- `bakeMin` **13** and `bake` **240 °C for 12–14 min** — **source, Marino**. Arithmetic: `(12 + 14) / 2 = 13 min` for the existing timer. The **20 min** preheat is **adattamento**. `shape` contains no numbers.

**Formula check.** The current `hyd: 62.5` correctly encodes zero added water in this engine. Its water accounting is `70 × 0.87 + 10 × 0.16 = 62.5%`, from the milk and butter additions.

## 6. Focaccia classica · `focaccia`

**Chosen method.** Fulvio Marino, *Focaccia di casa*. The Italian baker’s Food Network demonstration gives a complete direct method for a plain tray focaccia with oil, brine and dimples. It has a timed bulk, a rest between two stretches, and one home-oven bake. Molino Spadoni supplies the two post-fridge stages for the optional cold workflow. [Food Network Italia demonstration](https://www.youtube.com/watch?v=a_H2sWLYCaE), [demonstration recap](https://www.ricetteintv.com/nel-forno-di-casa-tua-focaccia-di-casa-di-fulvio-marino/), [Molino Spadoni cold method](https://www.molinospadoni.it/ricette/focaccia-ad-alta-idratazione/)

**`patch`**

```json
{
  "data": {
    "folds": [0, 0, ""],
    "split": 0.8,
    "prefFinal": [2, 0.5]
  },
  "texts_it": {
    "mixText": "Mescola farina e gran parte dell’acqua. Unisci il lievito, poi il sale e l’acqua rimasta. Incorpora l’olio per ultimo. Punta a 24 °C a fine impasto, valore indicativo La Madia.",
    "shape": "Stesura: rovescia l’impasto in una teglia ben oliata e allargalo piano con le mani",
    "fridgeShape": "Prima del frigo: raccogli l’impasto a palla e mettilo in una ciotola unta, con la chiusura sotto. Copri",
    "note": "Fuori dal frigo tieni l’impasto coperto per 90 min. Poi stendilo in teglia unta e lascialo lievitare per altri 90 min.",
    "proofNote": "Nel metodo diretto, dopo 30 min in teglia, finisci di stendere l’impasto fino ai bordi. I tempi con biga o poolish sono un valore indicativo La Madia.",
    "bake": "Mescola acqua, olio e sale, versa la salamoia sulla focaccia e fai le fossette con i polpastrelli. Cuoci in forno statico a 240 °C per 20 min. Preriscaldo di 40 min: adattamento La Madia per il forno di casa."
  }
}
```

**`provenance`**

- `folds` `[0,0,""]` — **source, Marino**. He goes from mixing to covered bulk, then to stretching in the pan. The second stretch is part of pan handling.
- `split` `0.8` — **source, Marino**, **2 h bulk** and **30 min in the pan** between stretches. Arithmetic: `120 / (120 + 30) = 0.8`.
- `prefFinal` `[2,0.5]` — **adattamento** for biga or poolish, using the direct stages. Arithmetic: `30 / 60 = 0.5 h`. `proofNote` **30 min** is **source, Marino**.
- `outHours` **3 h** and `note` **90 min covered out of the fridge plus 90 min in the oiled pan** — **source, Molino Spadoni**. Arithmetic: `(90 + 90) / 60 = 3 h`. The pre-chill shape also comes from Spadoni. The engine’s fixed pre-fridge rest differs from the mill’s schedule.
- `tDough` **24 °C** and `preheat` **40 min** — **adattamento**, existing app defaults.
- `bakeMin` **20** and `bake` **240 °C static for 20 min** — **source, Marino**. The **40 min** preheat is **adattamento**. `shape` contains no numbers.

**Formula check.** Marino’s direct dough gives `330 / 500 = 66%` water, `40 / 500 = 8%` oil and `11 / 500 = 2.2%` salt. His process is the reference for the preset’s timing. The preset’s 70% water, 5% oil and 2% salt define a different focaccia dough.

## 7. Crackers · `crackers`

**Chosen method.** Flora De Iacob, *Crackers al germe di grano – Lab.*, Molino Petra. The Italian mill’s technical recipe closely matches the wheat-germ, honey and sesame variant. It covers mixing through baking and gives visual endpoints for both bulk and baking. [Petra recipe](https://ricette.farinaearte.it/ricette/crackers-al-germe-di-grano-lab), [Petra author index](https://ricette.farinaearte.it/ricette?page=6)

**`patch`**

```json
{
  "texts_it": {
    "mixText": "Impasta farina, germe di grano, acqua e lievito. Aggiungi nell’ordine sale, miele, sesamo tostato e olio. Copri e lascia raddoppiare. Temperatura finale di 25 °C e timer della puntata: valore indicativo La Madia.",
    "shape": "Stesura: tira la sfoglia a circa 4 mm col mattarello. Mettila sulla carta forno, bucherellala col rullo e tagliala a quadratini",
    "note": "All’uscita dal frigo spennella con la salamoia, cospargi con germe di grano e lascia riposare per 1 h, valore indicativo La Madia.",
    "proofNote": "Spennella con la salamoia di acqua, olio e sale, cospargi con germe di grano in scaglie e lascia lievitare 30 min.",
    "bake": "Inforna a 200–210 °C e cuoci finché i crackers sono dorati. Preriscaldo di 20 min e controllo al timer di 14 min: adattamento La Madia per il forno di casa."
  }
}
```

**`provenance`**

- `folds` `[0,0,""]` — **source, De Iacob**. The covered dough goes from mixing to bulk until doubled, then straight to rolling.
- `split` **0.85** and `prefFinal[0]` **0.5 h** — **adattamento**, existing timer settings. Petra gives **doubling** as the bulk endpoint and supplies no bulk duration.
- `prefFinal[1]` **0.5 h** and `proofNote` **30 min** — **source, De Iacob** for the post-brushing proof. Arithmetic: `30 / 60 = 0.5 h`. The app uses that as the shaped-proof setting in its preferment modes and scales it with room temperature.
- `outHours` and `note` **1 h**, `tDough` **25 °C**, `preheat` **20 min**, and `bakeMin` **14 min** — **adattamento**, existing app defaults. The source gives neither a cold workflow nor a timed bake.
- `shape` **about 4 mm** and `bake` **200–210 °C until golden** — **source, De Iacob**. The **20 min** preheat and **14 min** check in `bake` are **adattamento**.