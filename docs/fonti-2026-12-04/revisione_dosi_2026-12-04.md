# La Madia recipe-source audit

The clearest changes are **0.50 g/cm² as the Roman teglia default**, **2.5% salt and 280 g dough balls for canotto**, and **0.54 g/cm² for focaccia classica**. For classic focaccia, two technical sheets also agree on a **10:10:1 water–oil–salt brine by weight**. The quantity to pour has weaker support than the ratio.

Current values come from the checked-out [styles](web/styles.js:4) and [calculator](web/engine.js). I used the [repository source notes](docs/fonti.md) to locate references. Percentages are on flour weight unless specified, and tray loads use raw dough and the full tray area. Confidence refers to the proposed decision. Where a page attributes its formula to a named baker, I count the baker once. No files were modified.

## 1. Pizza in teglia romana

**Current:** 0.50 / 0.60 / 0.70 g/cm², default 0.60.

- **Associazione Pizza Romana** gives “900/950 grammi per teglie di 60 x 40 cm” for its classic version, or **0.375–0.396 g/cm²**. Its contemporary version gives “1200 grammi per teglie 60 x 40”, or **0.50 g/cm²**. [Il disciplinare](https://associazionepizzaromana.com/disciplinare/)
- **Quelli di Bonci** lists “Ingredienti per una teglia 40×30” with 335 g flour, 251 g water, 7 g salt, 7 g oil and 1.06 g fresh yeast. The listed ingredients total about 601 g, or **0.50 g/cm²**. I could read the indexed text of the PDF and open the companion page. The PDF itself did not render in the browser tool. [Manual, p. 12](https://www.quellidibonci.com/wp-content/uploads/2025/10/disciplinare-qdb.pdf#page=12) · [Companion page](https://www.quellidibonci.com/disciplinare-quelli-di-bonci/)
- **Luca Pezzetta** gives “in una teglia 30x30 ne mettete 450 di impasto”, or **0.50 g/cm²**. **Molino Grassi** gives “base x altezza : 2” and “1200 g” for 60 × 40 cm. **Molino Vigevano** gives “pagnotte da 1,2 kg” for “teglia in ferro blu 60×40”. Both yield **0.50 g/cm²**. Petra’s Anna Lamberti recipe describes stretching and baking but gives no usable dough-weight-and-area pair. [Pezzetta](https://www.lacucinaitaliana.it/storie/piatti-tipici/teglia-romana-fatta-casa-ricetta-luca-pezzetta/) · [Grassi](https://www.molinograssi.it/recipe/) · [Vigevano](https://molinovigevano.com/guide/la-pizza-in-teglia-romana/) · [Petra](https://ricette.farinaearte.it/ricette/pizza-in-teglia-con-metodo-diretto-di-anna-lamberti)
- The **APITER specification** gives “Area della teglia diviso due, più o meno 20%”, or **0.40–0.60 g/cm²**. It supports 0.60 as an upper limit within that method. [APITER specification](https://laconfraternitadellapizza.net/documenti/Disciplinare-Autentica-Pizza-In-Teglia-Alla-Romana.pdf#page=2)

**Proposed:** Default to **0.50 g/cm²**. For the existing 0.60 and 0.70 options, **keep, label as La Madia adaptation**. **Confidence:** High for the default.

## 2. Pizza contemporanea / canotto

**Current:** 72% hydration, 2.7% salt, 260 g per dough ball.

- **Diego Vitagliano** specifies “72% idratazione 30% biga” in his technical recipe. **Salvatore Lioniello’s** Succivo dough is independently reported at “idratazione del 72%”. Their earlier electric-oven demonstrations used “65% di idratazione” and “67% di idratazione”, respectively. The 72% has support as a preset for this style. [Vitagliano recipe book](https://minetti.staging-pernicecom.it/wp-content/uploads/2025/07/ricettario-vitagliano.pdf#page=4) · [Lioniello at Succivo](https://www.scattidigusto.it/pizzeria-salvatore-lioniello-succivo-recensione-pizze-estate-esplosiva) · [Electric-oven demonstrations](https://www.scattidigusto.it/pizza-canotto-forno-elettrico)
- **Vincenzo Capuano** gives “80%. 560 ml acqua”, “2,5% 17,5 g Sale” and “panetti da 280 gr”. **Carlo Sammarco’s** home formula gives “1 kg di farina” and “25 gr di sale marino”, also **2.5%**. **Carlo De Luca’s** contemporary pizza in Palma Campania uses “panetti da 280 grammi”. [Capuano’s demonstration](https://www.youtube.com/watch?v=7k9--8-7eA4) · [Sammarco](https://www.scattidigusto.it/ricetta-pizza-fatta-casa-carlo-sammarco) · [De Luca](https://www.ilfattovesuviano.it/2025/09/capitolo-pizza-a-palma-campania-dove-la-tradizione-incontra-la-pizza-contemporanea)

**Proposed:** Keep **72%** hydration, change salt to **2.5%** and the default ball to **280 g**. **Confidence:** High for hydration and salt, medium for weight as a general default.

## 3. Focaccia genovese

**Current:** 2.5% dough salt, 230 °C with a 16-minute timer and 16–17 minutes in the instructions, 0.45 g/cm² default tray load.

- **Regione Liguria** lists “Kg. 1 farina 00 rinforzata” and “gr. 20 sale marino”, or **2%**, and gives “18/20 min, 220°”. The collective-mark announcement from **Confcommercio Genova** confirms sea salt among the ingredients and publishes no dose, bake setting or tray load. [Regione Liguria](https://lamialiguria.it/2023/06/focaccia-genovese/) · [Confcommercio Genova](https://www.ascom.ge.it/wp/2025/11/27/il-marchio-focaccia-genovese-passa-alla-camera-di-commercio-sabato-alla-borsa-la-consegna-ufficiale-tra-degustazioni-cultura-e-tradizione/)
- **Ezio Rocchi** gives “40×60” and “un chilogrammo di impasto” at SIGEP, or **0.417 g/cm²**, and bakes at “230°/240°” for “15′”. His **Molino Grassi** direct method repeats “1000 g” for “40x60 cm” and gives “230°C” for “16/17 minuti”. These are two publications of the same baker’s method. [Rocchi at SIGEP](https://www.scattidigusto.it/focaccia-genovese-ricetta-perfetta) · [Rocchi for Molino Grassi](https://www.molinograssi.it/recipe-author/ezio-rocchi/)
- **Fulvio Marino** gives “500 g di farina tipo 0”, “12 g di sale” and “230° per 15/20 minuti”. That is **2.4%** salt and a bake range that includes the app timer. RAI specifies “550 grammi” per portion without a tray area. [RaiPlay](https://www.raiplay.it/video/2023/02/Zitti-e-buoni---Fugassa-genovese---e-sempre-mezzogiorno---09022023-7e176e94-f5a8-4757-9b65-9ef42f5a9d23.html)

**Proposed:** Keep **230 °C and the 16-minute timer**. For **2.5% salt** and **0.45 g/cm²**, **keep, label as La Madia adaptation**. **Confidence:** High for the current bake setting, low for an exact regional salt or load default.

## 4. Padellino torinese

**Current:** 70% hydration, 3% oil, 235 g for a 20 cm pan.

- **Slow Food Editore** describes a “padellino di circa 20 centimetri” and says “ognuno ha il suo metodo”. **Molino Vigevano** gives “62% – 65%” hydration, “3.5% – 4%” oil and “circa 250 grammi” for a 20 cm pan in its traditional method. Its modern biga method gives hydration “intorno al 70%” and “olio extravergine di oliva 3%”. [Slow Food, printed p. 89](https://www.slowfood.it/wp-content/uploads/2016/11/Pagine-da-Pizza.pdf#page=42) · [Molino Vigevano](https://molinovigevano.com/guide/pizza-al-padellino-tecniche-e-metodi-di-lavorazione/)
- **Luca Scarcella**, a Turin baker, gives “1 kg di farina tipo ‘1’”, “600 g di acqua” and “50 g di olio extravergine”, or **60% water and 5% oil**, and “180-200 g” for “18-20 cm”. **Debora Rossetto** gives “20 cm di diametro” and “forme da 220 g” for her Piedmontese multigrain version. [Scarcella](https://www.lacucinaitaliana.it/news/cucina/pizza-al-padellino-preparare-in-casa-ricetta-luca-scarcella/) · [Rossetto, pp. 17–18](https://www.corsi.strudelina.it/wp-content/uploads/2024/02/Pizze-e-Focacce.pdf#page=17)

**Proposed:** For **70%, 3% and 235 g**, **keep, label as La Madia adaptation**. Keep the **20 cm** pan as documented. **Confidence:** High for pan size, low for an exact common formula.

## 5. Piadina riminese

**Current:** 44% water, 12% fat by weight, selectable as lard or olive oil.

- The **IGP disciplinare** gives water “quanto basta per ottenere un impasto omogeneo” and fats up to “250 grammi” per kilogram of flour, a **25% ceiling**. [Gazzetta Ufficiale, p. 13 of the PDF](https://www.gazzettaufficiale.it/eli/gu/2022/12/15/292/sg/pdf#page=13)
- **Romagna Tourism**, specifically for the coastal riminese, gives “500 g di farina 00”, “60 g di strutto (oppure 60 ml di olio extravergine)” and “Circa 250 ml di acqua tiepida”. That is **about 50% water** and **12% lard**, with the oil measured by volume. **Riviera di Rimini** gives “500 gr. di farina bianca” and “30 gr. di strutto oppure 5 cucchiai di olio extravergine d’oliva”, or **6% lard**. **Rimini.com** gives “mezzo chilo di farina bianca, 50 grammi di strutto” and “acqua tiepida”, or **10% lard** with water unquantified. [Romagna Tourism](https://romagnatourism.it/ricette-romagnole) · [Riviera di Rimini](https://riviera.rimini.it/it/enogastronomia/ricette/ricetta-piada-piadina) · [Rimini.com](https://www.rimini.com/news/piadina-la-ricetta-riminese-le-varianti-e-le-farciture-)

**Proposed:** For **44% water and 12% fat**, **keep, label as La Madia adaptation**. **Confidence:** High that the IGP leaves the exact dose open, low for a common riminese dose.

## 6. Focaccia classica

**Current:** The instructions call for brine before baking, with no quantities. Dough oil is 5% and default tray load is 0.65 g/cm².

- **Grandi Molini Italiani** gives “700 g Olive oil (7%)” and “1.3 kg of dough for 40 x 60 cm baking trays”, or **0.542 g/cm²**. Its brine uses “2-3 g of salt”, “50 g of lukewarm water” and “50 g of extra virgin olive oil”. [Focaccia, direct method](https://www.grandimolini.it/en/focaccia-direct-method/)
- **Puratos Italia’s** focaccia sheet gives “1300 g in teglia 60x40 cm”, the same **0.542 g/cm²**, and **40 g oil per 1,000 g flour**, or **4%**. It gives **100 g water, 100 g oil and 10 g salt** for that tray. **Petra’s** focaccia soffice independently lists “100 g acqua”, “100 g olio extravergine d’oliva”, “10 g sale”, and gives **50 g dough oil per 1,000 g flour**, or **5%**. Its brine formula gives the same ratio. Only the Puratos sheet explicitly ties this dose to a 60 × 40 cm tray. [Puratos Italia, p. 7](https://www.puratos.it/content/dam/italy/documents/materiali-pdf/ricettari/ricettario-panificazione/Ricettario%20O-TENTIC%20MEDITERRANEO%20SALATO%202019.pdf#page=7) · [Petra technical sheet](https://www.farinapetra.it/0PDF/Ricette2/Focaccia%20Soffice%20Petra%209.pdf#page=1)
- **Molino Spadoni’s** high-hydration version gives “Acqua 50 g”, “Olio extravergine d’oliva 30 g” and “Sale 3 g” for a 25 × 38 cm tray. The named **Fulvio Marino** home recipe gives “250 g olio evo, 100 g acqua, 30 g sale” in its demonstration recap. [Spadoni](https://www.molinospadoni.it/ricette/focaccia-ad-alta-idratazione/) · [Marino’s demonstration recap](https://www.ricetteintv.com/nel-forno-di-casa-tua-focaccia-di-casa-di-fulvio-marino/)

**Proposed:** Change the default tray load to **0.54 g/cm²** and add the **10:10:1 water–oil–salt ratio by weight**. Show **100/100/10 g for 60 × 40 cm** as the Puratos example. For a fixed amount to pour across the app’s tray sizes and for the **5% dough oil**, **keep, label as La Madia adaptation**. **Confidence:** High for the tray load and ratio, low for a common pour quantity or dough-oil dose.

## 7. Crackers al germe di grano

**Current:** No wheat germ quantity in the dough or topping calculator. The instructions mention scattering it on top. The calculated topping ingredients are the brine.

- **Flora De Iacob / Petra** lists “500g farina Petra 3”, “25g Brick 25” in the dough, and “50g brick 25” for the finish. That is **5% in the dough and 10% on top**, both on the listed Petra 3 flour. **Piergiorgio Giorilli’s** crackers use a different formula and give no wheat germ dose. [De Iacob / Petra](https://ricette.farinaearte.it/ricette/crackers-al-germe-di-grano-lab) · [Giorilli](https://www.italiangourmet.it/ricette/i-crackers/)

**Proposed:** For the current calculator, **keep, label as La Madia adaptation**. If the De Iacob formula is referenced, report **25 g in the dough and 50 g on top per 500 g flour** as her published doses. **Confidence:** High for the attribution, low for a two-source change.

## 8. Focaccia barese

**Current:** 60% soft-wheat flour and 40% semola, 80% total hydration including potato water, 20% potato, 2.3% salt, 9% oil, and selectable leavening.

- **Giovanni Di Serio**, Bari baker and consortium president, gives “300 g di farina di tipo ‘0’”, “200 g di semola rimacinata di grano duro”, “100 g di patate”, “200 g di lievito madre”, “10 g di sale fino”, “50 ml di olio extra vergine di oliva” and “300/350 g di acqua”. Topping is “400 g di pomodorini”, “20 olive baresane”, oregano, salt and oil to taste. On the **500 g listed flour** basis, that is **60% type 0, 40% semola, 60–70% added water, 20% potato, 40% whole starter, 2% salt, and 10 mL oil per 100 g flour**. Topping is **80% tomatoes** and **4 olives per 100 g flour**. [PAT Puglia, Di Serio’s recipe](https://www.patpuglia.it/it/17/La_tradizionale_ricetta_dell%E2%80%99unica_ed_inimitabile_focaccia_barese/46)
- For **total flour including the starter**, PAT Puglia gives no starter hydration. Using La Madia’s **50%-hydration solid starter** as the explicit assumption, total flour is **633.3 g**. The formula becomes **47.37% added type 0 flour, 31.58% added semola, 21.05% flour supplied by the starter, 47.37–55.26% added water, 15.79% potato, 1.58% salt, and 7.89 mL oil per 100 g total flour**. Whole starter is **31.58%**, already represented by its flour and water. Water including starter water is **57.89–65.79%**, before counting potato water. Topping is **63.16% tomatoes** and about **3.16 olives per 100 g total flour**, plus the unweighed seasonings. [PAT Puglia](https://www.patpuglia.it/it/17/La_tradizionale_ricetta_dell%E2%80%99unica_ed_inimitabile_focaccia_barese/46) · [App starter model](web/engine.js)
- **Direct yeast is documented in Bari.** Antonio Fiore’s bakery gives “1 kg di farina 00”, “750 ml di acqua”, “27 g di sale”, “20 g di zucchero” and “25 g di lievito di birra”. That is **75% water, 2.7% salt, 2% sugar and 2.5% baker’s yeast**. The procedure starts by mixing the yeast directly with the flour or dissolving it in the dough water. A separate local interview describes baker’s yeast in use among old-town bakeries. [Panificio Fiore’s formula](https://www.cucchiaio.it/articolo/la-vera-ricetta-della-focaccia-barese-del-panificio-fiore.amp.html) · [Barinedita’s bakery interviews](https://www.barinedita.it/storie-e-interviste/n511-dal-forno-girevole-allo-zucchero-nell-impasto--tutti-i-segreti-della-focaccia-barese)

**Proposed:** For the app formula, **keep, label as La Madia adaptation**. Attribute the sourdough formula to Di Serio and the direct method to Fiore when documenting them. **Confidence:** High that both methods are documented, low for a single shared formula.

## 9. Pane di Altamura DOP

**Current:** 60% hydration and 2% salt on total flour in the calculator, with a variable sourdough dose. The style requires sourdough.

- The **published disciplinare** specifies “kg 20 (20%) di lievito naturale”, “kg 2 (2%) di sale marino” and “kg 60 (60%) circa di acqua” per quintal of semola. The **Consorzio’s process page** independently confirms the published interpretation with “20 kg (20%) di lievito naturale”, “2 kg (2%) di sale marino” and “60 L (60%) circa di acqua” per **100 kg semola**. Both give **18 °C** for the water in those texts. [Disciplinare, art. 5](https://www.masaf.gov.it/flex/cm/pages/ServeAttachment.php/L/IT/D/3%252F0%252Fa%252FD.e3b7209cf356f339b896/P/BLOB%3AID%3D3347/E/pdf?mode=download#page=5) · [Consorzio, Fasi della lavorazione](https://www.panealtamuradop.it/pane-dop/fasi-della-lavorazione/)

**Proposed:** For the DOP formula, dose **20 kg whole starter, about 60 L added water and 2 kg sea salt per 100 kg semola added at mixing**. The app counts starter flour and water in its totals, so applying the published figures directly to its existing percentage fields would change the formula. **Confidence:** High. The two publications describe the same DOP rule.

## 10. Ciabatta

**Current:** 28 °C final dough temperature. Biga mode inherits **44% hydration and 50% flour share** as global defaults. The share is adjustable.

- **Ezio Marinato / Molino di Pordenone, Tipo 0:** “Farina 302 F/0 Forza+ gr 10.000”, “Acqua (45%) gr 4.500”, then “Farina 300 I/0 Impasto+ gr 1.000” at final mix, and “Temperatura finale impasto: 27/28 °C”. That gives **45% biga hydration and 90.9% flour share**. His durum version gives “1.000 g” semola and “500 g di acqua” in the biga, then another “1.000 g” semola, and “28°” for the dough, yielding **50% hydration and 50% share** for that version. [Molino di Pordenone technical sheet](https://www.molinopordenone.it/images/ricette/pdf/Ciabatta.pdf#page=1) · [Marinato’s durum recipe](https://www.italiaatavola.net/ricette/ciabatte-di-grano-duro-di-ezio-marinato/68139/)
- **Marinato’s account of the original** gives “una biga con il 50% di acqua e niente farina di rinfresco”. **Il Pane di Arnaldo** independently describes the final mix as adding “solo acqua, sale e malto d’orzo”. Both imply **100% of flour in the biga** for the original. The **Comune di Adria** resolution reproduced by Accademia del Pane documents Cavallari and the local origin and gives no comparable formula values. [Marinato on the original](https://www.italiangourmet.it/la-ciabatta-spopola-in-francia-il-dilemma-con-o-senza-olio/) · [Il Pane di Arnaldo](https://www.studiogem.it/pane_di_arnaldo/la-ciabatta-polesana.html) · [Adria resolution](https://www.accademiadelpane.it/news-eventi.asp)
- **Molino Gaiero & Gabutti** gives “1,35 l (45%)” for 3 kg biga flour, “Biga | Tutta” in the final mix with no new flour, and “+27°С” for the final dough. This independently supports **45% hydration** for a professional soft-wheat ciabatta. [Molino Gaiero & Gabutti](https://www.molinogaierogabutti.it/ricette/ciabatta-con-biga/)

**Proposed:** Keep **28 °C** and use **45% biga hydration** for the soft-wheat preset. For the generic **50% flour share**, **keep, label as La Madia adaptation**. Use **100% share** when explicitly describing the original Polesana method. **Confidence:** High for the temperature, soft-wheat hydration and original share. Low for a common share across versions.

## 11. Poolish yeast at 20–22 °C

**Current:** The calculator uses a temperature-adjusted curve, with comments giving approximately **1.5% for 2–3 h**, **0.7% for 6–8 h** and **0.1% for 12–16 h**. At the default **21 °C**, the calculated values without recipe or user corrections are approximately **1.31–1.77%**, **0.48–0.78%**, **0.069–0.154%**, and **0.05%** for **18–20 h**, respectively. All figures below are fresh yeast on poolish flour. [App curve](web/engine.js)

- **Piergiorgio Giorilli** gives “1-2 ore = 2,5-3%”, “4-5 ore = 1,5%”, “7-8 ore = 0,5%”, “10-12 ore = 0,2%” and “15-18 ore = 0,1%” at **20–22 °C**. **Molino Moras** publishes the same numerical schedule and identifies “circa 20°C”. [Giorilli, *La mia pizza*](https://books.google.com/books?id=0-tQEQAAQBAJ) · [Molino Moras](https://www.molinomoras.live/blogs/consigli-e-benessere/il-poolish-come-si-usa-e-cose)
- **Luca Pezzetta** uses “1 kg farina”, “1 kg acqua” and “1 g di lievito” for “18/20 ore” at “18/22°C”, or **0.10%**. **Molino Rachello** gives “0,1% lievito → 16–20 ore a 18–20°C”, “0,2% lievito → 12–16 ore” and “0,5% lievito → 8–10 ore”. Its temperature range for the long dose overlaps Pezzetta’s at **20 °C** within the app’s requested band. [Pezzetta](https://www.scattidigusto.it/lezioni-di-pizza-il-poolish-o-biga-liquida-di-luca-pezzetta) · [Molino Rachello](https://www.molinorachello.it/it/poolish-come-prepararlo-e-consigli-per-impasti-perfetti)
- **Petra’s** worked example gives “300 g farina”, “3 g lievito di birra fresco” and “in frigo … almeno 18 ore”. **Molino Grassi** gives “25°C” for its milk-based croissant poolish and judges maturity by visible cracking. Those conditions give no comparable room-temperature dose for the requested windows. [Petra](https://www.farinapetra.it/news/post/?page=Notizie3&permalink=/poolish-con-petra-0101-hp) · [Molino Grassi](https://www.molinograssi.it/recipe-type/dolci/page/2/)

**Proposed:** Use the shared points as calibration references around **20 °C**: **2.5–3% at 2 h**, **0.5% at 7–8 h**, **0.2% at 12 h**, **0.1% at 15–16 h**, and **0.1% at 18–20 h**. For doses between the supported points and for extending the long dose through **22 °C**, **keep, label as La Madia adaptation**. **Confidence:** Medium. The late schedules partly overlap and differ in the dose they give around 15–16 h.

## Summary

| Item | Field | Current | Proposed | Sources | Confidence |
|---|---|---|---|---|---|
| Teglia | Tray load | 0.50 / 0.60 / 0.70 g/cm², default 0.60 | **Default 0.50**. Keep, label other options as La Madia adaptations | APR, Pezzetta, Bonci, Grassi, Vigevano, APITER | High for default |
| Canotto | Hydration | 72% | Keep **72%** | Vitagliano, Lioniello | High |
| Canotto | Salt | 2.7% | **2.5%** | Capuano, Sammarco | High |
| Canotto | Piece weight | 260 g | **280 g** | Capuano, De Luca | Medium |
| Genovese | Dough salt | 2.5% | Keep, label as La Madia adaptation | Regione Liguria, Marino | Low |
| Genovese | Bake | 230 °C, 16 min timer | Keep **230 °C / 16 min** | Rocchi/Grassi, Rai/Marino | High |
| Genovese | Tray load | 0.45 g/cm² | Keep, label as La Madia adaptation | Rocchi at SIGEP and Grassi | Low |
| Padellino | Hydration / oil | 70% / 3% | Keep, label as La Madia adaptation | Vigevano, Scarcella | Low |
| Padellino | Piece / pan | 235 g / 20 cm | Keep **20 cm**. Keep 235 g, label as La Madia adaptation | Slow Food, Vigevano, Scarcella, Rossetto | High for pan, low for weight |
| Riminese | Water / fat | 44% / 12% | Keep, label as La Madia adaptation | IGP, Romagna Tourism, Riviera di Rimini, Rimini.com | Low for exact doses |
| Focaccia classica | Brine | Instructions only | **10:10:1 water/oil/salt by weight**. Attribute the **100/100/10 g** tray example to Puratos | Petra, Puratos, Grandi Molini Italiani, Spadoni | High for ratio, low for universal amount |
| Focaccia classica | Dough oil | 5% | Keep, label as La Madia adaptation | Petra, Grandi Molini Italiani, Puratos | Low |
| Focaccia classica | Tray load | 0.65 g/cm² | **0.54 g/cm²** | Grandi Molini Italiani, Puratos | High |
| Crackers | Wheat germ, dough / top | No doses | Keep, label as La Madia adaptation. De Iacob reference **5% / 10%** | De Iacob/Petra, Giorilli | High for attribution, low for change |
| Barese | Formula / leaven | App blend, selectable leaven | Keep, label as La Madia adaptation. Attribute sourdough to Di Serio and direct yeast to Fiore | PAT Puglia, Panificio Fiore, Barinedita | High for documented variants |
| Altamura DOP | Starter / water / salt | Variable / 60% / 2%, total-flour basis | **20 kg starter / ~60 L added water / 2 kg salt per 100 kg added semola** | Disciplinare, Consorzio | High |
| Ciabatta | Final dough temperature | 28 °C | Keep **28 °C** | Marinato, Molino Pordenone, Gaiero & Gabutti | High |
| Ciabatta | Biga hydration | 44%, inherited | **45%** for the soft-wheat preset | Molino Pordenone, Gaiero & Gabutti | High |
| Ciabatta | Biga flour share | 50%, inherited | Keep, label as La Madia adaptation. **100%** for the documented original method | Marinato, Il Pane di Arnaldo | High for original, low for generic default |
| Poolish | 2–3 h | ~1.31–1.77% at 21 °C | **2.5–3% at 2 h**. Keep the rest of the window as La Madia adaptation | Giorilli, Moras | Medium |
| Poolish | 6–8 h | ~0.48–0.78% at 21 °C | **0.5% at 7–8 h** | Giorilli, Moras, Rachello | Medium |
| Poolish | 12–16 h | ~0.069–0.154% at 21 °C | **0.2% at 12 h**, **0.1% at 15–16 h**. Keep intermediate estimates as La Madia adaptation | Giorilli, Moras, Rachello | Medium |
| Poolish | 18–20 h | 0.05% at 21 °C | **0.10% at 20 °C**. Keep warmer estimates as La Madia adaptation | Pezzetta, Rachello | Medium |