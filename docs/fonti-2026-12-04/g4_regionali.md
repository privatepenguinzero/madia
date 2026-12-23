# La Madia regional recipe audit

**The clearest corrections are to Altamura’s fermentation schedule and DOP wording, the oil in the Barese reference dough, Recco’s official bake time, and the distinction between added water and wine in taralli.** Several other defaults are plausible home adaptations with only one exact match, or with conflicting local references.

Percentages below are relative to flour weight. Where a source gives oil by volume, I retain its units. A reproduction of a specification, a report of the same lesson, or an overlapping permitted range does not independently confirm an exact default. I audited the JSON as supplied, so the meaning of engine fields such as `split` and `hyd` is unverified where the file does not establish it. No files were edited.

## 1. Pane di Altamura

**Origin and reference.** Altamura and the designated Alta Murgia area, Puglia. The Consorzio’s DOP specification governs the formula, process and finished loaf. Regulation 1291/2003 corroborates the protected identity, flour, sourdough and product characteristics. Slow Food documents the broader Alta Murgia bread tradition. Agraria is a reproduction and Great Italian Food Trade is secondary commentary. [Consorzio, *Disciplinare di produzione*](https://www.panealtamuradop.it/wp-content/uploads/2020/09/disciplinare.pdf) · [EU registration](https://eur-lex.europa.eu/legal-content/IT/ALL/?uri=CELEX%3A32003R1291) · [Slow Food, *Pane tradizionale dell’Alta Murgia*](https://www.fondazioneslowfood.com/it/presidi-slow-food/pane-tradizionale-dellalta-murgia/)

| Item | La Madia | Verified reference |
|---|---|---|
| Flour, water, salt, fat, leaven | 100% durum semola, 60% water, 2% salt, 0% oil, madre only, recalculated | Per 100 kg remilled semola, about 60 L water at **18 °C**, 2 kg sea salt and 20 kg madre refreshed **at least three times**. At least 80% of the durum comes from the four listed local cultivars. No added fat in the formula. Count starter flour and water consistently when translating the specification to engine percentages. |
| Mixing, temperature, size | `tDough` 25 °C, 1,000 g raw piece | 20 min with a diving-arm mixer. **18 °C is water temperature**. Minimum **500 g is finished loaf weight**. No exact 25 °C or 1,000 g default. |
| Fermentation and shaping | `outHours` 2 h, `prefFinal` 1½–2 h, no folds. Text gives cotton cloth, two hand shapes, 30 min then ≥15 min and inversion. | **≥90 min bulk under cotton**, then hand weigh and shape, **30 min**, hand reshape, **≥15 min**. Then invert and apply light pressure to one side as it goes into the oven. The specification prescribes two shaping operations and gives no separate fold or cold-retard stage. |
| Bake and crust | 60 min, 45 min preheat. Official sequence in text plus home stone and 210–220 °C finish. | **250 °C, 15 min mouth open + 45 min closed**, then **≥5 min open before unloading** to release steam. Crust **≥3 mm**. The stepped home bake and preheat have no matching source here. |

**Verdict.** OK on the base formula. For the DOP reference, fix madre at 20% on the specification’s basis and show the three timed stages explicitly. Use “Altamura-style” for the home adaptation. The DOP depends on the designated production area and method as well as the semola. The detailed schedule has one governing source.

```json
[
  {"title":"Consorzio Pane di Altamura DOP — disciplinare: acqua circa 60% a 18 °C, sale 2%, madre 20%, riposi ≥90/30/≥15 min, forno 250 °C","url":"https://www.panealtamuradop.it/wp-content/uploads/2020/09/disciplinare.pdf","short":"Disciplinare DOP"},
  {"title":"Commissione europea — Pane di Altamura DOP, Reg. 1291/2003: semola locale delle quattro varietà ≥80%, lievito madre e crosta ≥3 mm","url":"https://eur-lex.europa.eu/legal-content/IT/ALL/?uri=CELEX%3A32003R1291","short":"Registro DOP UE"}
]
```

## 2. Focaccia genovese

**Origin and reference.** Genoa, Liguria. Genoese master baker Ezio Rocchi is the best match for the app’s technique. His SIGEP lesson and Molino Grassi materials are two accounts from the same baker. Regione Liguria publishes an independent formula. Confcommercio’s existing citation supports the transfer of the collective mark. Tesauro’s existing Dissapore formula uses a distinct refrigerated method and draws on Rocchi and Giorilli. [Rocchi, *Focaccia genovese, la ricetta perfetta*](https://www.scattidigusto.it/2017/01/24/focaccia-genovese-ricetta-perfetta) · [Rocchi, Molino Grassi technical recipes](https://www.molinograssi.it/recipe-author/ezio-rocchi/) · [Regione Liguria, *Focaccia genovese*](https://lamialiguria.it/2023/06/focaccia-genovese/) · [Tesauro, Dissapore](https://www.dissapore.com/ricette/focaccia-genovese-la-ricetta-perfetta/) · [Confcommercio, collective mark](https://www.ascom.ge.it/wp/2025/11/27/il-marchio-focaccia-genovese-passa-alla-camera-di-commercio-sabato-alla-borsa-la-consegna-ufficiale-tra-degustazioni-cultura-e-tradizione/)

| Item | La Madia | Verified references |
|---|---|---|
| Dough formula | Water 55%, oil 5%, salt 2.5%, diastatic malt 0.5%, dough 24 °C | Liguria per 1 kg flour gives **550 g water, 50 g EVOO, 20 g salt, 20 g malt extract, 35 g yeast**, and **22 °C dough**. Tesauro gives **550 g water, 60 g optional oil, 25 g salt, 5 g diastatic powder or 20 g syrup, 15 g fresh yeast**. Rocchi gives **1–5% olive oil**, preferring 1%. |
| Pan load and brine | 550 g, 0.40/0.45/0.50 g/cm². Water/oil/salt 15/7/1% | Rocchi **1,000 g per 40×60 cm** ≈ **0.417 g/cm²**. SIGEP gives **50 g salt/L water**, **180 g salted water + 50–60 g oil** per pan. Grassi gives the same concentration, with **170 g salted water and 40–50 g oil** in the mix and **170–180 g** applied per pan. Tesauro gives **225/150/18 g** water/oil/salt per 1 kg flour. App brine is about **67 g salt/kg water**. |
| Shaping and proof | Cold round preshape, 1 h to first stretch to 70%, 30–40 min to finish, dimple and brine 1 h before bake. `outHours` 3 h, `prefFinal` 1½–2½ h | Rocchi’s direct Grassi method folds into a rectangle, rests **30–40 min**, stretches to **70%**, waits **30–40 min**, stretches to the edges, waits **1 h**, dusts with flour, dimples with the three middle fingers and adds brine, then waits **60 min**. SIGEP gives **15 min** bulk, **40–50 min** as pieces, **90 min** after stretching and **50 min** after dimpling. Tesauro uses **24 h at ~6 °C**, a rolling pin, **60 min at 28–30 °C** before dimpling, **90–150 min** after. |
| Bake and finish | Static 230–240 °C, 14–16 min, 40 min preheat, rack switch, ≤2 cm, post-bake oil and rack | Rocchi **230–240 °C/15 min** at SIGEP, **230 °C/16–17 min** at Grassi. Tesauro **240 °C static/14–15 min**. Liguria **220 °C/18–20 min**. Rocchi supports a little EVOO after baking. The exact height ceiling, shelf switch and preheat lack agreement. |

**Verdict.** Keep 55% hydration and the current bake range for this version. Set Rocchi-style brine to **50 g salt/L water** and restore the **roughly 1 h wait after the full stretch** before dimpling. About **0.42 g/cm²** is the direct conversion of his pan loading. The 2.5% dough salt and 0.5% diastatic malt have one exact formula here. The app’s cold method and round preshape need their own attribution.

```json
[
  {"title":"Ezio Rocchi, SIGEP — focaccia genovese: 1 kg per 40×60 cm, 50 g di sale/L d’acqua, 230–240 °C per 15 min","url":"https://www.scattidigusto.it/2017/01/24/focaccia-genovese-ricetta-perfetta","short":"Ezio Rocchi"},
  {"title":"Ezio Rocchi, Molino Grassi — metodo diretto: stesura al 70%, riposo 30–40 min, 60 min dopo la salamoia","url":"https://www.molinograssi.it/recipe-author/ezio-rocchi/","short":"Molino Grassi"},
  {"title":"Regione Liguria — focaccia genovese: acqua 55%, olio 5%, sale 2%, impasto 22 °C, 220 °C per 18–20 min","url":"https://lamialiguria.it/2023/06/focaccia-genovese/","short":"Regione Liguria"}
]
```

## 3. Focaccia barese

**Origin and reference.** Bari, Puglia. The regional PAT project at Università di Bari publishes the recipe of **Giovanni Di Serio**, baker and president of the local consortium. Bari baker **Gabriella Falco** supplies an independent practice account, alongside Di Serio and gastronomer **Sandro Romano**. Romano’s Sky interview independently documents the method where his own observations are identified. Trezzi’s named recipe is an Italian home adaptation. Il Fatto Alimentare is a labelling Q&A. [Di Serio, PAT Puglia](https://www.patpuglia.it/it/17/La_tradizionale_ricetta_dell%E2%80%99unica_ed_inimitabile_focaccia_barese/46) · [Falco, Di Serio and Romano, Barinedita](https://www.barinedita.it/storie-e-interviste/n5230-niente-pelati-poca-patata-e-solo-olio-extravergine--come-si-prepara-una-vera-focaccia-barese) · [Romano, Sky TG24](https://tg24.sky.it/ricette/focaccia-barese-ricetta) · [Trezzi, Dissapore](https://www.dissapore.com/ricette/ricetta-focaccia-barese-metodo/)

| Item | La Madia | Verified references |
|---|---|---|
| Dough | Water 80%, semola 50%, potato 25%, salt 2.3%, oil 0% | Di Serio uses **300 g type 0 + 200 g semola, 300–350 g added water, 100 g potato, 10 g salt, 50 ml EVOO, 200 g madre**. On the flour listed before starter that is **40% semola, 60–70% water, 20% potato, 2% salt, 40% madre**. Falco describes **85% hydration** without a denominator or weighed formula and adds EVOO in the dough. Trezzi’s adaptation is **65% water, 50% semola, 15% potato, 2.5% salt, 0% dough oil, 1.5% fresh yeast**, plus malt. |
| Size and topping | 450 g raw, round iron 32 cm at 0.55 g/cm², ~200 g tomatoes per pan | Di Serio specifies **~400 g raw**, **32 cm**, **400 g tomatoes** for two focacce. Falco’s account describes **~500 g focaccia**, **30–32 cm** and **1–1.5 cm** tall. It gives no raw scaling weight. Both support an oiled round pan, tomatoes crushed by hand, Bari olives, oregano and EVOO. |
| Mix, proof and stretch | 24 °C, no folds, cold closed pieces, `outHours` 3 h, final 1½–3 h as an unstretched piece in the pan | Di Serio mixes **5 + 15 min**, proofs oiled pieces **8–12 h** on an oiled tray before transfer, then flips and finger-stretches in the pan. Falco proofs **12–13 h** before placing in the pan. Di Serio, Falco and Romano support baking after dressing in this method. The app’s cold schedule and final dough temperature lack local confirmation. |
| Bake | 250 °C static, ~20 min, 45 min preheat, low then high | Di Serio **270 °C ideal or 250 °C home**, **20–25 min**, **≥40 min** preheat if using a stone on the low shelf. Falco **250 °C/~20 min**. The shelf change is unverified. |

**Verdict.** Change the **0% dough-oil premise** for the Di Serio/Falco version. Di Serio’s exact dose is **50 ml per 500 g flour**, with one source for that quantity. **250 °C and about 20 min**, an oiled round pan and dressing immediately before baking are supported. For a fully attributed preset, use Di Serio’s complete formula and proof schedule together. The local references do not establish a single exact hydration, dough-oil percentage, potato dose or raw pan load.

```json
[
  {"title":"Giovanni Di Serio, Consorzio Focaccia Barese, su PAT Puglia — 300 g farina 0, 200 g semola, 100 g patate, 50 ml EVOO, teglia 32 cm","url":"https://www.patpuglia.it/it/17/La_tradizionale_ricetta_dell%E2%80%99unica_ed_inimitabile_focaccia_barese/46","short":"PAT Puglia · Di Serio"},
  {"title":"Gabriella Falco, Giovanni Di Serio e Sandro Romano — focaccia barese: olio nell’impasto, pomodorini schiacciati, 250 °C per circa 20 min","url":"https://www.barinedita.it/storie-e-interviste/n5230-niente-pelati-poca-patata-e-solo-olio-extravergine--come-si-prepara-una-vera-focaccia-barese","short":"Panificatori di Bari"}
]
```

## 4. Focaccia di Voltri

**Origin and reference.** Voltri, western Genoa, Liguria. **Panificio Priano** and **Ente Parco del Beigua** establish the local maize-flour technique. The Ligurian technical book by **Ilaria Fioravanti and Valentina Venuti** supplies an attributed tray version, reproduced by Camilla Assandri. **Fulvio Marino’s Rai** version supplies the 200 g home method, as an Italian adaptation from outside Liguria. The original Priano URL was available in search results but direct opens failed. [Priano, *La focaccia di Voltri*](https://www.priano.info/focaccia/) (seen only in search snippet) · [Parco del Beigua, local food guide](https://www.parks.it/parco.beigua/PDF/beigua.libretto.pdf#page=31) · [Sagep, *Lievitati di Liguria*](https://www.sagep.it/prodotto/lievitati-di-liguria-2/) · [Attributed book recipe](https://www.mtchallenge.it/2019/06/18/focacce-ditalia/) · [Marino, RaiPlay](https://www.raiplay.it/video/2022/10/Focaccia-di-Voltri---e-sempre-mezzogiorno---21102022-7c55012c-4408-435f-b63b-61e6a8bf7493.html) · [Existing Marino transcription](https://www.ricetteintv.com/e-sempre-mezzogiorno-focaccia-di-voltri-di-fulvio-marino/)

| Item | La Madia | Verified references |
|---|---|---|
| Dough formula | Water 78%, oil 3%, salt 1.8%, malt 0.5%, W 280–320, dough 24 °C | Priano lists type 00, water, salt, olive oil and brewer’s yeast. Book makes biga with **200 g flour + 90 g water + 2 g yeast**, then uses **200 g of it** with **400 g flour, 380 g water, 5 g yeast, 5 g malt, 40 g EVOO, 10 g salt**. That is approximately **82% water, 7.45% oil, 1.86% salt, 0.93% malt** at **W 290–300**. Rai totals **850 g flour, 650 ml water, 7 g yeast, 4 g malt, 12 g salt**, or about **76.5%, 0.82%, 0.47%, 1.41%** respectively for water, yeast, malt and salt, with no measured dough oil. |
| Fold, size and proof | One fold after 15 min, 200 g logs, 2–3 h final, `outHours` 3 h, optional biga | Book biga **12–14 h at 18–20 °C**. Fold at **15 min**, divide and fold the pieces **15 min later**, rest **30 min** and proof in stages **30 + 60 + 60 min** in two 20×30 cm trays. Rai biga **16 h at 18 °C**, bulk **40 min**, **200 g logs** for **2 h**. Existing transcription says **18 h** biga and **2–3 h** as logs. Neither establishes 24 °C final dough temperature. |
| Shape and bake | Oil and maize flour, ~5 mm, dimples, direct stone/hot tray, 250 °C/15–20 min, low then high, finish with oil | Priano confirms direct hearth with maize flour. Parco del Beigua documents proof on fine maize flour. The book uses a maize-dusted **tray**, dimples, **230 °C/~15 min**, then oil. Rai states **230 °C/20 min**. The existing transcription gives **5 mm**, oil then maize, hot stone/tray and **250 °C/20 min**, half low and half high. |

**Verdict.** Keep the local identity cues of maize flour and direct hearth. If attributing a preset to Marino, use the primary Rai figures **16 h at 18 °C, 40 min bulk, 200 g/2 h, 230 °C/20 min**. The current preset combines numbers from distinct methods and lacks two local authorities for the complete formula, the single fold, or the exact bake.

```json
[
  {"title":"Ente Parco del Beigua — focaccia di Voltri, lievitazione sui piani cosparsi di farina di mais Fioretto","url":"https://www.parks.it/parco.beigua/PDF/beigua.libretto.pdf#page=31","short":"Parco del Beigua"},
  {"title":"Ilaria Fioravanti e Valentina Venuti, Lievitati di Liguria — Voltri: farina W 290–300, biga 12–14 ore, 230 °C per 15 min","url":"https://www.mtchallenge.it/2019/06/18/focacce-ditalia/","short":"Lievitati di Liguria"},
  {"title":"Fulvio Marino, Rai — variante di Voltri: biga 16 ore a 18 °C, filoncini 200 g per 2 ore, 230 °C per 20 min","url":"https://www.raiplay.it/video/2022/10/Focaccia-di-Voltri---e-sempre-mezzogiorno---21102022-7c55012c-4408-435f-b63b-61e6a8bf7493.html","short":"Fulvio Marino · Rai"}
]
```

## 5. Focaccia di Recco col formaggio

**Origin and reference.** Recco, Avegno, Sori and Camogli, Liguria. Use the **2024 consolidated IGP specification**. **Giambattista Squarzati’s consortium recipe**, historic Recco focacceria **Manuelina**, and Recco’s **La Baracchetta di Biagio** supply local working formulas. The older PDF is superseded. The generic Fine Dining Lovers and Cucchiaio citations can be dropped. [2024 IGP specification, Camera di Commercio di Genova](https://www.ge.camcom.gov.it/it/promuovi/prodotti-tipici/prodotti-dop-e-igp/disciplinare_focaccia_di_recco_settembre_2024.pdf#page=4) · [Squarzati, consortium recipe](https://www.mangiareinliguria.it/ricette-tipiche-liguri/focacce-torte-salate/focaccia-di-recco-col-formaggio) · [Manuelina, *Focaccia col formaggio*](https://www.manuelinafocacceria.it/wp-content/uploads/Ricetta.pdf) · [La Baracchetta di Biagio, Gambero Rosso](https://www.gamberorosso.it/rubriche/storie/storia-ricetta-focaccia-recco/)

| Item | La Madia | Verified references |
|---|---|---|
| Dough | Water 50%, EVOO 10%, salt 2%, W 300–340, no yeast, mix 8–10 min, dough 24 °C | IGP soft wheat **W >300 and P/L ≥0.50**, or Manitoba. No yeast in its ingredient list and no ingredient ratios, mix time or final dough temperature. Manuelina **400 g flour/200 g water/80 g dough oil**, plus oil for finishing. Baracchetta **1 kg flour/4–5 dl water/1 dl oil**. Squarzati **500 g flour/50 g oil**, water and salt unquantified. **50% water** is Manuelina’s value and the upper end of Baracchetta’s range. |
| Pan, filling, split | 32 cm, 240 g dough, 120% cheese, `split` 0.5, text calls for a larger base | IGP round diameter **≥25 cm**, finished edge **<1 cm**. Squarzati **1 kg crescenza/500 g flour** in a **60 cm** pan. Manuelina **800 g/400 g** in a pan **>50 cm**. Both **200% cheese** on flour. Baracchetta **1 kg/1 kg**, or **100%**, and uses slightly over half the dough for the base. No fixed 240 g load in these sources. |
| Rest and shaping | 45 min rest, 1 h scheduling fields, no folds, two sheets, walnut-sized cheese, ~1 cm vents | IGP **≥30 min covered at room temperature**, then stretch first sheet **<1 mm** by rotating over hands, add walnut-sized cheese, stretch the top even thinner, seal, trim and pinch steam vents. Squarzati **60 min**, **~1 cm** vents. Manuelina **60 + 5 min** with a brief rework. Baracchetta **≥60 min at 18–20 °C** and **~1 cm** vents. These are rests for unleavened dough. |
| Bake | Official 270–320 °C “a few minutes”; home ≥250 °C/8–10 min, default 9 min | IGP pan method **270–320 °C/4–8 min**, stronger bottom heat, EVOO and optional salt. Squarzati **270–320 °C/~7–4 min**; Baracchetta **270–320 °C/5–7 min**; Manuelina **300 °C/6 min**. The IGP separately allows a lower temperature for its direct-hearth method on a maize-dusted peel. |

**Verdict.** State **4–8 min** for the official pan bake and retain 8–10 min only as a labelled home adaptation without exact support here. Add the flour threshold and P/L criterion to the IGP instructions. The two local formulas at **200% cheese** support a consortium-style filling preset. The current **120%** is unconfirmed as an exact local default.

```json
[
  {"title":"MASAF e Camera di Commercio di Genova — Recco IGP 2024: W >300 e P/L ≥0,50 o Manitoba, riposo ≥30 min, 270–320 °C per 4–8 min","url":"https://www.ge.camcom.gov.it/it/promuovi/prodotti-tipici/prodotti-dop-e-igp/disciplinare_focaccia_di_recco_settembre_2024.pdf#page=4","short":"Disciplinare IGP 2024"},
  {"title":"Giambattista Squarzati, Consorzio — 500 g farina, 50 g olio, 1 kg crescenza per 60 cm, riposo 60 min","url":"https://www.mangiareinliguria.it/ricette-tipiche-liguri/focacce-torte-salate/focaccia-di-recco-col-formaggio","short":"Consorzio di Recco"},
  {"title":"Manuelina, Recco — 400 g farina, 200 g acqua, 800 g crescenza, 300 °C per 6 min","url":"https://www.manuelinafocacceria.it/wp-content/uploads/Ricetta.pdf","short":"Manuelina"}
]
```

## 6. Piadina romagnola

**Origin and reference.** Romagna. The **2022 consolidated IGP specification** governs the thicker type. **Casa Artusi and the Mariette**, Forlimpopoli, provide a local hand-made reference. The cited 2020 text was a proposed amendment. Sky’s regional-attributed recipe has **2 mm** discs and belongs in the thin-style comparison. The Scatti and Dissapore citations are editorial recipes. The cited Gambero Rosso article relays the Mariette tradition and does not provide a second independent Mariette formula. [MASAF, consolidated IGP specification](https://www.gazzettaufficiale.it/eli/gu/2022/12/15/292/sg/pdf#page=13) · [EU amendment approval](https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=CELEX%3A32022R2264) · [Casa Artusi, *Piadina Romagnola fatta a mano*](https://www.techne.org/downloads/files/RICETTA_PIADINA%20ROMAGNOLA.pdf#page=2) · [Mariette demonstration, La Cucina Italiana](https://www.lacucinaitaliana.it/storie/luoghi/la-vera-piadina-e-solo-romagnola/)

| Item | La Madia | Verified references |
|---|---|---|
| Water, fat, salt, leavener | 44% water, 18% lard or olive oil, 2% salt, no yeast, optional 2 g bicarbonate/500 g | IGP water as needed, **≤250 g fat**, **≤25 g salt**, **≤20 g permitted optional raising agents** per 1 kg flour. Casa Artusi gives **500 g type 1, 80 g lard, 10 g salt, water as needed, ~3 g bicarbonate or 10 g baking powder**. The app’s exact 44%, 18% and bicarbonate dose remain unconfirmed for this style. |
| Mixing, rest and rolling | 180 g, 24 °C, 10 min mix, 30 min rest, 1 h scheduling, covered balls, 20–25 cm × 4–6 mm | IGP allows portioning to size and rolling pin or mechanical sheeting. Thick type **15–25 cm × 4–8 mm**. The app’s dimensions fit. No specified weight, final dough temperature, mixing time or resting schedule. |
| Cooking | Medium heat, 10 min preheat, ≤2 min per side/4 total, turn at spots, serve hot | IGP plate **150–300 °C, ≤4 min total**, both sides. The Mariette demonstration supports hot-plate cooking, multiple turns and serving hot. The IGP gives a total duration and leaves the time per side open. |

**Verdict.** OK for the IGP dimensions, ingredient limits and 4 min ceiling. **16% lard** is the exact Casa Artusi handout value if a named local preset is wanted. There is insufficient evidence to call 18%, the weight or the schedule authoritative. Label the timing for this unleavened dough as rest.

```json
[
  {"title":"MASAF — Piadina Romagnola IGP, disciplinare 2022: 15–25 cm, 4–8 mm, piastra 150–300 °C, massimo 4 min","url":"https://www.gazzettaufficiale.it/eli/gu/2022/12/15/292/sg/pdf#page=13","short":"Disciplinare IGP 2022"},
  {"title":"Casa Artusi — piadina fatta a mano: 500 g farina tipo 1, 80 g strutto, 10 g sale, circa 3 g bicarbonato facoltativo","url":"https://www.techne.org/downloads/files/RICETTA_PIADINA%20ROMAGNOLA.pdf#page=2","short":"Casa Artusi"}
]
```

## 7. Piadina romagnola alla riminese

**Origin and reference.** Rimini and the Romagna coast. The same **2022 IGP specification** defines the thin style. **Romagna Tourism** supplies a regional coast-style formula. **Rimini.com** documents a local formula with a lower lard dose. Sky’s recipe expressly attributes its version to Regione Emilia-Romagna and gives thin dimensions. The thick-style Casa Artusi and editorial citations cannot corroborate the thin preset’s exact weights. [MASAF, consolidated IGP specification](https://www.gazzettaufficiale.it/eli/gu/2022/12/15/292/sg/pdf#page=13) · [Romagna Tourism, *Le ricette romagnole*](https://romagnatourism.it/ricette-romagnole) · [Rimini.com, *La ricetta riminese*](https://www.rimini.com/news/piadina-la-ricetta-riminese-le-varianti-e-le-farciture-) · [Regional-attributed recipe, Sky TG24](https://tg24.sky.it/lifestyle/ricette/ricetta-piadina-romagnola-fatta-casa)

| Item | La Madia | Verified references |
|---|---|---|
| Dough | 44% water, 18% lard or EVOO, 2% salt, optional bicarbonate 0.4% | Romagna Tourism **500 g flour/60 g lard or 60 ml EVOO/~250 ml water/10 g salt/pinch bicarbonate**. Rimini.com **500 g flour/50 g lard** or **1 tbsp EVOO**, water as needed, pinch each of salt and bicarbonate. Sky **500 g flour/220 g water/80 g lard/10 g salt/10 g instant baking powder**. **2% salt** appears in both weighed regional recipes. The IGP leaves water open and permits up to **25% fat, 2.5% salt and 2% specified optional raising agents**. |
| Weight, rest and roll | 150 g, 24 °C, 10 min mix, 30 min rest, 1 h scheduling, covered balls, 25–30 cm and ≤3 mm | IGP **23–30 cm and ≤3 mm**. Romagna Tourism rests **30 min covered before division**, six balls, **~30 cm × 2–3 mm**. Sky rests **40 min**, reworks, divides into **~130 g**, rests **15 min** covered, rolls to **2 mm**. No fixed 150 g, mixing time or final dough temperature in these references. |
| Cooking and bubbles | Medium heat, 10 min preheat, ≤2 min/side, 4 total; large bubbles in description | IGP **150–300 °C and ≤4 min total**. Romagna Tourism very hot plate, **1–2 min/side**, prick bubbles if needed. Sky **2 min plus 30 sec** at moderate heat. Both support turning and serving warm. Large bubbles are a possible result. |

**Verdict.** OK on dimensions, 2% salt and maximum cook time. The regional recipes support a lower-lard preset, with **10–12%** across the two coast-specific accounts and **16%** in the Sky version. The exact 18% lard or oil and 150 g default lack authoritative agreement. Keep **44% water** only as the Sky version’s measured hydration or as an app default.

```json
[
  {"title":"MASAF — Piadina Romagnola IGP alla riminese: 23–30 cm, spessore fino a 3 mm, piastra 150–300 °C, massimo 4 min","url":"https://www.gazzettaufficiale.it/eli/gu/2022/12/15/292/sg/pdf#page=13","short":"Disciplinare IGP 2022"},
  {"title":"Romagna Tourism — piadina della costa: 500 g farina, 60 g strutto, circa 250 ml acqua, 10 g sale, 2–3 mm","url":"https://romagnatourism.it/ricette-romagnole","short":"Romagna Tourism"},
  {"title":"Regione Emilia-Romagna, ricetta riportata da Sky TG24 — 500 g farina, 220 g acqua, 80 g strutto, dischi da 2 mm","url":"https://tg24.sky.it/lifestyle/ricette/ricetta-piadina-romagnola-fatta-casa","short":"Ricetta regionale"}
]
```

## 8. Taralli pugliesi

**Origin and reference.** Puglia. The region-wide **Taralli PAT** establishes the wine-and-EVOO ring and boil-before-bake process. The separate **Scaldatelli PAT** supplies a quantified comparison. Bari’s cooks’ association and Puglian baker **Marco Lattanzi** provide independent recipes. The original UniBa handle did not open. A separate verified UniBa paper gives a pilot-plant formula with **sunflower oil**, without the app’s boil step. Agricola Piano and Visit Italy do not qualify as primary evidence here. [PAT Taralli](https://www.patpuglia.it/it/12/Taralli/8_251_M) · [PAT Scaldatelli](https://www.patpuglia.it/it/12/Scaldatelli/1_244_N) · [Associazione Cuochi Baresi, *Taralli pugliesi*](https://www.assocuochibaresi.it/content_/ricette_zoom.asp?id_ricetta=51&lan=) · [Lattanzi, La Cucina Italiana](https://www.lacucinaitaliana.it/storie/piatti-tipici/taralli-puglia-ricetta/) · [UniBa pilot-plant paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC13400329/)

| Item | La Madia | Verified references |
|---|---|---|
| Liquid, fat, salt and flavour | `hyd` 26.4%, wine 30%, oil 18%, salt 2%, optional fennel 2%, no yeast, optional added water ≤30 ml/500 g | Lattanzi per **1 kg semola** gives **350 g wine, 350 g EVOO, 20 g salt, 25 g fennel**, with no added water or yeast. Cuochi Baresi per **1 kg flour** gives **250 g wine and 250 g EVOO**, seasoning by spoon/pinch. Scaldatelli **1 kg flour, 200 g EVOO, 20 g salt, one glass wine, one spoon fennel**, plus warm water as needed. The 2% salt agrees in Lattanzi and Scaldatelli. |
| Mix, rest and shape | W 160–200, 24 °C, 10 min mix, rest 30 min, 14 g, ropes 12–15 cm × ~1 cm | Cuochi Baresi **30 min covered**, **~10 cm** ropes, finger-thick, ends pressed together. Scaldatelli **15 min**, **10–15 cm**, little-finger thick. Lattanzi **5–10 min**, **~5 mm** diameter. The UniBa pilot uses **~10 g**, **~12 cm**, **15 min** rest. W, dough temperature and 14 g lack independent support. |
| Boil and dry | 8–10 per batch, unsalted boil 30–60 sec until floating, 240 min nominal drying, text 2–6 h by season | PAT and both local recipe references support lifting when they float and drying before baking. Scaldatelli **4–10 h**; Lattanzi **2–3 h or overnight**; Cuochi Baresi gives no drying duration. The batch size, salinity and second count are unconfirmed. |
| Bake and storage | 190 °C static/180 °C fan, 25–30 min, optional 200 °C finish and 10 min door ajar, 20–25 days shelf life | Scaldatelli **180–200 °C/20–30 min**. Lattanzi **200 °C/20–40 min**. Cuochi Baresi **170 °C/20–30 min**. UniBa pilot **200 °C fan/20 min**. No corroboration for the stepped finish, open-door hold, storage duration or exact 20 min preheat. |

**Verdict.** Keep **2% salt**, rings and boil-to-float. Verify what `hyd` does before shipping this formula. If `26.4` is an estimate of water already present in the wine, the app should count it once. If it is **additional water**, it conflicts with the recipe copy and with the two directly quantified taralli formulas. Use the dry-to-touch cue and identify any timed range with the method it comes from. There is insufficient evidence for the current exact wine and EVOO percentages.

```json
[
  {"title":"Regione Puglia e Università di Bari — Taralli PAT: farina, EVOO, vino bianco, anelli non lievitati, bollitura prima del forno","url":"https://www.patpuglia.it/it/12/Taralli/8_251_M","short":"PAT Taralli"},
  {"title":"Regione Puglia e Università di Bari — Scaldatelli PAT: EVOO 20%, sale 2%, asciugatura 4–10 ore, 180–200 °C per 20–30 min","url":"https://www.patpuglia.it/it/12/Scaldatelli/1_244_N","short":"PAT Scaldatelli"},
  {"title":"Marco Lattanzi, Panificio Il Toscano — taralli di semola: vino 35%, EVOO 35%, sale 2%, forno 200 °C per 20–40 min","url":"https://www.lacucinaitaliana.it/storie/piatti-tipici/taralli-puglia-ricetta/","short":"Marco Lattanzi"}
]
```

## 9. Friselle

**Origin and reference.** Puglia, especially Salento. The **Friselle di orzo e grano PAT** and **GAL Terra d’Arneo’s account of Panificio Sapori di Antico Forno** document the local process. The PAT gives a traditional oven schedule. The local bakery account confirms the wire cut and second bake. The AIFB’s Salento account supplies a separate barley-and-wheat home comparison. Agricola Piano is the source that matches several app defaults and falls outside the requested source standard. The GAL account replaces Wikipedia for the wire cut. [Regione Puglia and Università di Bari, PAT](https://www.patpuglia.it/it/12/Friselle_di_orzo_e_grano/6_201_C) · [GAL Terra d’Arneo, *Guida della rete*, Sapori di Antico Forno](https://www.terradarneo.it/wp-content/uploads/2015/07/guida_rete_ld.pdf#page=56) · [AIFB, *Friselle e pucce in Salento*](https://www.aifb.it/cultura-enogastronomica-italiana/piatti-tradizione-italiana/gran-tour-ditalia-la-puglia-friselle-e-pucce-in-salento/)

| Item | La Madia | Verified references |
|---|---|---|
| Dough | 100% semola, 58% water, 3% oil, 2% salt, 25 °C, claimed 62% shape limit | PAT barley and/or wheat, warm water, some salt, **madre or old dough**, with no oil in its listed dough. AIFB’s distinct barley recipe gives **250 g barley + 250 g type 0, ~350 g water, 4 g fresh yeast**, optional spoon of oil and salt by teaspoon. No qualifying exact match for the app’s percentages, temperature or 62% threshold. |
| Shape and proof | 100 g raw rings, 20–22 cm ropes, ≥3 cm hole, no folds, final 1–1½ h, `outHours` 1½ h | PAT **15 cm** cylinders twisted into spirals, **~2 h** proof, **~50 g finished** per frisella. AIFB’s home recipe proofs in bulk until doubled, forms rings, then proofs **~30 min** covered. Raw 100 g is a different measurement from finished 50 g. Exact hole size and no-fold schedule lack local support. |
| First bake and cut | 220 °C static/20–25 min, 30 min preheat; cut horizontally after 5 min by string or knife | PAT **200–250 °C**, explicitly **~2 h**, then splits diagonally. AIFB barley recipe **200 °C/20–25 min** and cuts immediately. GAL confirms splitting in half with **metal wire** between bakes. AIFB’s traditional account also supports string or wire. Exact 5 min and knife alternative lack independent confirmation. |
| Second bake and finish | 150 °C fan/35–45 min, door ajar, cut side up, store 2–3 months, rewet and dress | PAT **150 °C**, with no stated duration or fan setting. GAL confirms the second bake, soaking and tomato/oregano/oil dressing. AIFB gives **100 °C until golden** in its barley home recipe and describes a turned-off oven in its traditional account. No independent match for the fan, door, time or storage claim. |

**Verdict.** Keep the two bakes, wire or string option and soaking instructions. Present **150 °C** as the PAT’s second-bake temperature. Treat the current first bake as a home method with partial support, and drop the **62% cutoff** and exact shelf-life claim pending local evidence. Offer **madre or old dough** if presenting the PAT method. The available authoritative sources do not establish a complete, independently confirmed all-semolina schedule.

```json
[
  {"title":"Regione Puglia e Università di Bari — Friselle di orzo e grano PAT: cilindri 15 cm, lievitazione circa 2 ore, biscottatura 150 °C","url":"https://www.patpuglia.it/it/12/Friselle_di_orzo_e_grano/6_201_C","short":"PAT Friselle"},
  {"title":"GAL Terra d’Arneo e Panificio Sapori di Antico Forno — frisa salentina: taglio a metà con filo di ferro, doppia cottura e sponzatura","url":"https://www.terradarneo.it/wp-content/uploads/2015/07/guida_rete_ld.pdf#page=56","short":"Panificio del Salento"}
]
```