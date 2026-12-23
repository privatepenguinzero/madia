# La Madia flour, fermentation, and hydration rules

La Madia can automatically calculate mixing-water temperature and apply a documented adjustment when the flour, dough style, and process match the source. When the user supplies only W, the evidence supports suggesting candidate flours and flagging a mismatch. A universal hours limit or hydration cap would give conflicting answers for flours with the same declared W.

I reviewed `rules_current.js`. No files were edited. The tables below distinguish published figures from proposed app behavior. Hydration is expressed as water weight divided by flour weight. Quoted labels and phrases are in Italian.

## 1. Flour strength versus fermentation and maturation time

Molino Cosma publishes both “Temp. amb. 20°” and “Temp. refrig. 4°” for individual flours. Its Stella Rossa and Stella Blu both declare W 300–320 and 13% protein, yet have different time windows at **both** temperatures. This is the strongest direct evidence against a universal `maxHoursForW`. [Molino Cosma PrimaStella pizza range](https://farineprimastella.com/categorie-primastella/farine-per-pizza/)

| Product or process | Published W | Ambient recommendation | Refrigerated recommendation |
|---|---:|---|---|
| Garofalo W 170, type 00 | 170 nominal | “fino a 8 ore a temperatura ambiente” | —. [Garofalo W 170](https://www.pasta-garofalo.com/it/prodotto/farina-w-170/) |
| Petra 5046 Allegra, type 0 | 180–220 | Up to 6 h at 20 °C | Up to 12 h at 4 °C. [Molino Quaglia Petra 5046](https://www.farinapetra.it/pg23/?bn=farinapetra&codice=10555&ct=card&dfbg=catalogopetra&mt=no&nmm=1&nosh=1&permalink=petra-5046&urlplk=farine-pizzeria) |
| Cosma Stella Tricolore | 200–220 | 4–8 h at 20 °C | 12–18 h at 4 °C. [Molino Cosma](https://farineprimastella.com/categorie-primastella/farine-per-pizza/) |
| Garofalo W 260, type 00 | 260 nominal | — | “fino a 24 ore, in frigorifero.” Fridge temperature unspecified. [Garofalo W 260](https://www.pasta-garofalo.com/it/prodotto/farina-w-260/) |
| AVPN direct Neapolitan pizza | 250–280 / 290–310 | 8 h / 24 h, both at 23 °C, with different yeast doses | —. [AVPN 2022 disciplinare, p. 7](https://www.pizzanapoletana.org/public/pdf/Disciplinare_AVPN_2022.pdf#page=7) |
| Cosma Stella Rossa / Stella Blu | Both 300–320 | 8–12 h / 12–14 h at 20 °C | 18–24 h / 24–36 h at 4 °C. [Molino Cosma](https://farineprimastella.com/categorie-primastella/farine-per-pizza/) |
| Petra 5072, type 0 with wheat germ | 320–340 | Up to 16 h at 20 °C | Mill says “fino a oltre 48 ore” at 4 °C. The upper endpoint is unspecified. [Molino Quaglia Petra 5072](https://www.farinapetra.it/pg23/?bn=farinapetra&codice=10555&ct=card&dfbg=catalogopetra&mt=no&nmm=1&nosh=1&permalink=petra-5072&urlplk=farine-pizzeria) |
| Garofalo W 350, type 00 | 350 nominal | — | “fino a 48 ore” in the fridge. Temperature unspecified. [Garofalo W 350](https://www.farine-garofalo.com/w350.php) |
| Cosma Stella Corallo / Stella Azzurra | 380–400 / 400–420 | 14–16 h / 16–18 h at 20 °C | 24–48 h / 36–72 h at 4 °C. [Molino Cosma](https://farineprimastella.com/categorie-primastella/farine-per-pizza/) |

Molino Grassi’s “lievitazione/rising” series gives W 220 → 4–6 h, W 270 → 8–10 h, W 290 → 12–14 h, W 350 → 16–18 h, and W 380 → 18–24 h. The catalogue panels give no temperature. This independently supports the short schedule around W 220 and the 8–10 h schedule around W 270. At W 400, Spadoni’s XLL catalogue describes suitability for pizza rises beyond 72 h and gives no temperature alongside that claim. Those figures support keeping each mill’s conditions attached to its numbers. [Molino Grassi catalogue, pp. 13–14](https://www.molinograssi.it/pdf/catalogo_2023.pdf#page=13), [Molino Spadoni professional catalogue, p. 2](https://www.laformaggeriadm.com/wp-content/uploads/2024/09/LIsitinoSpadoni2024.pdf#page=2)

| Input available | Proposed rule |
|---|---|
| Named flour and documented schedule at the requested temperature | Look up `flourId`, `method`, `temperatureC`, and `hoursRange`. Preserve whether the mill gives a range, an upper recommendation, or an open endpoint. |
| Generic W and a specified style | Return matching source rows as flour suggestions. For AVPN direct pizza at 23 °C, use its 8 h and 24 h reference plans under their respective conditions. |
| Mixed warm and cold stages | Store each stage’s duration and temperature. Match a documented staged recipe where available. |
| W only, or an unmatched schedule | Return an advisory compatibility result with unknown maximum hours. |

**Current rules.** Keep the general progression toward stronger flour for longer schedules, and keep the 6 h and 8–12 h bands as discovery aids. Replace `suggestedW(totalH, fridge)` for automatic decisions. Its 12 h refrigerated band of W 260–300 excludes documented Petra W 180–220 and Cosma W 200–220 options. Replace `maxHoursForW` with the product/process lookup. Its 12 h result for W 260 misses Garofalo’s 24 h refrigerated recommendation, while its 72 h result for W 380 exceeds Stella Corallo’s 48 h refrigerated recommendation.

## 2. W, protein, P/L, and water absorption

Farinograph absorption is a laboratory measurement. A mill’s recipe hydration is a process recommendation. Petra 3 gives both a practical recommendation of “idratazioni medie (55-75%)” and a separate baking-liquid absorption figure up to 85%. Petra also leaves W and P/L unspecified for that flour because its high fibre content limits the usefulness of the alveograph result. [Molino Quaglia Petra 3 technical card](https://www.farinapetra.it/pg23/?bn=farinapetra&codice=10555&ct=card&dfbg=catalogopetra&mt=no&nmm=1&nosh=1&permalink=petra-3&urlplk=farine-pizzeria)

| Flour | Published laboratory or mill value | Practical hydration evidence |
|---|---|---|
| **00** | AVPN W 250–310, P/L 0.50–0.70, protein 11–13.5%, absorption 55–62%. Grassi Pizza e Focaccia W 290 ± 30, P/L 0.50 ± 0.10, farinograph absorption 56.0 minimum. | AVPN’s 1 L water and 1.6–1.8 kg flour imply **55.6–62.5%** recipe hydration. [AVPN, pp. 5–7](https://www.pizzanapoletana.org/public/pdf/Disciplinare_AVPN_2022.pdf#page=5), [Molino Grassi technical sheet](https://www.molinograssi.it/wp-content/uploads/2022/07/0531-0631_farina_pizza_focaccia-2.pdf#page=1) |
| **0** | AVPN W 250–320, P/L 0.55–0.70, absorption 55–62%. At the same W 300–320 and 13% protein, Cosma lists 55–65% water absorption for Stella Rossa and 60–70% for Stella Blu. | Petra Allegra W 180–220 recommends 55–60% in use and lists baking-liquid absorption up to 65%. Marino gives 60–65% as a bread starting range. [AVPN](https://www.pizzanapoletana.org/public/pdf/Disciplinare_AVPN_2022.pdf#page=6), [Molino Cosma](https://farineprimastella.com/categorie-primastella/farine-per-pizza/), [Petra Allegra](https://www.farinapetra.it/pg23/?bn=farinapetra&codice=10555&ct=card&dfbg=catalogopetra&mt=no&nmm=1&nosh=1&permalink=petra-5046&urlplk=farine-pizzeria), [Mulino Marino technical FAQ](https://mulinomarino.it/pages/f-a-q) |
| **1** | Petra 3 declares baking-liquid absorption up to 85%. | Petra 3 recommends 55–75%. Marino’s stone-ground type 1 bread starts at 65–70%. [Petra 3](https://www.farinapetra.it/pg23/?bn=farinapetra&codice=10555&ct=card&dfbg=catalogopetra&mt=no&nmm=1&nosh=1&permalink=petra-3&urlplk=farine-pizzeria), [Mulino Marino](https://mulinomarino.it/pages/f-a-q) |
| **2** | Molino Maioli declares W 300 minimum, P/L 0.60 ± 0.20, and ICC 115 absorption 59% minimum. | Marino’s type 2 *buratto* bread starts at 70–75%. [Molino Maioli technical sheet](https://www.molinomaioli.it/wp-content/uploads/2025/04/Tipo2.pdf#page=1), [Mulino Marino](https://mulinomarino.it/pages/f-a-q) |
| **Integrale** | Grassi organic whole wheat declares W 240 ± 20 and farinograph absorption 54.0 minimum. Its fine whole wheat declares 55.0 minimum. | Marino’s whole-wheat bread starts at 75–80%. [Grassi organic whole wheat](https://www.molinograssi.it/en/wp-content/uploads/sites/3/2022/08/0053_FARINA_INTEGRALE_BIO-4.pdf#page=1), [Grassi fine whole wheat](https://www.molinograssi.it/en/wp-content/uploads/sites/3/2022/07/0061_FARINA_INTEGRALE_FINE-3.pdf#page=1), [Mulino Marino](https://mulinomarino.it/pages/f-a-q) |
| **Semola rimacinata** | Grassi’s bread semola declares farinograph absorption 59.0 minimum, W 200 minimum, P/L 1.7 minimum, and stability 4.0 min minimum. | Marino’s semola bread starts at 65–70%. [Molino Grassi semola sheet](https://www.molinograssi.it/wp-content/uploads/2022/07/0511-0611_SEMOLA_RIMACINATA-3.pdf#page=1), [Mulino Marino](https://mulinomarino.it/pages/f-a-q) |

In a Campus Bio-Medico/CREA study, the type 00 sample measured **53.70% farinograph absorption at W 227**, while the whole-grain sample measured **63.90% at W 164**. The study also found that bran can compete with gluten for water. That supports using flour type and protein as context, and tracking P/L for extensibility, without turning any of those inputs into a fixed water allowance. [Iacovino et al., *Food Hydrocolloids*, Table 1](https://www.iris.unicampus.it/retrieve/95ee1409-4ddd-4f82-8b07-cf54cd6f7424/63-iacovino%2CFoodHydro2024.pdf#page=1)

| Evidence available | Proposed rule |
|---|---|
| Practical hydration range for the flour and style | Use it to validate the recipe target and suggest an initial hydration or a staged water addition. |
| Farinograph figure only | Display the value, method, and whether it is a minimum or a typical figure. Leave the recipe cap unknown. |
| Flour type only | Offer a style-specific starting range where sourced, such as Marino’s bread ranges. Leave the cap unknown. |
| W, protein, or P/L only | Use them for flour selection and handling advice. Leave the water target tied to the recipe. |

**Current rules.** Replace `maxHydrationForW`’s 62/66/70/75/80% caps, `hydCap`’s +4/+8 percentage-point offsets, and `absorption()`’s manufactured 10-point range. At nominal W 310, the app gives both Cosma flours the same 75% cap, while the mill publishes different water ranges. Keep `flourFit`’s comparison with recipe hydration when a matching practical range exists.

## 3. What to change when the available flour is weaker or stronger

| Situation | Evidence and proposed adjustment |
|---|---|
| Weaker flour and a dough prone to spreading | Start with less water or hold some back. FIRAB explicitly advises “ridurre, ad esempio, la quantità di acqua utilizzata” for the heterogeneous wheat populations it studied. For difficult semi-wholemeal bread, Marino advises “un 5% di acqua in meno,” then 20–30 min of rest and reassessment. For a recipe with 700 g water per kg flour, a **5% reduction in water** is 35 g, giving 66.5% initial hydration. This interprets Marino’s wording as a share of the water, not five hydration points. Bonci’s pan pizza offers a separate staged-mixing example, starting at **65%** and reserving **100 mL/kg flour** for a **75%** target. [FIRAB technical sheet](https://www.firab.it/wp-content/uploads/2025/04/FIRAB-scheda-tecnica-trasformazione_panel.pdf#page=2), [Mulino Marino](https://mulinomarino.it/pages/f-a-q), [Quelli di Bonci disciplinare, p. 14](https://www.quellidibonci.com/wp-content/uploads/2025/10/disciplinare-qdb.pdf#page=14) |
| Weaker flour and a schedule beyond its documented window | Offer a shorter compatible schedule, a documented cooler process, or a stronger flour or blend. EBIPAL’s bakers’ training manual advises a lower proofing-cabinet temperature for weak flours. Spadoni describes its W **320–360** Manitoba Bio as suitable for reinforcing weak flours. Neither source supplies a universal temperature drop or blend dose. [EBIPAL bakers’ training manual, p. 16](https://www.ebipal.it/portals/0/documenti/formazione/opuscoli/panificazione.pdf#page=16), [Molino Spadoni professional catalogue](https://www.laformaggeriadm.com/wp-content/uploads/2024/09/LIsitinoSpadoni2024.pdf) |
| Weaker flour and mixing or folds | Giorilli says the mixing time of weak flour is shorter than that of strong flour. Marino suggests folds in place of prolonged kneading for the semi-wholemeal case. Use these as handling cues and retain the recipe’s fold count unless a matching process specifies another. [Giorilli’s technical lesson](https://www.dolcesalato.com/2013/05/31/giorilli-ci-spiega-la-tecnica-dellautolisi/), [Mulino Marino](https://mulinomarino.it/pages/f-a-q) |
| Stronger flour and a dough that is too tight | Consider more water when the product and style support it, a longer documented maturation schedule if time is flexible, or short autolysis when the dough is excessively tenacious. Giorilli’s ANTIM lesson gives **25–30 min** autolysis for rigid, high-P/L flour. [Chef Academy flour-strength lesson](https://online.chefacademy.it/indice-w-forza-della-farina/), [Giorilli at ANTIM, p. 3](https://www.antim.it/wp-content/uploads/2015/11/Molini_03_07.pdf#page=3) |
| Salt or yeast adjustment | Keep the recipe salt dose for a W-only substitution. Giorilli describes a strengthening effect around **2% salt** in bread, with excessive salt making dough rigid. Adjust yeast when switching to a matched time/temperature process, such as the AVPN plans in §5. No source establishes a fixed salt or yeast correction per change in W. [Giorilli’s technical lesson](https://www.dolcesalato.com/2013/05/31/giorilli-ci-spiega-la-tecnica-dellautolisi/), [AVPN](https://www.pizzanapoletana.org/public/pdf/Disciplinare_AVPN_2022.pdf#page=7) |

**Current rules.** Keep the concept of checking both style fit and hydration fit. Change the response to a mismatch from an inferred cap or maximum time to a documented compatible plan, a staged-water suggestion, or a blend estimate. The supplied excerpt defines no salt, yeast, or fold correction to preserve.

## 4. Blending two flours

Chef Academy explicitly teaches “la regola della miscelazione lineare.” Its example is 70% W 310 plus 30% W 200, giving estimated W **277**, close to the target of 280. Caputo describes its W **360–380** Manitoba as “ideale per pasticceria e da taglio,” and Spadoni also endorses reinforcement. Those mill sources support blending as a technique. I found no opened Caputo or Petra technical document establishing the accuracy of the weighted mean. The Campus Bio-Medico/CREA paper also shows that bran enrichment changes multiple rheological properties, which limits using a simple W estimate to characterize such blends. [Chef Academy](https://online.chefacademy.it/indice-w-forza-della-farina/), [Mulino Caputo Manitoba](https://www.mulinocaputo.it/prodotti/manitoba/), [Molino Spadoni professional catalogue](https://www.laformaggeriadm.com/wp-content/uploads/2024/09/LIsitinoSpadoni2024.pdf), [Iacovino et al.](https://www.iris.unicampus.it/retrieve/95ee1409-4ddd-4f82-8b07-cf54cd6f7424/63-iacovino%2CFoodHydro2024.pdf#page=1)

| Input | Proposed rule |
|---|---|
| Two comparable white soft-wheat flours with declared W | Estimate `Wblend = (1 - shareB) * WA + shareB * WB`. Solve `shareB = (targetW - WA) / (WB - WA)` for distinct W values and a target within their span. |
| Declared W ranges | If nominal values are unavailable, use range midpoints to propose a ratio. Apply the same weighting to both lower endpoints and both upper endpoints to display a nominal estimate range. |
| Rounded ratio | Recalculate the estimated W after rounding. At 70% W 310 and 30% W 200, display approximately W 277. |
| Semola, bran-heavy flour, other cereals, or missing W | Use a tested blend or a measured datasheet value for automatic decisions. Keep blend hydration and P/L separate. |

**Current rules.** Keep `blendFor`’s linear calculation as an estimate. Its **10–90%** bounds and **5-point** increments are UI choices. Handle 0% and 100% as single-flour selections, and use the rounded result as the displayed estimate.

## 5. Temperature, yeast dose, and mixing-water temperature

Le 5 Stagioni describes yeast activity as “molto ridotta” at **2–4 °C** and rising steeply between **20 and 30 °C**. The Cosma product pairs in §1 give different warm/cold time relationships, even at the same W. Caputo’s FAQ gives a distinct staged example of **48 h in the fridge plus 24 h at about 22 °C**, with no flour W or fridge setpoint attached. The sources support stage-specific schedules. I found no validated universal per-degree factor or 4 °C-to-room-temperature conversion. [Le 5 Stagioni technical lesson](https://pizzastories.le5stagioni.com/it/tecnica/il-controllo-delle-temperature-in-un-impasto/), [Molino Cosma](https://farineprimastella.com/categorie-primastella/farine-per-pizza/), [Mulino Caputo FAQ](https://www.mulinocaputo.it/faq-domande-frequenti/)

| Process | Published yeast and time anchors |
|---|---|
| AVPN direct Neapolitan pizza, **23 °C**, per **1 L water** | **8 h:** 1.5 g fresh yeast, 50 g salt, W 250–280. **24 h:** 0.3 g fresh yeast, 50–55 g salt, W 290–310. Across the specified 1.6–1.8 kg flour range, these are about **0.83–0.94** and **0.17–0.19 g fresh yeast/kg flour**. The protocol also gives a **1:3** dry-to-fresh yeast ratio. [AVPN, p. 7](https://www.pizzanapoletana.org/public/pdf/Disciplinare_AVPN_2022.pdf#page=7) |
| Mulino Marino bread, per **1 kg flour** | **2–3 h:** 20–25 g fresh yeast. **4–6 h:** 7–10 g. **8–12 h:** 3–5 g. **18–24 h refrigerated:** 1–2 g. Exact temperatures are unspecified. Marino advises “D’estate riduci, d’inverno aumenta o allunga i tempi.” [Mulino Marino](https://mulinomarino.it/pages/f-a-q) |
| Giorilli poolish at **20–22 °C**, fresh yeast as % of **poolish flour** | **1–2 h:** 2.5–3%. **4–5 h:** 1.5%. **7–8 h:** 0.5%. **10–12 h:** 0.2%. **15–18 h:** 0.1%. This table applies to the preferment. [Giorilli, *La mia pizza*, book text]((book: Piergiorgio Giorilli, La mia pizza)) |

For the **dough temperature at the end of mixing**, Le 5 Stagioni gives **22–26 °C** for pizza. The Zanichelli vocational text gives **23–25 °C** for the dough it describes. Giorilli specifies **23–24 °C** for stiff dough, **25–26 °C** for soft dough, and **27–28 °C** for very soft dough. AVPN’s **23 °C** above is its fermentation temperature. [Le 5 Stagioni](https://pizzastories.le5stagioni.com/it/tecnica/il-controllo-delle-temperature-in-un-impasto/), [Zanichelli vocational text, p. 7](https://online.scuola.zanichelli.it/enogastronomiacucina/wp-content/uploads/Aspetti%2520tecnologici%2520di%2520panetteria%2520e%2520pasticceria.pdf#page=7), [Giorilli, *La mia pizza*]((book: Piergiorgio Giorilli, La mia pizza))

| Situation | Proposed rule |
|---|---|
| Recipe gives a final dough target and measured flour and room temperatures | Calculate `base = 3 * targetDoughC - mixerFactor`, then `waterC = base - roomC - flourC`. Le 5 Stagioni and Giorilli give direct-mixing starting factors of **3** for fork, **6** for twin-arm, and **9** for spiral mixers. Verify the dough temperature after mixing and calibrate for that machine and method. Giorilli’s example is `3 × 25 − 28 − 27 − 9 = 11 °C`. [Le 5 Stagioni](https://pizzastories.le5stagioni.com/it/tecnica/il-controllo-delle-temperature-in-un-impasto/), [Giorilli, *La mia pizza*]((book: Piergiorgio Giorilli, La mia pizza)) |
| Hot or cold kitchen | Calculate colder or warmer mixing water to hit the recipe target. For proofing, select a documented schedule at the measured temperature or offer the qualitative adjustment from the matched source. In Marino’s bread guidance that means lowering the yeast dose in summer, and increasing it or allowing more time in winter. |
| Temperature or yeast basis missing | Keep the yeast amount as a recipe reference and flag uncertain timing. Store `yeastType`, `doseBasis`, and each stage’s temperature and duration. |

**Current rules.** Replace the fridge boolean with stage temperatures and durations. Add the empirical water-temperature calculation independently of fermentation scheduling. The supplied excerpt has no existing water-temperature formula or yeast model.

## 6. Autolysis by flour strength and behavior

Giorilli gives a broad technical rest of “da 20 minuti a 24 ore.” His protocol for rests beyond **5–6 h** calls for some of the recipe salt, **45–50%** water in the autolytic mix, and **18–20 °C**. His ANTIM lesson gives the more actionable **25–30 min** for rigid, high-P/L flour. Simona Lauri gives **10–20 min** for wholemeal and reports **15–20 min cold** for a specific tenacious durum wheat with **P/L > 2.0**. Marino independently gives **20–30 min** for difficult semi-wholemeal bread. These recommendations depend on tenacity, bran, and process as well as strength. [Giorilli’s autolysis lesson](https://www.dolcesalato.com/2013/05/31/giorilli-ci-spiega-la-tecnica-dellautolisi/), [ANTIM technical day, p. 3](https://www.antim.it/wp-content/uploads/2015/11/Molini_03_07.pdf#page=3), [Simona Lauri’s professional Q&A](https://www.slauri.it/sos-online?b_start:int=600), [Mulino Marino](https://mulinomarino.it/pages/f-a-q)

| Condition | Proposed rule |
|---|---|
| Weak or unknown flour, with W as the only signal | Leave autolysis optional. Use a short rest when the flour or dough matches a documented case. |
| Semi-wholemeal bread that needs gentler handling | Offer Marino’s **20–30 min** rest. For wholemeal matching Lauri’s guidance, offer **10–20 min**. |
| Strong or medium flour that is demonstrably tenacious | Offer Giorilli’s **25–30 min**. Use P/L and dough handling as the trigger. |
| Tenacious durum comparable to Lauri’s example | Offer **15–20 min cold** as a process-specific option. |
| Extended autolysis | Use the recipe’s documented time, temperature, water, and salt. Strength alone supplies no duration. |

**Current rules.** Add this as a method option. Keep autolysis minutes separate from the yeast fermentation clock, and deduct the water used for autolysis from the recipe’s total water.