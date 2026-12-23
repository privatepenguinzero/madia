# La Madia source audit · `g2_pane_it`

The clearest changes are to identify the grissini as *stirati*, replace the milk rolls’ water-plus-milk formula with a documented milk dough, and reconcile the crackers’ one-hour engine proof with Petra’s 30-minute instruction. The evidence supports several individual values and techniques, but none of the seven presets is fully verified as written. No files were edited.

Percentages below are calculated from the published quantities. Where a source gives a starter without its flour and water composition, the percentages use the separately listed flour and water. An overlap with a published range is identified separately from an exact match. The input supplies no yeast dose for any recipe. I found no source validation for the `split` coefficients, the app’s quantity defaults, or its fixed preheat timers. Source proof times are shown by stage because bulk fermentation, shaped proof, and time out of the fridge are different measurements.

## 1. Pane (pagnotta)

**Origin and reference.** Generic Italian round or oval loaf. For the home cast-iron method, the closest references are master bakers Davide Longoni and Fulvio Marino, with a separate Petra laboratory formula.

- **L — Davide Longoni, *Il pane in pentola*.** 500 g flour, 400 g water, 10 g salt, 100 g mature starter. Final dough 26 °C. Rest 30 min after initial mixing, bulk 3 h with a fold every 45 min, divide into two loaves, preshape and rest 30 min, then shape under tension and place seam-up in a floured basket. Proof 1 h at room temperature and 8–15 h at 8–10 °C. Score and bake in a preheated cast-iron pot at 250 °C, uncover after about 30 min, 40 min total. The base should sound hollow. [Il Cucchiaio d’Argento](https://www.cucchiaio.it/idee-in-cucina/pane-in-pentola-di-davide-longoni/)
- **M — Fulvio Marino, *Pane facile in pentola*.** 300 g type 2 flour, 280 g type 0, 375 g water, 11 g salt, 6 g fresh yeast. Bulk 3 h, shaped proof 90 min at room temperature and 1 h cold. Bake 20 min at 250 °C and 25 min at 220 °C. The account of the demonstration places lid removal in the final 5 min. [RaiPlay](https://www.raiplay.it/video/2026/11/La-ricetta-del-Pane-facile-in-pentola-di-Fulvio-Marino---e-sempre-mezzogiorno-17112026-42e59e64-74c0-4c01-ae09-bd40a4b59acb.html), [demonstration recap](https://www.ultimenotizieflash.com/cucina/ricette-in-tv/fulvio-marino-fa-il-pane-facile-in-pentola-la-ricetta-per-tutti-a-e-sempre-mezzogiorno)
- **P — Petra, Il Laboratorio, *Pane a lievito madre Petra Evolutiva*.** 1 kg flour, 750 g water, 20 g salt, 150 g starter. Two 30-min mixing rests, bulk to 50% volume growth, then round and place upside down in floured baskets. The sheet lists four loaves of about 400 g, 12 h cold, then 1 h at 24 °C while preheating. Load at 240 °C on stone, hot tray or cast iron, reduce to 220 °C and bake about 40 min. [Petra technical sheet](https://www.farinapetra.it/0PDF/BoxPane.pdf#page=1)

| Check | La Madia | Source comparison |
|---|---|---|
| Water / salt / oil / leaven | 68% / 2% / 0% / — | L 80% / 2% / 0% / 20% starter. M 64.7% / 1.90% / 0% / 1.03% fresh yeast. P 75% / 2% / 0% / 15% starter. |
| Weight / final dough | 900 g / 24 °C | L ≈505 g raw per loaf by division, 26 °C. M ≈486 g raw by division. P lists ≈400 g per loaf and 24 °C for the post-fridge rest. |
| Folds / shaping / proof | 3 bowl folds every 30 min, tension and seam-up, `prefFinal` 1.5–2 h, `outHours` 2 h | L supports tension and seam-up, with 45-min fold intervals and a 30-min preshape rest. P corroborates the inverted, floured basket. M supports a 90-min shaped room-temperature stage followed by cold proof. P gives 1 h out of the fridge. |
| Bake / finish | 45 min, 250 °C covered 20 min, then 220 °C uncovered 20–25 min, or steam. Brown crust, hollow base, 96–98 °C core, rack cooling | L and M start at 250 °C in a hot covered pot. M matches the setpoints and 45-min total. P also uses 220 °C after loading. L supports the hollow-base test. The cited pot methods give different lid timings and leave the core target, steam substitution and rack instruction unverified for this preset. |

**Verdict.** **OK** for 2% salt, zero oil, basket orientation and starting at 250 °C in covered cast iron. **Not enough authoritative sources** for the full 900 g schedule, 68% hydration, or the exact covered and uncovered sequence. The Marino temperature schedule has one source and uses smaller loaves.

## 2. Pane in pala

**Origin and reference.** Rome is documented for *pizza alla pala*. I found no authoritative Roman specification for La Madia’s long, low bread under the name *pane in pala*. Gabriele Bonci’s Roman *pane casereccio* is the closest bread comparison. The association specification establishes the identity of the Roman pizza.

- **B — Gabriele Bonci method, *Pane casereccio come Gabriele Bonci insegna*.** The published demonstration uses 300 g flour, about 200 ml water, 100 g natural starter and 7 g salt. Refrigerate for 24 h, turn out gently onto flour, fold the ends towards the centre twice, turn over and score. Bake 30 min at the oven’s highest setting, on refractory stone if available. [Dissapore’s account of the Bonci method](https://www.dissapore.com/cucina/panepizza-la-ricetta-del-pane-come-insegna-bonci-vantaggi-e-svantaggi/)
- **R — Associazione Pizza Romana, *Il disciplinare*, Pizza in Pala.** 80% hydration or exceptionally higher, 20–30 g salt/kg flour, 1–5 g dry yeast/kg or double that weight fresh, flour W 260–350, final dough 22–26 °C. About 2–3 h at ambient temperature before stretching and topping. Long oval, baked directly on the refractory deck, with 300–350 °C given for the electric oven. [Association specification](https://associazionepizzaromana.com/disciplinare/)

| Check | La Madia | Source comparison |
|---|---|---|
| Water / salt / oil / leaven | 80% / 2.2% / 0% / — | B ≈66.7% / 2.33% / no oil in the dough, oil on the bowl / 33.3% starter. R’s pizza covers 80% and 2.2% salt, gives 0.1–0.5% dry or 0.2–1% fresh yeast, and describes oil as a topping. |
| Weight / flour / final dough | 1,000 g / W 300–350 / 24 °C | B’s listed batch is ≈607 g before handling. R’s pizza range includes the app’s W and dough temperature. |
| Folds / shape / proof | Four coil folds every 20 min, three-fold elongated loaf on floured cloth, seam down, `prefFinal` `[2, 1.5]`, `outHours` 2 h | B supports gentle handling and folding a filone, with a different fold, 24 h cold and scoring. R specifies ambient proof followed by stretching for pizza. Neither validates the coil schedule, seam orientation or the app’s final proof. |
| Bake / finish | 35 min in `data`, 35–40 min in text. Stone or steel, 250 °C with steam 15 min, 220 °C dry 20–25 min, 96–98 °C core | B supports refractory stone and gives 30 min at maximum oven heat. R supports a refractory deck for pizza at 300–350 °C. The app’s steam schedule, steel option and core target remain unverified. |

**Verdict.** **Not enough authoritative sources.** Change the description to an app-style high-hydration filone and drop the claim that it is a documented traditional Roman bread. If `prefFinal` stores lower and upper endpoints, order it `[1.5, 2]` as a data correction. That ordering does not establish a proof time.

## 3. Ciabatta

**Origin and reference.** Adria, Rovigo, 1982, developed by Arnaldo Cavallari of Molini Adriesi with baker Francesco Favaron. Adria’s 2009 resolution records the origin and calls for a *disciplinare*. The Academy page mentions an attachment, but I could verify the resolution and its description, not the technical attachment. [Regione del Veneto](https://bur.regione.veneto.it/BurvServices/pubblica/burvGalleryDettaglio.aspx?id=1468), [Comune di Adria resolution reproduced by Accademia del Pane](https://www.accademiadelpane.it/news-eventi.asp)

- **A — *Il Pane di Arnaldo*, *La Ciabatta Polesana*.** Activate the starter, finish the dough after 24 h with water, salt and barley malt, shape after about 4 h, then proof on boards for about another 4 h. **E — Ezio Marinato’s account of the original** gives a biga with 50% water, no fresh flour in the final mix, and no oil. [Il Pane di Arnaldo](https://www.studiogem.it/pane_di_arnaldo/la-ciabatta-polesana.html), [Marinato in Italian Gourmet](https://www.italiangourmet.it/la-ciabatta-spopola-in-francia-il-dilemma-con-o-senza-olio/)
- **D — Ezio Marinato, *Ciabatte di grano duro*.** Biga 1,000 g rimacinata, 500 g water, 10 g compressed yeast, 15–16 h at 18 °C. Add 1,000 g semolina, 1,110 g water, 40 g salt and 10 g malt. Final dough 28 °C. Rest 60 min or to doubling, then 60 min in an oiled tub with a fold every 30 min. Turn out gently, cut 350 g pieces, proof 60 min. Bake starting at 240 °C with steam, drop to 230 °C and open the vent after 20 min. The recipe gives 35 min of baking. [Italia a Tavola](https://www.italiaatavola.net/ricette/ciabatte-di-grano-duro-di-ezio-marinato/68139/)
- **M — Fulvio Marino, *Ciabatta con biga*.** Biga 900 g flour, 450 g water and 9 g fresh yeast, 18 h at 18 °C. Final mix lists 100 g more flour, 350 g water plus a second 5 g entry also labelled water, 20 g salt and 5 g malt. Rest 40 min, turn out onto flour, make a 4–5 cm thick rectangle, cut ≈300 g pieces, proof 35–40 min on floured cloth, invert onto the tray and elongate slightly. Bake static at 250 °C for 20 min with initial mist. [Dolcesalato](https://www.dolcesalato.com/ricette/ciabatta-con-biga-fulvio-marino/)

| Check | La Madia | Source comparison |
|---|---|---|
| Water / salt / oil / leaven | 78% / 2% / 0% / — | D 80.5% / 2% / zero in dough / 0.5% compressed yeast. M 80–80.5%, depending on the duplicated water label / 2% / zero / 0.9% fresh yeast. A and E agree on the original final-mix ingredients. |
| Biga / weight / dough temperature | “biga al 100%”, 400 g, 24 °C, W 300–350 | A and E indicate all formula flour goes into the original preferment. E, D and M give 50% biga hydration. D and M put 50% and 90% of total flour in the biga respectively, with 350 g and ≈300 g pieces. D gives 28 °C final dough. M specifies 13.5% protein for the biga flour and gives no W. |
| Folds / shape / proof | Three coil folds every 20 min, gently spread and cut, invert to bake, `prefFinal` 1 h, `outHours` 2 h | D and M support gentle turnout and cutting on a floured bench. M specifies inversion. D folds every 30 min and proofs 60 min. M gives 35–40 min final proof. A gives about 4 h before shaping and about 4 h on boards. |
| Bake / finish | 25 min default, 240 °C with steam 15 min, then dry 8–10 min, thin crisp crust and open crumb | D supports 240 °C and venting, with the switch at 20 min. M supports initial moisture with a 250 °C, 20-min bake. The Veneto description supports the flattened form, crisp crust and open crumb. |

**Verdict.** **OK** for 2% salt, zero oil in the dough, gentle cutting and initial moisture. **Change** “biga al 100%” to wording that specifies *100% of the flour in the original preferment, with the biga itself at 50% hydration*. **Not enough authoritative sources** for 78%, 400 g, 24 °C, the three coil folds or the precise bake schedule.

## 4. Grissini

**Origin and reference.** Turin and Piedmont. The app’s cut-and-pull method maps to *Grissino stirato* PAT. The *Rubatà* PAT describes rolled, irregular sticks up to 40–50 cm. [Regione Piemonte, Grissino stirato](https://www.piemonteagri.it/qualita/it/prodotti/paste-e-dolci/306-grissino-stirato), [Regione Piemonte, Rubatà](https://www.piemonteagri.it/qualita/it/prodotti/paste-e-dolci/305-rubata)

- **P — Regione Piemonte, *Grissino stirato*.** Starts with strips 10 cm long and about 3 cm wide, pulls by the ends to about 1.50 m, rests after stretching and bakes at 200–250 °C to dry. Records versions with varying fats.
- **S — Luca Scarcella, Forno dell’Angolo, Turin.** 1 kg type 1 flour, 550 ml water, 100 g EVOO, 18 g salt and 5 g malt extract. Bake directly on refractory stone at about 210–220 °C. [Interview and formula](https://www.calendariodelciboitaliano.it/2017/04/22/intervista-luca-scarcella/)
- **G — Molino Pagani, *Grissini stirati all’olio E.V.O.*.** Per 1,000 g flour, 500–600 g water, 22 g salt, 50–75 g oil, 15 g yeast, 10 g malt. Rest 5–10 min, form and oil logs, proof covered 90–100 min, then cut, stretch and bake on perforated trays without steam at 220 °C for about 15 min, depending on size. [Technical recipe book](https://www.molinopagani.it/wp-content/uploads/2025/02/RICETTE-LIBRO-low.pdf#page=25)
- **M — Fulvio Marino, *Grissini torinesi*.** 500 g einkorn flour, 300 g water, 12 g salt, 25 g EVOO, 8 g yeast and 5 g optional malt. Rest 90 min, cut thin slices, hand-stretch, proof 30 min after shaping, then bake static at 200 °C for 20 min. If still soft, cool on a rack and bake 10 min more. [RaiPlay](https://www.raiplay.it/video/2021/10/Grissini-torinesi---e-sempre-mezzogiorno-26102021-86a88dcc-9224-41b6-a269-803c54906eb7.html), [formula and demonstration recap](https://www.ricetteintv.com/e-sempre-mezzogiorno-grissini-torinesi-di-fulvio-marino/)

| Check | La Madia | Source comparison |
|---|---|---|
| Water / salt / oil / yeast | 55% / 2% / 6% / — | S 55% / 1.8% / 10% / dose unstated. G 50–60% / 2.2% / 5–7.5% / 1.5%. M 60% / 2.4% / 5% / 1.6%. |
| Batch / final dough / shaping | 600 g batch, ≈40 sticks, 25 °C. Sheet and strips 1 cm, pull to 25–30 cm | P supports pulling by the ends and gives much longer dimensions. G and M support cut-and-stretch with size adapted to the tray. No match for the app’s yield, exact dimensions or final dough temperature. |
| Proof / bake | `prefFinal` and `outHours` 1 h. Static 200 °C for 15–18 min, 16 min default, bake until dry and crisp | P and M support proof after stretching. M gives 30 min after shaping, G 90–100 min before cutting. P’s bake range includes 200 °C, and M uses 200 °C static for 20 min. G gives ≈15 min at 220 °C. P and M both support drying the sticks through. |

**Verdict.** **Change** to *Grissini stirati*, and label 25–30 cm and ≈40 per batch as app sizing. **OK** for the stretching method, 55% hydration as a value corroborated by a mill range, and 200 °C as a valid setpoint. **Not enough authoritative sources** for exact salt, oil, the one-hour final proof or 15–18 min at 200 °C.

## 5. Panini morbidi al latte

**Origin and reference.** Italian bakery milk rolls. Fulvio Marino’s butter-enriched tray rolls are a reference for the app’s milk-roll identity. Marco De Grada’s independent catering formula is useful for technique and temperature, with a commercial premix and smaller pieces.

- **M — Fulvio Marino, *Panini al latte in teglia*.** 500 g flour, 350 g milk, 50 g butter, 20 g sugar, 10 g salt and 8 g fresh yeast. Bulk 50 min. Divide into 12, shape smooth balls, space slightly apart in a buttered dish, proof until doubled, brush with milk and bake at 240 °C for 12–14 min. The demonstration recap gives about 45 min for the shaped proof. [RaiPlay](https://www.raiplay.it/video/2024/09/Panini-al-latte-in-teglia---e-sempre-mezzogiorno-24092024-b36450e1-97d0-48d8-94a1-1dcb089e38d9.html), [demonstration recap](https://www.ricetteintv.com/e-sempre-mezzogiorno-panini-al-latte-in-teglia-di-fulvio-marino/)
- **D — Marco De Grada, IRCA, *Panini al latte soffici*.** 5 kg W 240 flour plus 5 kg premix, 5–5.25 kg milk, 400 g sunflower oil, 300 g yeast. Final dough 26–27 °C, rest 5 min at 22–24 °C, divide into 25–30 g pieces, make balls or short rolls on parchment and proof 60–70 min at 28–30 °C and 75–80% RH. Egg wash for gloss, initial steam, about 6 min at 240–250 °C static or 220–230 °C fan. [IRCA technical recipe](https://www.ircagroup.com/it/ricette/panini-al-latte-soffici)

| Check | La Madia | Source comparison |
|---|---|---|
| Water / milk / butter / sugar / salt / oil / yeast | 58% / 30% / 8% / 5% / 1.8% / 0% / — | M 0% added water / 70% / 10% / 4% / 2% / 0% / 1.6% fresh yeast. D also uses milk as its only added liquid, with 50–52.5% milk, 4% oil and 3% yeast relative to flour **plus premix**. |
| Piece weight / flour / final dough | 80 g × 8 / W 260–320 / 26 °C | M ≈78 g raw per roll by division, 12 rolls. D uses 25–30 g, W 240 for the plain flour component, and 26–27 °C final dough. |
| Proof / shape | `prefFinal` 1.5 h, `outHours` 2 h, taut balls spaced on parchment | M gives 50 min bulk and ≈45 min shaped or until doubled. D gives 5 min rest and a 60–70 min shaped proof under controlled conditions. Both support smooth round shaping, and D supports parchment. |
| Bake / finish | Milk or egg wash, static 190–200 °C for 12–15 min, 14 min default. Golden tops, pale sides, cool under cloth | M supports milk wash and the duration at 240 °C. D supports egg wash and an overlapping static setpoint of 240 °C for much smaller pieces, with steam and shorter baking. The pale sides and cloth cooling remain unverified. |

**Verdict.** **Change** the separate water dose from 58% to **0%** for the milk-roll preset. Both professional formulas use milk as the only added liquid. To follow Marino’s complete butter formula, use **70% milk, 10% butter, 4% sugar, 2% salt and 1.6% fresh yeast**, with his proof and **240 °C for 12–14 min**. Those exact formula percentages come from one source. The independent recipe corroborates the static setpoint and several techniques. The app’s 80 g default is close to Marino’s calculated piece weight.

## 6. Focaccia classica

**Origin and reference.** Generic Italian tray focaccia with dimples and brine. The professional references cover a direct dough and a refrigerated soft dough.

- **G — Grandi Molini Italiani, *Focaccia – direct method*.** 10 kg flour, 7 L water, 200 g salt, 700 g oil, 400 g yeast, 100 g malt. Final dough 25–26 °C. Rest 20–30 min, portion 1.3 kg per 40 × 60 cm tray, round loosely, rest 10 min and spread. Brush with 50 g water, 50 g oil and 2–3 g salt, dimple, proof 80–90 min, bake 25–30 min at a moderate temperature. [Mill technical recipe](https://www.grandimolini.it/en/focaccia-direct-method/)
- **P — Petra, *Focaccia soffice con Petra 3 e Petra 0415*.** 1,000 g flour, 650 g water, 20 g salt, 50 g oil, 5 g fresh yeast. Brine 100 g water, 100 g oil, 10 g salt. Final dough 24–25 °C, bulk rest 30 min, refrigerate 24 h, portion 350–400 g, round lightly, rest 30 min at 24–25 °C, spread, proof to doubling and bake at 250–260 °C. [Petra technical sheet](https://www.farinapetra.it/0PDF/Ricette2/Focaccia%20Soffice%20Petra%209.pdf#page=1)
- **S — Molino Spadoni, *Focaccia ad alta idratazione*.** For a 25 × 38 cm tray, 600 g flour, 310 g water, 200 g milk, 10 g oil, 15 g salt and 3 g dried yeast. Three folds on an oiled bench 15 min apart, round and place in an oiled bowl, bulk 90 min, refrigerate overnight, then 90 min out of the fridge and another 90 min in the oiled tray. Dimple, add brine of 50 g water, 30 g oil and 3 g salt, bake static at 250 °C for 15–20 min to amber. [Mill recipe](https://www.molinospadoni.it/ricette/focaccia-ad-alta-idratazione/)

| Check | La Madia | Source comparison |
|---|---|---|
| Water / oil / salt / yeast | 70% / 5% / 2.2% / — | G 70% / 7% / 2% / 4%. P 65% / 5% / 2% / 0.5% fresh. S 51.7% water plus 33.3% milk / 1.67% / 2.5% / 0.5% dried. |
| Tray loading / dough temperature | 800 g, 0.55/0.65/0.80 g/cm² assuming tray coefficients are mass per area, 24 °C | G ≈0.54 g/cm² and 25–26 °C. S ≈1.20 g/cm² by ingredient mass. P 350–400 g with unspecified tray area and 24–25 °C final dough. |
| Folds / shape / cold / proof | Three bowl folds every 15 min. Taut oiled ball for fridge. Oiled tray, wait 15 min if it shrinks. 1 h acclimation, `outHours` 3 h, `prefFinal` 1.5–2 h | S matches fold count and interval on the bench, with 90 min acclimation and 90 min in the tray. G and P use loose rounding, with 10 and 30 min before spreading respectively. G proofs 80–90 min after brine and dimpling. P proofs to doubling. |
| Brine / bake | Equal water and oil plus a pinch of salt, dimples immediately before baking. Static 230–240 °C on lower rack for 18–22 min, 20 min default | G and P independently give equal water and oil. G adds brine before the final proof, S after proof. Their salt doses differ. S supports 20 min and amber colour at 250 °C. G gives 25–30 min at moderate heat, P 250–260 °C without minutes. The exact rack position and crisp, fried-bottom cue remain unverified. |

**Verdict.** **Change** salt **2.2% → 2.0%** on the agreement between G and P. **OK** for oiling the tray, dimpling and equal-weight water/oil brine as a documented option. The single-source matches for 70% water, 5% oil and three folds 15 min apart come from three different formulas. **Not enough authoritative sources** for their combination, the exact room-temperature schedule or the app’s complete bake schedule.

## 7. Crackers

**Origin and reference.** Generic Italian bakery crackers. Flora De Iacob’s Petra formula is the reference for this wheat-germ, honey and sesame variant. Piergiorgio Giorilli is an independent authority for yeast-raised crackers.

- **P — Flora De Iacob, Molino Petra, *Crackers al germe di grano – Lab.*.** 500 g Petra 3, 25 g Brick 25, 270 ml water, 10 g brewer’s yeast **or** 120 g starter, 40 g toasted sesame, 30 g honey, 90 g EVOO and 10 g salt. Brine 50 ml water, 50 g EVOO and 5 g salt, plus 50 g Brick 25 for dusting. Bulk to doubling, roll to about 4 mm, lay on parchment, dock with a roller, cut squares, brush with the blended brine, dust with wheat germ, proof 30 min and bake at 200–210 °C until golden. [Petra recipe](https://ricette.farinaearte.it/ricette/crackers-al-germe-di-grano-lab), [Petra author index](https://ricette.farinaearte.it/ricette?page=6)
- **G — Piergiorgio Giorilli, *I Crackers*.** 1,000 g flour W 220–230, 500 g water, 100 g EVOO, 40 g yeast, 20 g salt, 5 g malt, optional sesame variant at 100 g/kg flour. Portion 600–650 g and rest covered about 20 min. Roll to 2 mm, place on oiled 40 × 60 cm trays, dock, brush with oil and salt, cut squares. Proof at 27 °C or for 60 min at ambient temperature. Bake at 200–210 °C without steam. [Italian Gourmet](https://www.italiangourmet.it/ricette/i-crackers/)

| Check | La Madia | Source comparison |
|---|---|---|
| Water / oil / salt / honey / sesame / leaven | 51% / 17% / 1.9% / 6% / 8% / — | P on 525 g flour plus germ gives 51.43% / 17.14% / 1.90% / 5.71% / 7.62% / 1.90% brewer’s yeast or 22.86% starter by listed weight. G gives 50% / 10% / 2% / 0% honey plus 0.5% malt / 10% sesame in that variant / 4% yeast. |
| Brine | 4.6% water / 4.6% oil / 0.5% salt | P gives 50/50/5 g, or 9.52/9.52/0.95% of flour plus germ. On **raw dough weight** it is 5.13/5.13/0.51% with brewer’s yeast or 4.61/4.61/0.46% with starter. G gives oil and salt without quantities. |
| Batch / dough temperature / folds | 500 g / 25 °C / zero folds | P publishes a batch formula. G portions 600–650 g and gives 27 °C for the proof chamber. Both proceed without a fold schedule. |
| Shape / proof | Roll ≈4 mm on parchment, dock, cut squares, brush, text says ≈30 min, `prefFinal` and `outHours` 1 h | Both roll, dock, cut squares and brush. P uses parchment and 4 mm, with bulk to doubling and 30 min after brushing. G uses oiled trays and 2 mm, with 20 min relaxation and 60 min ambient final proof. P also specifies wheat-germ dusting after brushing. |
| Bake / finish | Static 200–210 °C, check after 12 min, 14 min default, cool on rack | Both independently give 200–210 °C. G specifies no steam. P gives golden colour as the endpoint. Neither gives minutes for the 4 mm version or specifies rack cooling. |

**Verdict.** **OK** for 200–210 °C, docking, cutting squares and brushing. **Change** the Petra-style final proof from **60 to 30 min** to match the instruction and the cited formula. That exact duration and the 4 mm thickness each have one authoritative source. Restore the wheat-germ dusting if presenting Petra’s full method. Check the `brine` denominator before changing its percentages. The current entries closely reproduce Petra’s **starter-version raw-dough basis**. Treat 12 and 14 min as unverified for that thickness.

## Replacement `sources` entries

Each array is the paste-ready `sources` value for its recipe. The `panepala` entry is explicitly labelled as a comparison.

```json
{
  "pane": [
    {"title":"Davide Longoni, Pane in pentola — 500 g di farina, 400 g d’acqua, 26 °C a fine impasto, cottura in ghisa a 250 °C","url":"https://www.cucchiaio.it/idee-in-cucina/pane-in-pentola-di-davide-longoni/","short":"Davide Longoni"},
    {"title":"Fulvio Marino, Pane facile in pentola — 580 g di farina, 375 g d’acqua, 20 min a 250 °C e 25 min a 220 °C","url":"https://www.raiplay.it/video/2026/11/La-ricetta-del-Pane-facile-in-pentola-di-Fulvio-Marino---e-sempre-mezzogiorno-17112026-42e59e64-74c0-4c01-ae09-bd40a4b59acb.html","short":"Fulvio Marino · Rai"},
    {"title":"Petra Il Laboratorio, Pane a lievito madre Petra Evolutiva — 750 g d’acqua e 20 g di sale per kg di farina, 12 h in frigo","url":"https://www.farinapetra.it/0PDF/BoxPane.pdf#page=1","short":"Petra Il Laboratorio"}
  ],
  "panepala": [
    {"title":"Metodo di Gabriele Bonci, pane casereccio — confronto per il filone, 24 h in frigo e 30 min di cottura su refrattaria se disponibile","url":"https://www.dissapore.com/cucina/panepizza-la-ricetta-del-pane-come-insegna-bonci-vantaggi-e-svantaggi/","short":"Gabriele Bonci · confronto"}
  ],
  "ciabatta": [
    {"title":"Comune di Adria, delibera n. 208 del 29 settembre 2009 — nascita della ciabatta adriese il 21 settembre 1982","url":"https://www.accademiadelpane.it/news-eventi.asp","short":"Comune di Adria"},
    {"title":"Il Pane di Arnaldo, Ciabatta Polesana — chiusura dell’impasto dopo 24 h, poi circa 4 h prima e 4 h dopo la formatura","url":"https://www.studiogem.it/pane_di_arnaldo/la-ciabatta-polesana.html","short":"Il Pane di Arnaldo"},
    {"title":"Ezio Marinato, ciabatta delle origini — biga al 50% d’idratazione, senza olio né farina di rinfresco","url":"https://www.italiangourmet.it/la-ciabatta-spopola-in-francia-il-dilemma-con-o-senza-olio/","short":"Ezio Marinato · origini"},
    {"title":"Ezio Marinato, Ciabatte di grano duro — sale 2%, pezzi da 350 g, 60 min di appretto, vapore a 240 °C","url":"https://www.italiaatavola.net/ricette/ciabatte-di-grano-duro-di-ezio-marinato/68139/","short":"Ezio Marinato · ricetta"},
    {"title":"Fulvio Marino, Ciabatta con biga — 18 h a 18 °C, pezzi da circa 300 g, 35–40 min di appretto, 250 °C per 20 min","url":"https://www.dolcesalato.com/ricette/ciabatta-con-biga-fulvio-marino/","short":"Fulvio Marino"}
  ],
  "grissini": [
    {"title":"Regione Piemonte, Grissino stirato PAT — stiratura manuale, riposo dopo la formatura e cottura a 200–250 °C","url":"https://www.piemonteagri.it/qualita/it/prodotti/paste-e-dolci/306-grissino-stirato","short":"Regione Piemonte · PAT"},
    {"title":"Luca Scarcella, grissini del Forno dell’Angolo — acqua 55%, olio 10%, sale 1,8%, refrattaria a 210–220 °C","url":"https://www.calendariodelciboitaliano.it/2017/04/22/intervista-luca-scarcella/","short":"Luca Scarcella"},
    {"title":"Molino Pagani, Grissini stirati all’olio E.V.O. — acqua 50–60%, olio 5–7,5%, 220 °C per circa 15 min","url":"https://www.molinopagani.it/wp-content/uploads/2025/02/RICETTE-LIBRO-low.pdf#page=25","short":"Molino Pagani"},
    {"title":"Fulvio Marino, Grissini torinesi di monococco — 30 min dopo la stiratura, 200 °C statico per 20 min","url":"https://www.ricetteintv.com/e-sempre-mezzogiorno-grissini-torinesi-di-fulvio-marino/","short":"Fulvio Marino"}
  ],
  "panini": [
    {"title":"Fulvio Marino, Panini al latte in teglia — latte 70%, burro 10%, zucchero 4%, 240 °C per 12–14 min","url":"https://www.raiplay.it/video/2024/09/Panini-al-latte-in-teglia---e-sempre-mezzogiorno-24092024-b36450e1-97d0-48d8-94a1-1dcb089e38d9.html","short":"Fulvio Marino · Rai"},
    {"title":"Marco De Grada, Panini al latte soffici IRCA — 26–27 °C a fine impasto, pezzi da 25–30 g, 240–250 °C statico","url":"https://www.ircagroup.com/it/ricette/panini-al-latte-soffici","short":"Marco De Grada · IRCA"}
  ],
  "focaccia": [
    {"title":"Grandi Molini Italiani, Focaccia a metodo diretto — acqua 70%, sale 2%, 1,3 kg per teglia 40 × 60 cm","url":"https://www.grandimolini.it/en/focaccia-direct-method/","short":"Grandi Molini Italiani"},
    {"title":"Petra, Focaccia soffice — acqua 65%, olio 5%, sale 2%, impasto a 24–25 °C e 24 h in frigo","url":"https://www.farinapetra.it/0PDF/Ricette2/Focaccia%20Soffice%20Petra%209.pdf#page=1","short":"Petra"},
    {"title":"Molino Spadoni, Focaccia ad alta idratazione — tre pieghe ogni 15 min, riposo notturno, 250 °C per 15–20 min","url":"https://www.molinospadoni.it/ricette/focaccia-ad-alta-idratazione/","short":"Molino Spadoni"}
  ],
  "crackers": [
    {"title":"Flora De Iacob, Molino Petra, Crackers al germe di grano — 500 g di farina e 25 g di germe, 270 ml d’acqua, sfoglia 4 mm, appretto 30 min, 200–210 °C","url":"https://ricette.farinaearte.it/ricette/crackers-al-germe-di-grano-lab","short":"Flora De Iacob · Petra"},
    {"title":"Piergiorgio Giorilli, I Crackers — acqua 50%, olio 10%, sale 2%, sfoglia 2 mm, 200–210 °C senza vapore","url":"https://www.italiangourmet.it/ricette/i-crackers/","short":"Piergiorgio Giorilli"}
  ]
}
```