I reviewed all nine recipes in `h4_regionali` against the [regional audit](docs/fonti-2026-12-04/g4_regionali.md) and the published methods. No files were edited.

`source` identifies a published number or a direct conversion. `adattamento` identifies a La Madia default, an engine approximation, or a home-oven translation. For all nine recipes, `bakeProMin` and numeric `bakePro` are absent and inapplicable. For the four unleavened recipes, the existing `split`, `outHours`, and `prefFinal` are inactive placeholders. The engine adds its own mixing and shaping blocks, so a `split` or `prefFinal` conversion describes the rising time only. Recipe text can preserve stages that the timeline cannot schedule separately.

## 1. Pane di Altamura

**Chosen method.** Consorzio Pane di Altamura DOP, *Disciplinare di produzione*, articles 6–7. The local consortium publishes the full reference from sourdough refresh through shaping, baking, and unloading. The proposed home wording distinguishes the app loaf from the protected product. [Consorzio specification](https://www.panealtamuradop.it/wp-content/uploads/2020/09/disciplinare.pdf)

**`patch`**

```json
{
  "data": {"split": 0.67, "prefFinal": [1.5, 0.75]},
  "texts_it": {
    "label": "Pane allo stile di Altamura",
    "desc": "Pane di semola rimacinata di grano duro, lievito madre, acqua e sale marino. Il disciplinare usa il 20% di lievito madre sulla semola e acqua a 18 °C. La temperatura finale d’impasto di 25 °C è un valore indicativo La Madia.",
    "shape": "Formatura: dopo almeno 90 minuti sotto un telo di cotone, pesa e forma a mano. Aspetta 30 minuti, poi rifai la forma alta accavallata o bassa a cappello di prete. Lascia riposare almeno altri 15 minuti. Capovolgi il pane e accompagnalo in forno premendo leggermente su un lato",
    "fridgeShape": "Prima formatura: pesa e forma a mano, poi metti il pane al fresco coperto",
    "note": "Le 2 ore fuori frigo sono un valore indicativo La Madia. Fai riprendere il pane al coperto, rifai la forma e lascia almeno 15 minuti prima di capovolgerlo e infornarlo.",
    "proofNote": "Con il lievito madre segui i riposi della formatura. Con biga o poolish i tempi del programma sono un valore indicativo La Madia.",
    "preheatText": "Scalda la pietra in forno per {m} minuti, adattamento La Madia per il forno di casa.",
    "bake": "Il disciplinare cuoce a 250 °C, 15 minuti a bocca aperta e 45 a bocca chiusa, poi riapre per almeno 5 minuti prima di sfornare. Crosta di almeno 3 mm. Adattamento La Madia per il forno di casa. Cuoci sulla pietra 15 minuti a 250 °C e altri 45 a 220 °C."
  }
}
```

**`provenance`**

- `folds [0,0,""]` — **source, Consorzio**. Covered bulk followed by two hand-shaping operations, with zero separate bulk fold rounds in the sequence.
- `split 0.67`, `shape`, and the 15 minutes in `note` — **source, Consorzio**. At least 90 minutes in bulk, 30 after the first shaping, and at least 15 after the second. At the stated minima, `90 ÷ (90 + 30 + 15) = 0.6667 → 0.67`.
- `prefFinal [1.5,0.75]` — **adattamento**. The app borrows the sourdough schedule for its biga or poolish mode. `90 ÷ 60 = 1.5 h` and `(30 + 15) ÷ 60 = 0.75 h`.
- `outHours 2` and `tDough 25 °C` — **adattamento**. Existing app defaults. The source’s 18 °C is the mixing-water temperature.
- `preheat 45`, home `bakeMin 60`, and home `bake` — **adattamento**. The timer keeps `15 + 45 = 60 min`, with the existing home finish range narrowed to its upper endpoint, 220 °C.
- Official numbers in `bake` — **source, Consorzio**. 250 °C, 15 minutes open, 45 closed, and at least 5 open before unloading. Finished crust at least 3 mm. The unloading interval is separate from the 60-minute cooking timer.

**Formula note.** The reference uses 20 kg of refreshed madre per 100 kg of semola being mixed and at least three refreshments. The calculator varies starter quantity and counts starter flour in total flour, so the two percentages cannot be compared directly. [Consorzio specification, art. 6](https://www.panealtamuradop.it/wp-content/uploads/2020/09/disciplinare.pdf#page=4)

## 2. Focaccia genovese

**Chosen method.** Ezio Rocchi, *La focaccia GENOVESE metodo diretto*, published by Molino Grassi. Rocchi is a Genoese baker and instructor. His method documents the immediate division, bench rest, two stretches, dimpling, brine, and bake as one sequence. Regione Liguria supplies the final dough temperature as the one supplemental figure. [Rocchi’s method](https://www.molinograssi.it/recipe-author/ezio-rocchi/) · [Regione Liguria](https://lamialiguria.it/2023/06/focaccia-genovese/)

**`patch`**

```json
{
  "data": {"folds": [0, 0, ""], "split": 0.1, "prefFinal": [0, 3], "tDough": 22, "bakeMin": 16},
  "texts_it": {
    "desc": "La fugassa di Genova, con le fossette piene di salamoia d’acqua, olio e sale. Dorata e lucida sopra, croccante sotto e morbida dentro.",
    "mixText": "Impasta farina, sale, malto e quasi tutta l’acqua. Dopo 5 minuti aggiungi il lievito e poi l’olio. Versa l’acqua rimasta verso la fine. La Regione Liguria indica 22 °C a fine impasto.",
    "shape": "Formatura: nel metodo Rocchi dividi appena finito l’impasto. La puntata del programma è un valore indicativo La Madia. Dai una piega a ogni pezzo, forma un rettangolo e lascialo 30–40 minuti su un piano infarinato, con la chiusura sotto",
    "proofNote": "Stendi col mattarello e metti in teglia unta, fino al 70% della superficie. Dopo 30–40 minuti allarga fino ai bordi. Dopo 1 ora spolvera di farina, fai le fossette con le tre dita centrali, versa la salamoia e aspetta altri 60 minuti. Con biga o poolish i tempi sono un valore indicativo La Madia.",
    "fridgeShape": "Formatura: piega ogni pezzo a rettangolo e riponilo coperto",
    "note": "Le 3 ore fuori frigo sono un valore indicativo La Madia. Lascia rilassare il rettangolo, stendi in teglia e segui le stesure e la salamoia dell’appretto.",
    "preheatText": "Preriscalda per {m} minuti, adattamento La Madia per il forno di casa.",
    "bake": "Cuoci in forno già caldo a 230 °C per 16–17 minuti, finché la superficie è dorata."
  }
}
```

**`provenance`**

- `folds [0,0,""]` and the one fold in `shape` — **source, Rocchi**. He divides immediately, then folds each portion once. The fold belongs to shaping.
- `split 0.1` — **adattamento**. Rocchi’s immediate division implies `0 ÷ (30 + 30 + 60 + 60) = 0`. The engine’s lower bound is `0.1`.
- `shape` and `proofNote` — **source, Rocchi**. First rest 30–40 minutes, first stretch up to 70%, another 30–40 minutes before the full stretch, 1 hour before dimpling, three middle fingers, and 60 minutes after brining. `mixText` also uses Rocchi’s 5 minutes before adding yeast.
- `prefFinal [0,3]` — **adattamento**. This is a direct dough. For alternate leavens, the shortest published post-division sequence gives `(30 + 30 + 60 + 60) ÷ 60 = 3 h`.
- `outHours 3` and `preheat 40` — **adattamento**. Existing defaults. Rocchi gives an already-hot oven and a room-temperature sequence.
- `tDough 22 °C` — **source, Regione Liguria**. The regional recipe specifies 22 °C final dough temperature.
- `bakeMin 16` and `bake` — **source, Rocchi**. 230 °C for 16–17 minutes. The timer starts at the lower endpoint.

**Formula note.** Rocchi’s reference pan load is `1,000 ÷ (40 × 60) ≈ 0.417 g/cm²`, compared with the app’s middle setting of 0.45. The input brine already gives approximately `0.9 ÷ 17.5 × 1,000 ≈ 51 g` salt per kg of water, close to Rocchi’s 50 g per litre. [Rocchi’s method](https://www.molinograssi.it/recipe-author/ezio-rocchi/)

## 3. Focaccia barese

**Chosen method.** Giovanni Di Serio, *La tradizionale ricetta dell’unica ed inimitabile focaccia barese*, published by PAT Puglia. The Bari baker and consortium president gives a complete sourdough method, including temperature-dependent proof, topping, and a home bake. [PAT Puglia · Di Serio](https://www.patpuglia.it/it/17/La_tradizionale_ricetta_dell%E2%80%99unica_ed_inimitabile_focaccia_barese/46)

**`patch`**

```json
{
  "data": {"split": 0.1, "prefFinal": [0, 8], "preheat": 40},
  "texts_it": {
    "desc": "Focaccia tonda con semola, patate lesse e olio extravergine nell’impasto. Di Serio usa il lievito madre. La temperatura finale d’impasto di 24 °C è un valore indicativo La Madia.",
    "shape": "Staglio: nel metodo Di Serio forma i panetti appena finito l’impasto. La puntata del programma è un valore indicativo La Madia. Girali sul piano unto e mettili su un vassoio oliato",
    "proofNote": "Con il lievito madre lascia i panetti scoperti sul vassoio, senza stenderli. Calcola circa 8 ore sopra i 20 °C, fino a 12 ore tra 15 e 20 °C. Con biga o poolish la durata del programma è un valore indicativo La Madia.",
    "note": "Le 3 ore fuori frigo sono un valore indicativo La Madia. Lascia riprendere il panetto nel contenitore unto. Passalo nella teglia solo quando è pronto da stendere e condire.",
    "preheatText": "Se usi la pietra, mettila sul ripiano basso e preriscalda per almeno {m} minuti. Senza pietra, aspetta che il forno arrivi a temperatura.",
    "bake": "Ungi la teglia tonda da 32 cm, giraci il panetto e stendilo con le dita fino al bordo. Schiaccia a mano circa 200 g di pomodorini per teglia, aggiungi olive baresane, origano, sale e olio. Inforna subito a 250 °C, o a 270 °C se il forno ci arriva. Cuoci per 20–25 minuti."
  }
}
```

**`provenance`**

- `folds [0,0,""]` — **source, Di Serio**. The dough goes from the mixer to the oiled bench and is divided into balls, with zero separate bulk fold rounds.
- `split 0.1` — **adattamento**. The published sequence implies `0 ÷ (0 + 8 h) = 0`. The engine’s lower bound is `0.1`.
- `proofNote` — **source, Di Serio**. Approximately 8–12 hours uncovered as portions, with 8 hours above 20 °C and up to 12 between 15 and 20 °C. `prefFinal [0,8]` is **adattamento** because the app transfers this warm sourdough schedule to biga or poolish.
- `outHours 3` and `tDough 24 °C` — **adattamento**. Existing calculator defaults.
- `preheat 40`, `bakeMin 20`, and `bake` — **source, Di Serio**. At least 40 minutes of preheat for the stone on the low shelf, a 32 cm pan, approximately `400 g tomatoes ÷ 2 pans = 200 g/pan`, 270 °C ideal or 250 °C at home, and 20–25 minutes. The timer starts at 20.

**Formula discrepancies.** Di Serio specifies approximately **400 g per raw piece**, versus the app’s 450 g. His **300–350 g added water per 500 g flour** is 60–70% before counting the water in potato and starter. With the app’s 50%-hydration solid starter and its potato-water coefficient, the same source doses would produce about **70–78% total hydration**. The source gives **50 ml oil**, so the app’s 9% by mass is an approximation. [PAT Puglia · Di Serio](https://www.patpuglia.it/it/17/La_tradizionale_ricetta_dell%E2%80%99unica_ed_inimitabile_focaccia_barese/46)

## 4. Focaccia di Voltri

**Chosen method.** Ilaria Fioravanti and Valentina Venuti, *Focaccia di Voltri*, from *Lievitati di Liguria*. The Genoese publisher’s regional baking manual supplies a complete tray version, reproduced with explicit book attribution. The book’s method uses maize flour in the tray and on top, and gives the full biga, shaping, proof, and bake sequence. [Attributed recipe](https://www.mtchallenge.it/2019/06/18/focacce-ditalia/) · [Sagep book record](https://www.sagep.it/prodotto/lievitati-di-liguria-2/)

**`patch`**

```json
{
  "data": {"split": 0.14, "prefFinal": [0.5, 3], "bakeMin": 15},
  "texts_it": {
    "desc": "Focaccia di Voltri in teglia con farina di mais, dal metodo di Fioravanti e Venuti. Scegli la biga e falla maturare 12–14 ore a 18–20 °C. La temperatura finale d’impasto di 24 °C è un valore indicativo La Madia.",
    "shape": "Staglio: fai la prima piega dopo 15 minuti. La piega a tre del programma è un valore indicativo La Madia. Dopo altri 15 minuti dividi e dai una piega a ogni pezzo. Lascia riposare 30 minuti sul piano infarinato, con la chiusura sotto",
    "proofNote": "Allarga con le mani in una teglia unta e spolverata di farina di mais. Dopo 30 minuti stendi fino ai bordi. Dopo 1 ora spolvera di mais e fai le fossette con entrambe le mani. Lascia lievitare ancora 1 ora.",
    "fridgeShape": "Staglio: dividi, piega ogni pezzo e riponilo coperto",
    "note": "Le 3 ore fuori frigo sono un valore indicativo La Madia. Lascia rilassare i pezzi e riprendi le stesure in teglia con la farina di mais.",
    "preheatText": "Preriscalda per {m} minuti, adattamento La Madia per il forno di casa.",
    "bake": "Cuoci in teglia a 230 °C per circa 15 minuti. Appena sforni, spennella di olio extravergine e togli la focaccia dalla teglia."
  }
}
```

**`provenance`**

- `folds [1,15,"tre"]` — **source, Fioravanti and Venuti** for one bulk fold at 15 minutes. The letter-fold style `tre` is **adattamento**. The second fold is on each portion after division and belongs in `shape`.
- `prefFinal [0.5,3]`, `shape`, and `proofNote` — **source, Fioravanti and Venuti**. Bulk `15 + 15 = 30 min = 0.5 h`. Post-division `30 + 30 + 60 + 60 = 180 min = 3 h`. The source also gives the biga’s 12–14 hours at 18–20 °C. It does not specify a 24 °C final-proof environment, so the pair is a nominal app reference.
- `split 0.14` — **adattamento** for direct dough, using the biga method’s phase proportions as a fallback. `30 ÷ (30 + 180) ≈ 0.143 → 0.14`.
- `outHours 3`, `tDough 24 °C`, `preheat 45` — **adattamento**. Existing defaults.
- `bakeMin 15` and `bake` — **source, Fioravanti and Venuti**. 230 °C for about 15 minutes, followed by immediate oiling and removal from the tray.

**Formula discrepancies.** The book’s dough totals `200 + 400 + 380 + 5 + 5 + 40 + 10 = 1,040 g`, or approximately **520 g per 20 × 30 cm tray**, versus the app’s 200 g portions. Counting the flour and water in the 200 g of biga gives about **82% hydration and 7.45% oil**, versus 78% and 3%. These are material differences when applying the book’s bake to the app’s portions. [Attributed book recipe](https://www.mtchallenge.it/2019/06/18/focacce-ditalia/)

## 5. Focaccia di Recco col formaggio

**Chosen method.** MASAF and Camera di Commercio di Genova, *Disciplinare di produzione della IGP “Focaccia di Recco col formaggio”*, September 2024, tray method. It defines production in Recco and its neighbouring municipalities and specifies the rest, two sheets, filling, venting, and bake. [2024 IGP specification](https://www.ge.camcom.gov.it/it/promuovi/prodotti-tipici/prodotti-dop-e-igp/disciplinare_focaccia_di_recco_settembre_2024.pdf#page=4)

**`patch`**

```json
{
  "data": {"restMin": 30},
  "texts_it": {
    "desc": "Due sfoglie sottilissime senza lievito, con il formaggio fresco in mezzo. Versione di casa ispirata al disciplinare della Focaccia di Recco col formaggio IGP.",
    "mixText": "Impasta farina, acqua, olio e sale finché la pasta è morbida e liscia. Coprila e falla riposare almeno 30 minuti a temperatura ambiente. Temperatura finale 24 °C, valore indicativo La Madia.",
    "shape": "Sfoglie: tira la prima sui dorsi delle mani facendola ruotare, fino a meno di 1 mm. Adagiala nella teglia unta, distribuisci il formaggio a pezzi grandi come noci e copri con una seconda sfoglia ancora più sottile. Salda e rifila i bordi. Per stendere e farcire calcola 25 minuti, valore indicativo La Madia",
    "preheatText": "Preriscalda per {m} minuti, adattamento La Madia per il forno di casa.",
    "bake": "Pizzica la sfoglia superiore in più punti per far uscire il vapore. Aggiungi un filo d’olio e, se vuoi, sale. Il disciplinare cuoce in teglia a 270–320 °C per 4–8 minuti, con più calore sotto. Adattamento La Madia per il forno di casa. Cuoci sul ripiano basso a 250 °C, o al massimo se il forno va oltre, per 8–10 minuti, fino a doratura."
  }
}
```

**`provenance`**

- `folds [0,0,""]` — **source, IGP specification**. Unleavened dough rests covered before stretching, with zero fold rounds. `split 0.5`, `outHours 1`, `prefFinal [1,1]` — inactive.
- `restMin 30` and `shape` — **source, IGP specification**. At least 30 minutes covered at room temperature. Two sheets, the lower one under 1 mm and the upper one thinner, with walnut-sized pieces of cheese. `shapeMin 25` and `tDough 24 °C` are **adattamento**.
- `preheat 45`, `bakeMin 9`, and home `bake` — **adattamento**. Existing 250 °C home setting and 8–10 minute range, with `9 = (8 + 10) ÷ 2` for the timer.
- Official `bake` numbers — **source, IGP specification**. 270–320 °C for 4–8 minutes in a tray, with stronger heat below. The specification gives no vent diameter.

## 6. Piadina romagnola

**Chosen method.** MASAF, *Disciplinare di produzione della “Piadina Romagnola” o “Piada Romagnola” IGP*, consolidated 2022 text, thick style. The official regional method covers mixing, portioning, rolling, and two-sided cooking, and gives the finished dimensions. [Disciplinare IGP, arts. 2 and 5](https://www.gazzettaufficiale.it/eli/gu/2022/12/15/292/sg/pdf#page=13)

**`patch`**

```json
{
  "texts_it": {
    "mixText": "Impasta farina, sale e strutto o olio, aggiungendo l’acqua poco alla volta fino a ottenere una pasta liscia. Temperatura finale 24 °C, valore indicativo La Madia.",
    "shape": "Stesura: fai riposare l’impasto coperto per 30 minuti, valore indicativo La Madia. Dividi in palline e stendi col mattarello. Per la piada cotta punta a 15–25 cm di diametro e 4–8 mm di spessore. Per dividere e stendere calcola 15 minuti, valore indicativo La Madia",
    "preheatText": "Scalda il testo o la padella per circa {m} minuti, valore indicativo La Madia.",
    "bake": "Cuoci sul testo caldo e gira la piada per cuocerla da entrambi i lati. Il disciplinare indica una piastra a 150–300 °C e fino a 4 minuti complessivi. Servila calda."
  }
}
```

**`provenance`**

- `folds [0,0,""]` — **source, IGP specification**. Portioning and rolling follow mixing, with zero fold rounds in the method. `split 0.5`, `outHours 1`, `prefFinal [1,1]` — inactive.
- `restMin 30`, `shapeMin 15`, `tDough 24 °C`, and `preheat 10` — **adattamento**. Existing app defaults. The preheat is for the plate or pan.
- `shape` — **source, IGP specification** for rolling and finished dimensions of 15–25 cm and 4–8 mm. The two scheduling times in the text are **adattamento** as marked.
- `bakeMin 4` and `bake` — **source, IGP specification**. 150–300 °C on the plate and a maximum of 4 minutes total across both sides.

## 7. Piadina romagnola alla riminese

**Chosen method.** Romagna Tourism, *Piadina alla riminese*, in *Le ricette romagnole*. The regional tourism body publishes a complete coast-style home method, including the rest before division, thin rolling, and time per side. [Romagna Tourism recipe](https://romagnatourism.it/ricette-romagnole)

**`patch`**

```json
{
  "texts_it": {
    "mixText": "Impasta farina, strutto o olio e sale con acqua tiepida aggiunta poco alla volta. Se usi il bicarbonato, mettine un pizzico. Temperatura finale 24 °C, valore indicativo La Madia.",
    "shape": "Stesura: lascia riposare il panetto coperto per 30 minuti, poi dividilo e stendi ogni pallina col mattarello a circa 30 cm di diametro e 2–3 mm di spessore. Per dividere e stendere calcola 15 minuti, valore indicativo La Madia",
    "preheatText": "Scalda il testo o la padella per circa {m} minuti, valore indicativo La Madia.",
    "bake": "Cuoci sul testo o in padella antiaderente molto calda, 1–2 minuti per lato. Se si gonfia, bucherella con la forchetta. Farciscila e mangiala calda."
  }
}
```

**`provenance`**

- `folds [0,0,""]` — **source, Romagna Tourism**. The dough rests covered, then is divided and rolled, with zero fold rounds. `split 0.5`, `outHours 1`, `prefFinal [1,1]` — inactive.
- `restMin 30` and `shape` — **source, Romagna Tourism** for the 30-minute covered rest before division and the discs about 30 cm across and 2–3 mm thick. `shapeMin 15` is **adattamento**.
- `tDough 24 °C` and `preheat 10` — **adattamento**. Existing app defaults. The source calls for lukewarm water and a very hot plate or pan.
- `bakeMin 4` and `bake` — **source, Romagna Tourism**. 1–2 minutes per side gives `2 sides × 2 min = 4 min` at the upper end.

**Formula discrepancy.** The selected recipe uses approximately **250 ml water per 500 g flour**, roughly **50% hydration**, versus the app’s 44%. Its oil option is **60 ml EVOO per 500 g flour**, a volume dose. Its lard option gives **12% by weight**, matching the input. [Romagna Tourism recipe](https://romagnatourism.it/ricette-romagnole)

## 8. Taralli pugliesi

**Chosen method.** Marco Lattanzi, Panificio Il Toscano, *Come fare i taralli a casa*, published by *La Cucina Italiana*. The baker’s Puglian semolina method quantifies the rest, ring thickness, boil, drying options, and home bake. [Lattanzi’s recipe](https://www.lacucinaitaliana.it/storie/piatti-tipici/taralli-puglia-ricetta/)

**`patch`**

```json
{
  "data": {"restMin": 5, "before": [{"k": "boil", "min": 180}], "bakeMin": 30},
  "texts_it": {
    "mixText": "Sbatti vino, olio e sale fino a emulsionarli. Unisci la farina e, se li usi, i semi di finocchio. Impasta finché la massa è uniforme e lasciala riposare 5–10 minuti. Temperatura finale 24 °C, valore indicativo La Madia.",
    "shape": "Formatura: fai cordoncini di circa mezzo centimetro di diametro e chiudili ad anello. Per formare la dose del programma calcola 40 minuti, valore indicativo La Madia",
    "before": [
      {
        "title": "Bollitura e asciugatura",
        "text": "Porta a bollore 3 litri d’acqua senza sale. Cala circa 20 taralli per volta e scolali quando salgono a galla. Falli asciugare su un canovaccio per 2–3 ore o tutta la notte. Infornali quando sono asciutti."
      }
    ],
    "preheatText": "Preriscalda per {m} minuti, adattamento La Madia per il forno di casa.",
    "bake": "Cuoci a 200 °C per 20–40 minuti, secondo il forno, fino a doratura. Lascia raffreddare prima di riporli."
  }
}
```

**`provenance`**

- `folds [0,0,""]` — **source, Lattanzi**. A short rest followed by ring formation, with zero fold rounds. `split 0.5`, `outHours 1`, `prefFinal [1,1]` — inactive.
- `restMin 5`, `mixText`, and `shape` — **source, Lattanzi** for the 5–10 minute rest and approximately 0.5 cm cord diameter. The minimum uses the lower endpoint. `shapeMin 40` and `tDough 24 °C` are **adattamento**.
- `before[0].min 180` and its text — **source, Lattanzi**. 3 L unsalted water, about 20 at a time, lift as they rise, and dry 2–3 hours or overnight. The app places the boil-and-dry step `3 × 60 = 180 min` before baking. Check dryness before baking.
- `preheat 20` — **adattamento**. Existing home-oven lead time.
- `bakeMin 30` and `bake` — **source, Lattanzi**. 200 °C for 20–40 minutes. The timer uses the range midpoint, `(20 + 40) ÷ 2 = 30 min`.

**Formula discrepancy.** Lattanzi calls for semola rimacinata, **35% wine, 35% EVOO, 2% salt, and 2.5% fennel**, versus the app’s 30%, 18%, 2%, and 2%. The current `hyd: 26.4` correctly counts the water in the existing wine dose once, `30 × 0.88 = 26.4`. At Lattanzi’s wine dose it would be `35 × 0.88 = 30.8%`, with zero additional water. The validated oil field tops out at 20%, so a faithful formula requires a separate app change. [Lattanzi’s recipe](https://www.lacucinaitaliana.it/storie/piatti-tipici/taralli-puglia-ricetta/) · [Engine validation and wine coefficient](web/engine.js:91)

## 9. Friselle

**Chosen method.** Regione Puglia and Università di Bari, *Friselle di orzo e grano*, PAT Puglia. The regional atlas gives a complete traditional process from mixing and shaping to the double bake. Its first bake is a traditional oven schedule, and it gives no duration for biscottatura. I found local authority for the traditional method, but no complete authoritative match for this app’s all-semolina home preset. The proposed label is **“Friselle di semola · ricetta La Madia.”** [PAT Puglia](https://www.patpuglia.it/it/12/Friselle_di_orzo_e_grano/6_201_C)

**`patch`**

```json
{
  "data": {"split": 0.1, "prefFinal": [0, 2], "after": [{"k": "cut", "min": 22}, {"k": "dry", "min": 27}]},
  "texts_it": {
    "label": "Friselle di semola · ricetta La Madia",
    "desc": "Ciambelle di semola da tagliare e biscottare, ispirate alla scheda PAT pugliese. Il metodo tradizionale usa lievito madre o pasta di riporto. La temperatura finale d’impasto di 25 °C è un valore indicativo La Madia.",
    "shape": "Formatura: nel metodo PAT forma appena finito l’impasto. La puntata del programma è un valore indicativo La Madia. Fai cordoncini di 15 cm e avvolgili su sé stessi a spirale",
    "proofNote": "Lascia lievitare le forme per circa 2 ore nel metodo tradizionale. Con biga o poolish i tempi sono un valore indicativo La Madia.",
    "fridgeShape": "Formatura: avvolgi i cordoncini a spirale e riponili coperti",
    "note": "L’ora e mezza fuori frigo è un valore indicativo La Madia. Lascia riprendere le forme al coperto, finché sono gonfie e pronte da cuocere.",
    "preheatText": "Preriscalda per {m} minuti, adattamento La Madia per il forno di casa.",
    "bake": "Adattamento La Madia per il forno di casa. Prima cottura a 220 °C statico per 20–25 minuti, finché le forme sono dorate e ancora morbide dentro.",
    "after": [
      {
        "title": "Taglio",
        "text": "Appena sforni, separa ogni frisella a metà in diagonale. Se usi il filo, passalo attorno alla forma e tira per dividerla."
      },
      {
        "title": "Biscottatura",
        "text": "Abbassa il forno a 150 °C. Calcola circa 5 minuti per il passaggio, valore indicativo La Madia. Rimetti dentro le metà col taglio verso l’alto quando il forno è sceso a temperatura. Per 35–45 minuti, adattamento La Madia per il forno di casa. Sforna quando sono asciutte e leggere."
      }
    ]
  }
}
```

**`provenance`**

- `folds [0,0,""]` — **source, PAT Puglia**. The mixed dough goes directly to shaping, with zero bulk fold rounds. `shape` uses the PAT’s 15 cm cylinders formed into spirals, and `proofNote` uses its approximately 2-hour proof after shaping.
- `split 0.1` — **adattamento**. The PAT sequence implies `0 ÷ (0 + 120) = 0`, and the app’s minimum is `0.1`. `prefFinal [0,2]` is **adattamento** for biga or poolish, using `120 ÷ 60 = 2 h` from the traditional sourdough or old-dough method.
- `outHours 1.5`, `tDough 25 °C`, and `preheat 30` — **adattamento**. Existing home defaults. In the PAT method the oven heats concurrently with the roughly 2-hour proof.
- `bakeMin 22` and `bake` — **adattamento**. The home first bake retains 220 °C and 20–25 minutes, with the existing 22-minute timer. The PAT explicitly reports **about 2 hours at 200–250 °C** for its traditional first bake.
- `after[0].min 22` and `after[1].min 27` — **adattamento**. The cut is scheduled at `22 min` when the home timer ends. Biscottatura is scheduled at `22 + 5 = 27 min` as a cue, with the oven temperature controlling the actual start.
- `after` technique and temperatures — **source, PAT Puglia** for splitting after the first bake in a diagonal direction and biscottatura at 150 °C. The optional wire cut comes from Carlo Claudio Rizzo’s bakery in Nardò. The 35–45 minutes are **adattamento**. [GAL Terra d’Arneo · Sapori di Antico Forno](https://www.terradarneo.it/wp-content/uploads/2015/07/guida_rete_ld.pdf#page=56)

**Formula discrepancy.** The PAT method lists wheat and/or barley flour, lukewarm water, salt, and madre or old dough. It gives no exact hydration or added oil dose to support the app’s 58% and 3%. Its approximately 50 g is the weight of a **finished frisella**, while the app’s 100 g is the weight of a **raw ring**. [PAT Puglia](https://www.patpuglia.it/it/12/Friselle_di_orzo_e_grano/6_201_C)