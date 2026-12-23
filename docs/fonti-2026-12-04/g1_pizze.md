# La Madia source audit · `g1_pizze`

The clearest corrections are the AVPN panetto range for **napoletana**, the timing of stretching for the primary **teglia** method, the flour-blend claim and oil dose for **pinsa**, and the pan diameter for **padellino**. None of the seven records has two independent sources for every setting.

Percentages below are baker’s percentages. I show the published quantities where they establish a rate and identify calculated values with `≈`. A source range can support a value falling inside it without confirming that exact value as a default. In all seven records, `pieces` is a batch-size choice. The input gives no usable definition of `split`, `yeastK`, or the endpoints of `wMin`, so I compare published yeast doses and flour-strength ranges without converting them into those fields. I found no matching prescribed preheat duration or steam step for the methods selected below.

## 1. Pizza classica · `pizza`

**Origin and reference.** Italian home-oven round pizza. Renato Bosco and Carlo Sammarco give two directly relevant domestic methods. Le 5 Stagioni supplies a technical comparison for round pizza in a hotter oven.

- **Renato Bosco** uses 450 g type 0 flour, 50 g wholemeal flour, 350 g water, 12 g salt, and 5 g fresh or 2 g dry yeast for three bases. He rests 20 minutes, gives two folds 20 minutes apart, rests 1 hour, then proofs the balls 4–6 hours at 24–26°C. After stretching, he transfers to oiled aluminium, adds tomato, rests 20 minutes, and bakes at 240°C static for 5–6 minutes, adding toppings halfway. [La ricetta della pizza tonda nel forno di casa di Renato Bosco](https://www.corriere.it/cook/ricette/ricetta-pizza-tonda-forno-casa-renato-bosco_ff51e96a-179c-11eb-a554-aa444d891737.shtml)
- **Carlo Sammarco** uses 1 kg flour, 650 ml water, 25 g salt, 0.5 g fresh yeast, and 1 tbsp EVOO, with 10–15 g sugar optional. He gives 15–18 hours total, rounds and covers the balls, opens them by hand from the centre, and bakes on a preheated stone at the domestic oven’s maximum, around 250°C, for 7–8 minutes. [Come fare la pizza perfetta a casa con la ricetta di Carlo Sammarco](https://www.scattidigusto.it/ricetta-pizza-fatta-casa-carlo-sammarco)
- **Le 5 Stagioni** gives 1 kg Manitoba, 620–670 g water, 40 g salt, 40 g EVOO and 2–5 g branded yeast. It specifies 24°C at the end of mixing, a covered 30-minute bulk rest, 250 g portions, 48–96 hours at room or controlled temperature, and a 330–340°C oven with a 90/10 top-to-bottom heat setting. [Pizza tonda classica, metodo diretto](https://pizzastories.le5stagioni.com/it/ricetta/pizza-tonda-classica-metodo-diretto/)

| Check | La Madia | Source comparison |
|---|---|---|
| Water / salt / oil | 65 / 2.5 / 1.5% | Sammarco 65 / 2.5% / 1 tbsp per kg. Bosco 70 / 2.4 / 0%. Le 5 Stagioni 62–67 / 4 / 4%. |
| Yeast and sugar | `yeastK` / no sugar listed | Sammarco 0.05% fresh, optional 1–1.5% sugar. Bosco 1% fresh or 0.4% dry. Le 5 Stagioni 0.2–0.5% branded yeast. |
| Ball / dough temperature | 250 g / 24°C | Le 5 Stagioni 250 g and 24°C. Bosco’s batch gives ≈289 g per base if divided evenly. His 24–26°C is the proof environment. |
| Proof and shaping | 3 h out, 1–3 h final, closed balls, optional rolling pin | Both masters round and rest the balls. Bosco gives 4–6 h in balls and two folds in bulk. Sammarco gives 15–18 h total and hand stretching. |
| Home bake | 250–280°C, 6–8 min, 45–60 min preheat, last 1–2 min grill | Sammarco supports preheated stone at around 250°C and 7–8 min. Bosco supports static heat and a 5–6 min aluminium-tray method. The timed grill finish and steel are unverified. |
| Pro bake | 400–450°C, 90–120 s, turn halfway | Le 5 Stagioni gives 330–340°C for its formula, with no bake duration. |

**Verdict.** **OK** to keep 65% water as a sourced choice and 7 minutes for Sammarco’s stone method. **Change** the default shaping instruction to hand stretching. There is **not enough authoritative agreement** for the exact oil dose, 1–3-hour proof, or professional bake profile.

```json
[
  {"title":"Carlo Sammarco — pizza tonda in casa, 65% d’acqua, 2,5% di sale e 7–8 min su pietra","url":"https://www.scattidigusto.it/ricetta-pizza-fatta-casa-carlo-sammarco","short":"Sammarco · cottura su pietra"},
  {"title":"Renato Bosco — pizza tonda in casa, 70% d’acqua, appretto 4–6 ore e 240 °C","url":"https://www.corriere.it/cook/ricette/ricetta-pizza-tonda-forno-casa-renato-bosco_ff51e96a-179c-11eb-a554-aa444d891737.shtml","short":"Bosco · forno di casa"},
  {"title":"Le 5 Stagioni — tonda classica diretta, 62–67% d’acqua e panetti da 250 g","url":"https://pizzastories.le5stagioni.com/it/ricetta/pizza-tonda-classica-metodo-diretto/","short":"Le 5 Stagioni · tonda diretta"}
]
```

## 2. Pizza napoletana · `napoletana`

**Origin and reference.** Naples. La Madia’s `avpn` mark points to the **2024 AVPN association specification**. **EU STG** has its own binding specification for the registered name. Regulation 2022/2313 registered the name with reservation, and MASAF’s control plan identifies Regulation 97/2010 as the production specification. [EU 2022/2313](https://eur-lex.europa.eu/legal-content/IT/TXT/PDF/?from=IT&uri=CELEX%3A32022R2313#page=1), [MASAF STG control plan](https://www.masaf.gov.it/flex/cm/pages/ServeAttachment.php/L/IT/D/1%252Fd%252Fd%252FD.d738c6acc649b2b818b1/P/BLOB%3AID%3D11248/E/pdf?mode=download#page=3)

- **AVPN**, 2024, §§2.1–2.3, gives 1 L water, 1.6–1.8 kg flour, 40–60 g salt, 0.1–3 g fresh yeast, dry at one-third of fresh, or mother starter below 10%. It specifies direct dough without added fat or sugar, 200–280 g balls for 22–35 cm pizzas, variable final proof in food boxes and 12–24 hours total. Ideal controlled-cell conditions are 18–20°C and 60–70% RH. Hand *mozzatura*, fingertip opening, and rotation on the same area of the hearth precede a 60–90-second bake. The PDF gives 380–430°C hearth and about 485°C dome. AVPN’s recipe webpage has an 8–24-hour summary, so the comparison uses the dated PDF. [AVPN, Il disciplinare 2024](https://www.pizzanapoletana.org/public/pdf/Disciplinare-2024-ITA.pdf#page=6), [AVPN recipe webpage](https://www.pizzanapoletana.org/it/ricetta_pizza_napoletana)
- **European Commission, Italy’s STG specification** gives 1 L water, 1,800 g flour, 50–55 g salt and 3 g brewer’s yeast. It specifies about 25°C fermentation temperature with ±10% tolerance, 2 hours under a damp cloth, hand division at 180–250 g, and 4–6 hours in boxes. Open by hand from the centre, with a centre up to 0.4 cm ±10% and a 1–2 cm rim. The annex explicitly prints about **485°C hearth and 430°C dome**, and 60–90 seconds in a wood-fired oven. [Regulation (EU) 97/2010, annex](https://eur-lex.europa.eu/eli/reg/2010/97/oj/ita/pdf#page=4)
- **Associazione Pizzaiuoli Napoletani** lists the STG disciplinare on its 2026 competition page **(seen only in search snippet)**. This points to the STG method and supplies no independent numerical confirmation. For the home adaptation, Ciro Salvo gives 500 ml water, 700–750 g flour, 20 g salt and 6 g fresh yeast, with 250 g balls after 7–8 hours bulk and another 7–8 hours in balls. His tray bake is 250–300°C static, 5–6 minutes at the bottom plus 7–8 minutes at mid-height. [APN competition regulations](https://www.pizzaiuolinapoletani.it/regolamenti-mondiale-del-pizzaiuolo-2026/), [Ciro Salvo, La ricetta della pizza fatta in casa](https://www.cucchiaio.it/articolo/la-ricetta-della-pizza-fatta-in-casa-di-ciro-salvo/)

| Check | La Madia | Source comparison |
|---|---|---|
| Water / salt / oil | 62 / 2.8 / 0% | AVPN ≈55.6–62.5 / 2.22–3.75 / 0%, with salt and water linked by the flour dose. At 62% water, 2.8% salt is ≈45 g/L. STG ≈55.6 / 2.78–3.06 / 0%. Both specify dough without added sugar. |
| Yeast | `yeastK` | AVPN ≈0.006–0.188% fresh, depending on flour and dose. STG ≈0.167% brewer’s yeast. |
| Ball / flour / temperature | 250 g / `wMin` 260–320 / dough 23°C | 250 g fits both. STG gives flour W 220–380 and 25°C ±10% **fermentation** temperature. AVPN’s 18–20°C is a controlled-cell setting. Neither temperature defines a 23°C mixing endpoint. |
| Proof and forming | 4 h out, 2–4 h final, hand *mozzatura* and hand opening | Both support hand shaping and boxed proof. STG specifies 2 h bulk + 4–6 h in balls. AVPN gives 12–24 h total and a variable final stage. |
| Pro bake and finish | 380–430°C hearth, ≈485°C dome, 60–90 s, turn halfway, high spotted rim | Temperatures match AVPN. Both support 60–90 s and turning for even cooking. Neither fixes the turn at halfway. Both describe a raised rim of 1–2 cm and a soft pizza. AVPN describes a rim free of burns. |
| Home adaptation | 250–280°C, 4–6 min, 60 min preheat, final grill, 65% water and 1–2% oil | Salvo’s full domestic recipe gives ≈66.7–71.4% water and 12–14 min on a tray, without oil in the dough. Sammarco independently uses 65%, 1 tbsp oil/kg and 7–8 min on stone. The exact app combination remains unverified. |

**Verdict.** **OK** for 62% water under AVPN, 2.8% salt, zero dough oil, 250 g, hand shaping and 60–90 seconds. **Change** the AVPN timing copy to 12–24 hours total with a variable ball proof. If the app offers an STG version, use the STG formula, timing and wood-fired profile as a complete recipe. For a sourced home stone method, Sammarco gives 7–8 minutes and one tablespoon of oil per kg. That is one complete named source for that method.

```json
[
  {"title":"AVPN — disciplinare 2024, panetti da 200–280 g, fermentazione 12–24 ore e cottura 60–90 s","url":"https://www.pizzanapoletana.org/public/pdf/Disciplinare-2024-ITA.pdf#page=6","short":"AVPN · disciplinare 2024"},
  {"title":"Unione europea — Pizza Napoletana STG, 1,8 kg di farina per litro, panetti da 180–250 g e 60–90 s","url":"https://eur-lex.europa.eu/eli/reg/2010/97/oj/ita/pdf#page=4","short":"UE · disciplinare STG"},
  {"title":"Carlo Sammarco — adattamento domestico al 65% d’acqua, 7–8 min su pietra","url":"https://www.scattidigusto.it/ricetta-pizza-fatta-casa-carlo-sammarco","short":"Sammarco · forno di casa"}
]
```

## 3. Pizza contemporanea · `contemporanea`

**Origin and reference.** Naples and the surrounding Campanian pizza scene. The named demonstrations by Diego Vitagliano, Salvatore Lioniello and Vincenzo Capuano document several versions of the pronounced, airy rim. [ItaliaSquisita, Vincenzo Capuano e la sua pizza a canotto](https://italiasquisita.net/it/posts/vincenzo-capuano)

- **Vitagliano** uses W 270 flour, 65% hydration, 40% biga as reported, 20 hours of fermentation and an electric bake at 440°C for about 100 seconds. **Lioniello** uses W 300, 67% hydration, an indirect dough with 36 hours of fermentation, and 360°C for about 2 minutes. The article gives oven temperatures without identifying those two figures as measured hearth temperatures. [Vitagliano e Lioniello sdoganano la pizza a canotto cotta nel forno elettrico](https://www.scattidigusto.it/pizza-canotto-forno-elettrico)
- **Vincenzo Capuano** publishes a 100% biga version with 80% water, 560 ml, and 2.5% salt, 17.5 g **(seen only in search snippet)**. Sammarco’s accessible home lesson documents hand opening that pushes gas toward the rim and 7–8 minutes on a hot stone around 250°C. He uses 650 ml water and 25 g salt per kg, 1 tbsp oil, 0.5 g fresh yeast and 15–18 hours total. [Capuano, La ricetta perfetta per farla a canotto](https://www.youtube.com/watch?v=7k9--8-7eA4), [Sammarco, La ricetta perfetta della pizza fatta a casa](https://www.scattidigusto.it/ricetta-pizza-fatta-casa-carlo-sammarco)

| Check | La Madia | Source comparison |
|---|---|---|
| Water / salt / oil | 72 / 2.7 / 0% | Vitagliano 65%, Lioniello 67%, Capuano 80% and 2.5% salt. Sammarco’s home recipe gives 65%, 2.5% and 1 tbsp oil/kg, with optional 1–1.5% sugar. |
| Flour / ball / dough temperature | `wMin` 300–340 / 260 g / 24°C | Lioniello W 300 and Vitagliano W 270. The named demos do not corroborate 260 g or 24°C. |
| Yeast / folds / proof | `yeastK`, two letter folds 20 min apart, 4 h out, 1.5–3.5 h final | Sammarco gives 0.05% fresh and covered balls. The pros document indirect dough and 20 or 36 h total. The exact folds and final-proof schedule remain unverified. |
| Shaping and finish | Tight balls, push air outward, high hollow rim | Sammarco supports rounding, covering and pushing gas toward the rim. ItaliaSquisita describes Capuano’s rim as pronounced, soft and aerated. |
| Home / pro bake | Home 5–7 min and a final grill. Pro hearth 400–450°C, 90–120 s, turn | Sammarco 7–8 min on stone, with no timed grill stage. Vitagliano 440°C/100 s and Lioniello 360°C/120 s. Neither demonstration confirms a fixed hearth range or a turning schedule. |

**Verdict.** **Not enough authoritative sources** agree on 72%, the fold schedule or the app’s proof profile. **OK** for gentle hand opening and an airy rim. **Change** the claim that strong flour is required to a flour choice tied to the method. The two professional bakes support a duration around 2 minutes, with substantially different temperatures.

```json
[
  {"title":"Diego Vitagliano e Salvatore Lioniello — canotto al 65–67% d’acqua, cotture a 440 e 360 °C","url":"https://www.scattidigusto.it/pizza-canotto-forno-elettrico","short":"Vitagliano e Lioniello · forno elettrico"},
  {"title":"Carlo Sammarco — impasto domestico al 65%, stesura a mano e 7–8 min su pietra","url":"https://www.scattidigusto.it/ricetta-pizza-fatta-casa-carlo-sammarco","short":"Sammarco · stesura e forno di casa"}
]
```

## 4. Pizza in pala · `pala`

**Origin and reference.** Rome’s bakery tradition. The Associazione Pizza Romana’s pala section is the reference, with independent technical recipes from Molino Vigevano and Università della Farina for Petra.

- **Associazione Pizza Romana** specifies 80% water, 20–30 g each of salt and EVOO per kg, 1–5 g dry yeast per kg or twice that in fresh yeast, W 260–350, final dough 22–26°C, about 2–3 hours at room temperature, and an electric oven around 300–350°C. It describes hand elongation, a peel and direct refractory baking, with pala width around 20–30 cm and variable length. [Il disciplinare, Pizza in Pala](https://associazionepizzaromana.com/disciplinare/)
- **Molino Vigevano** gives 1 kg flour, 800 g water, 25 g salt, 30 g EVOO and 6 g fresh or 2 g instant yeast. Close at 23–25°C, bulk 40–60 minutes, refrigerate 24 hours, portion at 350 g, give 60 minutes at room temperature, then refrigerate for use over the next 24–48 hours. Acclimatise about 1 hour. It gives 280–300°C electric for baking or par-baking on the deck. [Pizza alla pala romana](https://molinovigevano.com/guide/pizza-alla-pala-romana/)
- **Università della Farina for Petra Molino Quaglia** totals 1,000 g flour, 800 g water, 20 g salt, 30 g oil and 5 g brewer’s yeast across the biga and final mix. Biga 16 hours at 16–18°C, final dough 26°C, bulk 30 minutes at 24°C, refrigerate 18–24 hours at 4°C, portion and proof about 3 hours at 27°C. Bake 8–10 minutes at 280°C static directly on the hearth. [Pizza alla Pala con biga](https://www.farinapetra.it/RECIPES/propost/?permalink=%2Fpizza-alla-pala-di-farine-petra-9-e-petra-brick-3220-con-biga-di-farina-petra-9-a-lievito-di-birra&prt=1)

| Check | La Madia | Source comparison |
|---|---|---|
| Water / salt / oil / yeast | 80 / 2.4 / 2.5% / `yeastK` | All three give 80%. Salt is 2–3%, 2.5% and 2%, respectively. Oil is 2–3%, 3% and 3%. Yeast is 0.1–0.5% dry or 0.2–1% fresh per association, Vigevano 0.6% fresh or 0.2% instant, Petra 0.5% brewer’s yeast. |
| Portion / flour / dough temperature | 450 g / `wMin` 300–350 / 23°C | Vigevano 350 g, association variable length and W 260–350. Final dough association 22–26°C, Vigevano 23–25°C, Petra 26°C. |
| Proof, folds and shaping | 3 h out, 2 h final, three coil folds every 20 min, elongated pieces in oiled covered box | Association 2–3 h and hand elongation. Vigevano uses the cold schedule above. Petra gives 3 h at 27°C. Vigevano’s separate indirect method gives one reinforcement fold after about 30 min. The three coil folds and exact warm-up are unverified. |
| Home / pro bake | Home 250–280°C, 6–8 + 3–5 min with grill. Pro 300–350°C for 3–4 min with turning | Direct hearth and hand stretching are supported. Petra gives 280°C static for 8–10 min. The association supports 300–350°C with no timed turn or 3–4-minute bake. Vigevano supports par-bake and regeneration as an available workflow. |

**Verdict.** **OK** for 80% water, the salt range containing 2.4%, 23°C and hand stretching onto the peel. **Change** oil to 3% if choosing the independently matching Vigevano and Petra technical formulas. State pala dimensions alongside any default portion. **Not enough authority** for a universal 450 g, three coil folds or the exact two-stage bake instructions.

```json
[
  {"title":"Associazione Pizza Romana — pala all’80% d’acqua, appretto 2–3 ore e forno 300–350 °C","url":"https://associazionepizzaromana.com/disciplinare/","short":"Associazione Pizza Romana · pala"},
  {"title":"Molino Vigevano — pala diretta all’80% d’acqua, olio 3% e panetti da 350 g","url":"https://molinovigevano.com/guide/pizza-alla-pala-romana/","short":"Vigevano · pala diretta"},
  {"title":"Università della Farina e Petra — pala con biga, 80% d’acqua e 8–10 min a 280 °C","url":"https://www.farinapetra.it/RECIPES/propost/?permalink=%2Fpizza-alla-pala-di-farine-petra-9-e-petra-brick-3220-con-biga-di-farina-petra-9-a-lievito-di-birra&prt=1","short":"Petra · pala con biga"}
]
```

## 5. Pizza in teglia · `teglia`

**Origin and reference.** Rome’s pizza al taglio. The traditional direct dough in the Associazione Pizza Romana specification and the Quelli di Bonci manual are the closest references. The association’s launch page names Bonci’s involvement, so I also checked Luca Pezzetta’s separate home method for independent evidence.

- **Associazione Pizza Romana** gives 70–80% water, 20–30 g each of salt and EVOO per kg, 1–5 g dry yeast per kg or twice that in fresh yeast, W 260–350 and final dough 22–26°C. Refrigerate the bulk at about 4°C for at least 24 hours, portion 900–950 g for 60 × 40 cm, proof 2–3 hours at room temperature, then stretch, top and bake at about 300–350°C. The contemporary section gives about 1,200 g for 60 × 40 cm. [Il disciplinare, Pizza in Teglia romana](https://associazionepizzaromana.com/disciplinare/)
- **Quelli di Bonci** gives a worked example with 335 g flour, 251 g water, 7 g salt, 7 g oil, and 1.06 g fresh or 0.35 g dry yeast. Its hand method gives three fold rounds about 15–20 minutes apart, 30–60 minutes bulk, 18–24 hours at 4°C, 30–60 minutes to warm up, two 330 g balls and 2–6 hours final proof or until doubled. Stretch on semolina, oil the tray, and bake at 250°C static, 8–9 minutes at the bottom and 6–7 minutes in the middle. Ideal machine exit temperature is 24–26°C. The manual describes a finished height of about 3 cm. [Disciplinare della pizza in teglia Quelli di Bonci](https://www.quellidibonci.com/wp-content/uploads/2025/10/disciplinare-qdb.pdf#page=12)
- **Luca Pezzetta** gives 450 g for 30 × 30 cm, or 0.50 g/cm². He proofs balls in lightly oiled pans about 30 minutes, stretches to the edges, proofs about 30 minutes in the tray, then bakes at maximum fan heat, bottom first and middle second. The ingredient list includes an extra 1 kg of strong flour absent from the method, and the final yeast is 16 g in the list and 15 g in the method. This source is usable for loading and technique, with the printed formula unresolved. [Teglia romana fatta in casa](https://www.lacucinaitaliana.it/storie/piatti-tipici/teglia-romana-fatta-casa-ricetta-luca-pezzetta/)

| Check | La Madia | Source comparison |
|---|---|---|
| Water / salt / oil / dough temperature | 75 / 2.3 / 2.5% / 24°C | Fits the association’s ranges. Bonci example ≈75 / 2.09 / 2.09%, 24–26°C ideal. |
| Yeast | `yeastK` | Association 0.1–0.5% dry or 0.2–1% fresh. Bonci example ≈0.104% dry or ≈0.316% fresh. |
| Pan load and height | 720 g, default 0.60, levels 0.50/0.60/0.70 g/cm², 1–2 cm | Assuming area-based loading, 720 g at 0.60 implies 30 × 40 cm. Association traditional ≈0.375–0.396 g/cm², contemporary 0.50. Pezzetta confirms 0.50 for his home method. Bonci’s documented style is about 3 cm high. |
| Folds / cold / shaping | Three bowl folds every 20 min, tight oiled ball, 3 h out, 2–2.5 h final. Stretch 1 h before baking | Bonci supports three rounds near that interval, covered oiled storage and a 2–6 h proof **before stretching**. Traditional association likewise stretches after 2–3 h proof. Pezzetta supports a separate **30-minute in-tray** proof. |
| Bake | 250°C static on lower rack, 12–15 min tomato-only + 5–8 min after topping, 20 min default | Bonci gives 250°C static for a total of 14–16 min, bottom then centre. Pezzetta independently moves from bottom to centre, using fan heat. The exact tomato-only interval is unverified. Both association and Bonci call for a crisp, well-cooked base. |

**Verdict.** **OK** for 75% water, 24°C and three fold rounds near 20-minute intervals. **Change** the main instruction to proof the portion, then hand-stretch and transfer to the oiled tray. The association and Bonci agree on that sequence. Use **0.50 g/cm²** for a contemporary home loading supported by the association and Pezzetta. Label **14–16 minutes at 250°C static** as the Bonci home schedule, with one source for that exact pairing.

```json
[
  {"title":"Associazione Pizza Romana — teglia classica al 70–80% d’acqua, 900–950 g per 60 × 40 cm","url":"https://associazionepizzaromana.com/disciplinare/","short":"Associazione Pizza Romana · teglia"},
  {"title":"Quelli di Bonci — teglia al 75% d’acqua, tre giri di pieghe e cottura a 250 °C","url":"https://www.quellidibonci.com/wp-content/uploads/2025/10/disciplinare-qdb.pdf#page=12","short":"Quelli di Bonci · disciplinare"},
  {"title":"Luca Pezzetta — teglia romana in casa, 450 g per 30 × 30 cm e 30 min di riposo in teglia","url":"https://www.lacucinaitaliana.it/storie/piatti-tipici/teglia-romana-fatta-casa-ricetta-luca-pezzetta/","short":"Pezzetta · teglia di casa"}
]
```

## 6. Pinsa romana · `pinsa`

**Origin and reference.** Rome and its surrounding area. Corrado Di Marco’s method and the Originale Pinsa Romana association protocol define the branded reference. Both belong to the same source family.

- **Associazione Originale Pinsa Romana** specifies 1 L water, 1.25–1.4 kg Pinsa Romana Expert flour, 2–6 g dry yeast, 20–25 g salt and 15–20 g EVOO, with final dough 21–24°C and 24–96 hours at 4°C. Classic pieces are 230–250 g and bake out to 20–22 × 32–35 cm. The protocol prohibits rolling pins. [Regolamento e Protocollo](https://www.pinsaromana.org/wp-content/uploads/2022/10/Regolamento-e-Protocollo.pdf#page=1)
- **Corrado Di Marco** publishes a separate recipe using 720 g mix, 500 g water, 15 g salt, 10 g oil and 3 g fresh yeast. Refrigerate covered at least 24 hours, divide into four, rest about 3 hours or longer, stretch lightly by hand with rice dusting, and bake about 20 minutes at 200°C. Di Marco’s separate shaping lesson gives 310–320°C professionally or 250°C at home on a preheated inverted tray, with light oil, an initial bake and a second bake after topping. The technical sheet lists wheat, soy, rice and dried wheat sourdough without blend percentages. [La ricetta di Corrado Di Marco](https://www.dimarco.it/notizie/la-ricetta-di-corrado-di-marco-per-la-perfetta-pinsa-romana), [Come si stende la Pinsa Romana](https://www.dimarco.it/notizie/come-si-stende-la-pinsa-romana-un-lavoro-fatto-a-mano), [Scheda tecnica Pinsa Romana Verde](https://www.dimarco.it/build/docs/products/flours/SchedaTecnica_pinsa_green.pdf#page=2)
- **Molino Pordenone** gives 1 kg pinsa mix, 750–800 g water, 15 g salt, 15 g oil, 5 g dry or 7.5 g fresh yeast, and final dough 25–26°C. Rest 30 minutes with three mixer turns every 10 minutes, refrigerate at least 24 hours, portion, then use after a few hours or return to cold. Bake at 250°C until done. [Pinsa Romana](https://www.molinopordenone.it/it/ricette/pinsa-romana-ricetta.html)

| Check | La Madia | Source comparison |
|---|---|---|
| Water / salt / oil / yeast | 78 / 2.3 / 2.5% / `yeastK` | Association ≈71.4–80 / 1.43–2 / 1.07–1.60% and ≈0.14–0.48% dry. Corrado ≈69.4 / 2.08 / 1.39% and ≈0.42% fresh. Pordenone 75–80 / 1.5 / 1.5% and 0.5% dry or 0.75% fresh. |
| Blend / strength / piece / dough temperature | 10% rice, 3% soy, W ≥300 or premix, `wMin` 300–360, 250 g, 23°C | Protocol uses a specified mix and supports 250 g and 23°C. Neither Di Marco nor the protocol publishes the 10/3 blend or that W threshold. Pordenone closes at 25–26°C. |
| Folds / cold / final proof | Three coil folds every 20 min, 48–72 h cold, 3 h out, 1.5–3 h final | 48–72 h is within the protocol’s window. Corrado gives ≥24 h cold and about ≥3 h after dividing. Pordenone’s mixer turns are a distinct technique. Neither supports the app’s coil folds. |
| Shape / bake | Oval, fingertip stretch on semola or rice, preserve edges. Home 250–280°C for 5–6 + 3–5 min. Pro 320–350°C for 2–3 + 1–2 min | Di Marco supports delicate finger stretching and rice dusting, and advises popping large bubbles near the edge. His shaping lesson supports two stages and 250°C home / 310–320°C professional. Pordenone independently supports 250°C. The exact stage durations remain unverified. |

**Verdict.** **OK** for 78% water, 250 g and 48–72 hours as one supported cold window. **Change** oil to about **1.5%**, supported by the association range and Pordenone’s exact value. **Change** salt to an explicit selected formula. **1.5%** is Pordenone’s value and lies within the association’s range. Use a specified pinsa mix for the Originale reference. The 10% rice, 3% soy and flour-strength claim lack a published basis. Use **250°C** for the sourced home two-stage method. Only Di Marco gives **310–320°C** professionally.

```json
[
  {"title":"Associazione Originale Pinsa Romana — protocollo, panetti da 230–250 g, 21–24 °C e 24–96 ore a 4 °C","url":"https://www.pinsaromana.org/wp-content/uploads/2022/10/Regolamento-e-Protocollo.pdf#page=1","short":"Originale Pinsa Romana · protocollo"},
  {"title":"Molino Pordenone — pinsa al 75–80% d’acqua, sale e olio all’1,5%, cottura a 250 °C","url":"https://www.molinopordenone.it/it/ricette/pinsa-romana-ricetta.html","short":"Molino Pordenone · ricetta tecnica"},
  {"title":"Di Marco — stesura a mano e doppia cottura, 250 °C in casa e 310–320 °C in pizzeria","url":"https://www.dimarco.it/notizie/come-si-stende-la-pinsa-romana-un-lavoro-fatto-a-mano","short":"Di Marco · stesura e cottura"}
]
```

## 7. Pizza al padellino · `padellino`

**Origin and reference.** Turin. I checked the Piemonte PAT annex approved in December 2025 and found no entry under pizza, padellino or tegamino. Slow Food’s Piedmont-based account documents the traditional method. Molino Vigevano and Debora Rossetto provide separate usable formulas for specific versions. [Regione Piemonte, DGR 9-2046/2025/XII and Annex A](https://www.regione.piemonte.it/governo/bollettino/abbonati/2025/52/attach/dgr_02046_1050_22122025.pdf#page=1)

- **Slow Food Editore**, *Pizza, una grande tradizione italiana*, describes a pan around 20 cm, 12–24 hours of maturation, placement in an oiled pan with peeled tomato, refrigeration, and the remaining toppings just before baking. It describes a high, soft centre and a crisp edge, with oil in the dough varying by maker. [Pizza al tegamino, pp. 88–89](https://www.slowfood.it/wp-content/uploads/2016/11/Pagine-da-Pizza.pdf#page=42)
- **Molino Vigevano** gives a traditional direct dough at 62–65% water, about 2.5% salt, 3.5–4% oil and 0.6% fresh yeast at room temperature or 0.8% with refrigeration. Bulk about 1 hour, loosely round 250 g for 20 cm, put in oiled pans, stretch with fingertips after about 2 hours, top with tomato and rest another 2–3 hours, then finish topping and wood-fire at about 300–330°C. Its cold option gives 12–16 hours in the pan with tomato. Its modern biga version gives about 70% water, 2.6% salt, 3% oil, 280 g for 18–20 cm, 1 hour before stretching, at least 90 minutes afterward, and electric par-baking around 260°C. [Pizza al padellino, tecniche e metodi di lavorazione](https://molinovigevano.com/guide/pizza-al-padellino-tecniche-e-metodi-di-lavorazione/)
- **Debora Rossetto**, *Pizze & Focacce*, lesson 8, gives a Piedmontese multigrain variant using 600 g biga and a monococco starter. She specifies 26°C final dough, 60 minutes at 28°C or 90 minutes at room temperature in bulk, then 220 g for 20 cm. Rest at least 10 minutes in the oiled pan before finishing the stretch, proof 60–75 minutes or until doubled, and bake 12–14 minutes at 250°C. [Maestri dell’Arte Bianca, Pizze & Focacce]((book: Maestri dell’Arte Bianca, Pizze & Focacce))

| Check | La Madia | Source comparison |
|---|---|---|
| Water / salt / oil / yeast | 70 / 2.5 / 3% / `yeastK` | Vigevano traditional 62–65 / ≈2.5 / 3.5–4%, 0.6–0.8% fresh yeast. Its modern biga matches 70% and 3%, with 2.6% salt. One mill supplies those exact 70/3 figures. |
| Portion / pan / loading / dough temperature | 300 g / 28 cm / default 0.50 and levels 0.45–0.65 g/cm² / 24°C | Slow Food ~20 cm, Vigevano 250 g at 20 cm or 280 g at 18–20 cm, Rossetto 220 g at 20 cm and 26°C final dough. At 20 cm, 220–250 g is ≈0.70–0.80 g/cm². |
| Folds / cold / final / shaping | Two bowl folds 20 min apart, tight oiled balls, 3 h out, stretch after 1 h, 1.5–2 h final, 15 min if dough retracts | The sources support an oiled pan, delicate spreading and a final rest in the pan. Vigevano traditional rounds loosely and gives roughly 2 h before spreading and 2–3 h after. Its modern method gives about 1 h before and ≥90 min after. Rossetto gives ≥10 min to finish stretching and 60–75 min final. No exact fold or 15-minute retry corroboration. |
| Bake and finish | 250–260°C static, 8–10 min with tomato + 4–5 min with mozzarella, 14 min default | Rossetto supports 250°C/12–14 min for her dough. Vigevano modern supports ~260°C par-bake and regeneration. Slow Food and Vigevano traditional add the final toppings before the bake. A crisp base and soft centre are supported. The exact rack position, topping intervals and mandatory iron pan remain unverified. |

**Verdict.** **Change** the Torinese default from **28 cm to about 20 cm**. Slow Food, Vigevano and Rossetto agree on that size. Use **220–250 g at 20 cm** as a documented range across Rossetto’s and Vigevano’s methods. **OK** for 250°C and 12–14 minutes when citing Rossetto’s home-compatible schedule. The current 70% water and 3% oil fit Vigevano’s modern biga, with **insufficient agreement** for those values as the traditional direct formula.

```json
[
  {"title":"Slow Food Editore — tegamino torinese da circa 20 cm e maturazione 12–24 ore","url":"https://www.slowfood.it/wp-content/uploads/2016/11/Pagine-da-Pizza.pdf#page=42","short":"Slow Food · tradizione torinese"},
  {"title":"Molino Vigevano — padellino tradizionale al 62–65% d’acqua, 250 g per 20 cm","url":"https://molinovigevano.com/guide/pizza-al-padellino-tecniche-e-metodi-di-lavorazione/","short":"Vigevano · metodi per il padellino"},
  {"title":"Debora Rossetto — padellino piemontese da 220 g per 20 cm, 12–14 min a 250 °C","url":"(book: Maestri dell’Arte Bianca, Pizze & Focacce)","short":"Rossetto · padellino piemontese"}
]
```