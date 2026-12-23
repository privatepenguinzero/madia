# Sources for the styles

Since 2/12/2026 the styles and their sources live in the database (admin panel → Ricette); this file
keeps the research notes behind the numbers.

Rule (2/12/2026): every recipe comes from authoritative sources (official specs, named master
bakers and schools, technical books), at least two agreeing sources per number. Generic recipe
blogs are not sources.

## Focaccia genovese (`genovese`, added 2/12/2026)

- Camera di Commercio di Genova, collective mark "Focaccia Genovese" (owned by the Associazione
  Panificatori di Confcommercio Genova until 29/11/2025): official ingredients = flour, extra virgin
  olive oil, yeast, sea salt, water, malt extract. The full production rules are not published online.
  https://www.ascom.ge.it/wp/2025/11/27/il-marchio-focaccia-genovese-passa-alla-camera-di-commercio-sabato-alla-borsa-la-consegna-ufficiale-tra-degustazioni-cultura-e-tradizione/
- Giovanni Tesauro (recipe in Alessandro Trezzi, Dissapore, 11/6/2020, credits Piergiorgio Giorilli
  and Ezio Rocchi): flour 00 W 300, water 55%, oil 6% (optional), fresh yeast 1.5%, diastatic malt
  0.5%, salt 2.5%; brine per 30×40 tray 75 g water + 50 g oil + 6 g salt; ~550 g dough per tray;
  in tray: 60 min, dimples + brine, 90-150 min; 240 °C static 14-15 min.
  https://www.dissapore.com/ricette/focaccia-genovese-la-ricetta-perfetta/
- Ezio Rocchi, master class at Sigep (Emanuele Bonati, Scatti di Gusto, 24/1/2017): oil in dough
  1-5%; 1 kg dough per 40×60 tray; brine 1 L water : 50 g salt, 180 g per tray + 50-60 g oil, at room
  temperature (cold slows the rise); first stretch to 70% of the tray; 1-1.5 h then dimples, 50 min;
  230-240 °C 15 min; at most 2 cm high.
  https://www.scattidigusto.it/2017/01/24/focaccia-genovese-ricetta-perfetta

What the app uses: hydration 55%, oil 5%, salt 2.5%, diastatic malt 0.5%; dough 0.40-0.50 g/cm²
(Tesauro 0.46, Rocchi 0.42); brine = 15% water, 7% oil, 1% salt of the dough weight (both sources
give ~24% of the dough weight in total); no folds; 230-240 °C, 14-16 min.

## Focaccia barese (`barese`, added 2/12/2026)

- Regione Puglia, Prodotti agroalimentari tradizionali (PAT): "focaccia barese" is listed; the
  record has no legal value on the recipe (Dario Dongo, Il Fatto Alimentare, 12/1/2022).
  https://ilfattoalimentare.it/denominazione-focaccia-barese-senza-pomodoro.html
- Sandro Romano, Accademia Italiana Gastronomia Storica (Sky TG24, 14/4/2020): semola rimacinata
  40% + flour 0 60%, water 70%, boiled potatoes 40% of flour, salt 2%, oil 6%; 400 g in a 32 cm tray;
  stretched, topped (cherry tomatoes crushed by hand, Bari olives, oregano, salt, oil) and baked at
  maximum, static, 20 min; ~1.5 cm, crisp. The barese has no second rise after stretching.
  https://tg24.sky.it/ricette/focaccia-barese-ricetta
- Alessandro Trezzi (Dissapore, 10/7/2020): semola 50% + flour 00 W 300 50%, water 65%, boiled
  potatoes 15% of flour, no oil in the dough, salt 2.5%; 3-4 trays of 32 cm from ~1.9 kg; spread,
  topped and baked straight away; oven at maximum, first on the floor then near the top element, ~20 min.
  https://www.dissapore.com/ricette/ricetta-focaccia-barese-metodo/

What the app uses: semola 50% / soft wheat 50%, potatoes 25% (between 15 and 40), total hydration
80% counting the potato water (added water ≈ 61%, between the two sources), salt 2.3%, no oil in the
dough (abundant in the tray); 0.50-0.62 g/cm² in a round 32 cm tray; no folds; the ball rises, then
spread + toppings + oven at once.

## Pan brioche (`panbrioche`, added 2/12/2026)

- Piergiorgio Giorilli, "Brioche al burro", taught at an AIFB/Richemont course (VerdeMelissa, 16/11/2015):
  flour W 320 P/L 0.55 1000 g, eggs 500, butter 400 (softened, a little at a time after the eggs), sugar
  150, milk 100, fresh yeast 60, salt 20; 1 h at 25-26 °C, then fridge at least 2 h.
  https://www.verdemelissa.com/2015/11/brioche-al-burro-di-piergiorgio-giorilli/
- Corman Italia, "Brioche al burro" by Felix Vogel: flour 00 W 320 P/L 0.55, eggs ~48%, butter ~57% added
  in cubes after ~16 min of kneading, sugar ~10% + invert sugar, milk ~10%, salt 2.4%; dough at 24 °C;
  1 h, then 24 h at 4 °C; 190 °C 15-18 min.
  https://www.corman.pro/it/it/chefs/ricette-e-ispirazioni/ricette/brioche-al-burro/
- Corman Italia tutorial "Pain brioche" (in a tin): flour W 320 920 g, milk 185 (20%), eggs 310 (34%),
  butter 370 (40%) cubed at the end, sugar 138 (15%), salt 24 (2.6%); cold ingredients, dough 24-25 °C;
  fridge overnight; 100 g pieces; proof 5 h at 22 °C in the tin.
  https://www.corman.pro/it/it/chefs/servizi/tutorials/consigli-per-una-pasta-brioche-perfetta/
- Scatti di Gusto (Valeria Zingale, 31/1/2021), Italian loaf-tin pan brioche: W 260+, 100 g balls side by
  side in a plumcake tin, proof until above the rim, 180 °C ~15 min. Used only for the tin format and
  the bake (not a master baker).
  https://www.scattidigusto.it/pan-brioche-dolce-e-sofficissimo-ricetta-classica-del-pane-per-la-colazione

What the app uses: W 300-340, milk 15%, eggs 40%, sugar 15%, butter 40% (last, in pieces), salt 2.2%,
no added water; dough 24 °C; no folds; 100 g balls in a 25×11 tin (~500 g); proof until the balls pass
the rim; egg wash; 180 °C static 15-20 min with the colour/hollow-sound signal. With the fridge it is
shaped after the cold rest, as in all three professional sources.

## Friselle (`friselle`, added 2/12/2026)

- Regione Puglia, Atlante dei Prodotti agroalimentari tradizionali, "Friselle di orzo e grano" (DISAAT,
  Università di Bari, D.G.R. 1396/2020): barley and/or wheat flour, mother dough or yeast, warm water,
  salt; spiral/ring shape; ~2 h rise; bake 200-250 °C; split; second bake ("biscottatura") at ~150 °C;
  ~50 g each when finished.
  https://www.patpuglia.it/it/12/Friselle_di_orzo_e_grano/6_201_C
- Agricola Piano (semola mill, Apricena), friselle recipe (29/7/2026): 100% semola rimacinata, water 58%
  (above 62% the ring loses its shape), salt 2%, oil 3%, fresh yeast 1%; 1 h at 22-24 °C; 100 g rings of
  20-22 cm with a hole of 3+ cm; 1-1.5 h; 220 °C static 20-25 min; after 5 min, still warm, cut
  horizontally with a cotton thread; halves cut side up 150 °C fan 35-45 min, door ajar; keep 2-3 months.
  https://www.agricolapiano.com/blogpiano/friselle-pugliesi-ricetta-fatte-in-casa/
- Wikipedia "Frisella" and InformaCibo (Simone Pazzano, 2018): cut "a strozzo" with a string on the
  horizontal plane while still hot, then baked again to remove the moisture.

What the app uses: the Agricola Piano numbers (the only complete ones) inside the process that the
official PAT record and the other two sources agree on.


## Focaccia di Recco col formaggio (`recco`, added 2/12/2026, no yeast)

- Disciplinare IGP (MIPAAF): flour 00 W>300 P/L≥0.5 or Manitoba, water, extra virgin olive oil, salt, fresh
  soft cheese (creamy, not stringy, no whey); rest ≥30 min; two sheets thinner than 1 mm; 270-320 °C 4-8 min.
- Giambattista Squarzati, Consorzio Focaccia di Recco col formaggio (mangiareinliguria.it): 500 g flour,
  50 g oil, rest 60 min, 1 kg crescenza for a 60 cm tray, 1 cm holes, salt and oil on top.
- Fine Dining Lovers: water 45%, oil 10%, salt 2%, rest 45 min, home oven 250 °C+ 8-10 min, lower rack.
- Cucchiaio d'Argento: water 50%.
App: water 50%, oil 10%, salt 2%, W 300-340, rest ≥45 min, 0.25-0.35 g/cm² (Squarzati ≈ 0.29), crescenza
120% of the dough weight, 250 °C+ 8-10 min at home.

## Piadina romagnola and alla riminese (`piadina`, `riminese`, added 2/12/2026, no yeast)

- Disciplinare IGP Piadina Romagnola (2020 amendment, BUR Emilia-Romagna): per 1000 g flour salt ≤25 g, fats
  (lard and/or olive oil / extra virgin) ≤250 g, water q.b.; optional raising agents ≤20 g, milk, honey;
  romagnola 15-25 cm 4-8 mm, compact and crumbly; alla riminese 23-30 cm ≤3 mm, soft and pliable; griddle
  150-300 °C, ≤4 min in all.
- Scatti di Gusto 2021: 500 g flour, 100 g lard (or EVO oil), 10 g salt, 2 g baking soda, rest 30 min,
  25 cm 4-5 mm, ≤2 min per side. Sky TG24 (Regione Emilia-Romagna recipe): 220 g water per 500 g flour,
  80 g lard. Dissapore: 40%+ water, 15% lard, a piadina ~180 g. Gambero Rosso: the Mariette di Casa Artusi
  make it with flour, water, lard, salt and a little raising agent.
App: water 44%, salt 2%, lard 18% or oil 18% (variants), rest 30 min, 180 g (romagnola) / 150 g (riminese,
thinner: from the disciplinare sizes), griddle ≤2 min per side.

## Crackers (`crackers`, added 2/12/2026)

- Molino Petra, "Crackers al germe di grano" (Flora De Iacob, ricette.farinaearte.it): the only
  authoritative recipe found. App: water 51%, oil 17%, salt 1.9%, honey 6%, sesame 8%, 4 mm sheet,
  docked, squares, emulsion water/oil/salt, ~30 min, 200-210 °C until golden (the mill gives no minutes).

## Focaccia di Voltri (`voltri`, added 2/12/2026)

- Panificio Priano, Voltri (since 1964): flour 00, water, olive oil, salt, yeast; baked straight on the oven
  deck with cornmeal; soft, thin, not very oily.
- Fulvio Marino («È sempre mezzogiorno», Rai, 21/10/2022): biga 500 g 00 + 250 g water + 5 g yeast 18 h at
  18 °C; dough 175 g tipo 2 + 175 g tipo 0, 400 g water, 12 g salt, 4 g malt; 40 min, 200 g pieces, 2-3 h;
  oil and cornmeal, stretched to 0.5 cm; hot stone or tray at 250 °C, 20 min.
- Camilla Assandri, from «Lievitati di Liguria» (MTChallenge 2019): W 290-300, biga, water ~80%, oil 7%,
  salt ~2%, malt; one fold after 15 min; cornmeal, dimples; 230 °C 15 min, oil after baking.
App: water 78%, salt 1.8%, oil 3% (between Marino 0 and Assandri 7, Priano "poco unta"), diastatic malt
0.5%, W 280-320, one fold, 200 g pieces rising as small loaves, then oil + cornmeal + stretch to 0.5 cm and
straight onto the hot stone at 250 °C 15-20 min. The biga is suggested in the description.

## Taralli pugliesi (`taralli`, added 2/12/2026 from the source the user found)

- Agricola Piano (mill, Apricena), «Taralli pugliesi» (25/8/2023): flour tipo 0 W 160-190, dry white wine 30%,
  EVO oil 100 ml (~18%), salt 2%, fennel 2% optional, no yeast; 10 min, rest 30 min; 12-15 g, 12-15 cm × 1 cm
  rings; unsalted boiling water until they float (30-60 s); dry 2-6 h; 190 °C static 25-30 min, then 10 min in
  the switched-off oven; 20-25 days in tin or glass.
- Visit Italy (M. L. Ancona, 2020) and University of Bari (ISPAMed 2024 abstract) agree on flour, white wine,
  oil, salt; boiling until they resurface; about half an hour in the oven.
App: wine as an addition (water share 0.88, no added water), boil + dry step 4 h before baking ("before"),
W 160-200 (the mill warns that strong flour makes them hard).

## Marks and short names (2/12/2026)

Each source has a short name shown under the description ("Dosi da: …"); styles with an official status
show a mark: IGP (recco, piadina, riminese), PAT (barese, friselle, taralli), AVPN (napoletana).

## Not added, and why

- Focaccia barlettana: no documented recipe found (only a restaurant listing); not added.
- (Taralli were added later the same day from Agricola Piano, see above.) Earlier note: still no authoritative proportions. The only named sources are an
  Easter egg tarallo from a Bari baker (Angiola Arciuli, Scatti di Gusto 2019, a different product), a
  University of Bari abstract with ingredients but no amounts, and articles without amounts; the recipes
  with amounts are blogs that disagree on wine (1:3-1:4) and on boiling. Not added.

## Pane di Altamura (DOP) — added 2/12/2026

- Disciplinare di produzione, Consorzio Pane di Altamura DOP (scanned PDF read in full, text as sent by MiPAF to the
  Commission 23/11/2004, which also removed the old 12-15 °C water spec): semola rimacinata of Appulo, Arcangelo,
  Duilio, Simeto ≥80%; lievito madre 20% (≥3 refreshes), sea salt 2%, water ~60% at 18 °C; kneading 20 min; rest
  ≥90 min under a cotton cloth; shaping + 30 min; reshaping + ≥15 min; oven 250 °C, 15 min mouth open + 45 closed,
  ≥5 min open when unloading; loaf ≥0.5 kg, skuanète (tall, folded over) or a cappidd d'prèvte (low); crust ≥3 mm.
- Agraria.org transcription and Great Italian Food Trade (26/4/2026) agree on doses; GIFT's "15+15 min" bake is a
  typo against the official PDF (15+45).
- Home-oven bake (250 °C 15 min, then 210-220 °C 40-45 min, door ajar at the end) is our adaptation, marked as such.
- Style flag madreOnly: other leavens get a warning and a "Usa il lievito madre" button.

## Lievito madre: creazione e gestione (scheda Madre, rewritten 04/12/2026 with Italian sources)
The first version (same day) used King Arthur / America's Test Kitchen (US) and RSI / Dissapore: replaced on the
user's request, Italian methods only. Full notes: fonti-2026-12-04/g5_madre.md.
- Licoli: Davide Longoni, "Come si fa il lievito madre in casa" (https://www.cucchiaio.it/idee-in-cucina/come-si-fa-il-lievito-madre-davide-longoni/):
  50 g whole rye + 50 g water at 35 °C, 48 h; days 3-7 one feed a day 50:50:50 (medium soft wheat, water 30 °C), covered
  with a cloth; ready when it doubles within 4-5 h of a feed; fridge 8-10 °C, 3-4 days without feeding. Read on the page.
- Molino Petra, Luca Giannino, "Dalla cura del lievito alla riuscita del lievitato" (farinapetra.it news): after a feed at
  24-26 °C the cream starter doubles, the solid one triples; rubber band on the jar. Read on the page.
- Renato Bosco, Che Pizza (italiangourmet.it excerpt): 1:1:1 daily feeds (second source for the daily licoli routine).
- Solid: Gabriele Bonci, lesson on GialloZafferano (https://ricette.giallozafferano.it/Lievito-madre.html) and La Cucina
  Italiana interview: 50 g raisins soaked 20 min in 120 g water, blended, 100 g Manitoba + 50 g flour 0, 48 h; then every
  48 h for 31 days 150 g + 100 g Manitoba + 50 g 0 + 75 g water; 22-28 °C; jar without its seal; bagnetto 1 l warm water
  + 10 g sugar, 20 min. Read on the page.
- Piergiorgio Giorilli, "La lievitazione lenta" (Gribaudo): fruit start, first feed after 48 h, refresh at ~47% water,
  mature in 4 h at 28 °C (second source for the 48 h start and the readiness check). Iginio Massari (Dissapore):
  fridge at 4 °C, one feed a week; bagnetto at 20-22 °C with ~2 g sugar/l.
- Peak timing: unchanged model (1:1:x about 4 h at 26-28 °C), corrected by the user's logged rises.

## Audit 04/12/2026: sources from each recipe's place of origin
Rule from the user: Italian recipes from Italian authorities, French ones from French ones. Research done with Codex
(five parallel runs, full reports in fonti-2026-12-04/), every cited link checked to answer, key numbers spot-checked on
the pages. Numbers changed only where two local sources agree; migration 20261205090000_styles_local_sources.sql
replaces the sources of all 26 styles. No links to unofficial copies of books (the book is cited instead).
- pizza, napoletana (AVPN 2024 PDF + EU STG reg. 97/2010), contemporanea, pane, taralli, piadina, altamura (disciplinare
  + EU reg. 1291/2003; GIFT and Agraria dropped), ciabatta (Comune di Adria, Il Pane di Arnaldo, Marinato, Marino),
  pancarré (dough 25 → 23 °C, French pain de mie sources): sources replaced, numbers kept (inside the sources' ranges).
- pala: oil 2.5 → 3% (Molino Vigevano and Petra/Università della Farina both 3%, Associazione Pizza Romana 2-3%).
- teglia: stretch in the tray after the proof, about 30 min before baking (Associazione Pizza Romana, Quelli di Bonci,
  Pezzetta), was 1 h before baking.
- pinsa: oil 2.5 → 1.5%, salt 2.3 → 2% (Associazione Originale Pinsa Romana protocol 1.07-1.6% oil, 1.43-2% salt;
  Molino Pordenone 1.5/1.5; Di Marco 2.08% salt); home bake 250 °C, pro 310-320 °C (Di Marco, Pordenone); the 10% rice /
  3% soy mix is now labelled as our approximation (the original mix doses are not public).
- padellino: 20 cm pans, 235 g (Slow Food, Molino Vigevano, Debora Rossetto all ~20 cm, 220-250 g), was 28 cm / 300 g;
  bake 250 °C 12-14 min (Rossetto).
- panepala: no codified Roman bread under this name: described as our version of a pala-style filone.
- grissini: renamed "Grissini stirati" (Regione Piemonte PAT "Grissino stirato"; Scarcella, Molino Pagani, Marino).
- panini al latte: milk only, no water: milk 70%, butter 10%, sugar 4%, salt 2% (Fulvio Marino; IRCA/De Grada also milk
  only), 240 °C 12-14 min (both 240 °C).
- focaccia classica: salt 2.2 → 2% (Grandi Molini Italiani and Petra both 2%).
- crackers: final proof 1 h → 30 min (Petra recipe text); second source Giorilli (Italian Gourmet).
- baguette: salt 2 → 1.8% (Grands Moulins de Paris, Alain Fernandez/Puratos; Label Rouge max 1.9%), five overlapping cuts
  (Label Rouge, Fernandez), 250 °C with steam 20-23 min (GMP, Label Rouge).
- pan brioche: two variants (user's choice 04/12). "All'italiana, col latte" (default) = Molino Pasini's pan brioche,
  read on the page: per 1 kg Manitoba 400 g milk, 200 g butter, 20 g sugar, 20 g salt, 1 egg + 2 yolks (≈9% egg), 500 g loaf
  tin filled halfway, proof to the rim, 200 °C then 180 °C about 30 min + 5 min out of the tin. Andrea Bava confirms the
  format (milk, no water, balls in a loaf tin, egg and milk wash, 175 °C about 40 min); Giorilli ("La lievitazione lenta")
  agrees on 2% salt and late butter. The exact Italian formula has one source (Pasini): Italian pan brioche has no codified
  recipe and the Italian sources differ a lot (milk 32-40%, butter 20-28%, sugar 2-10%). Notes: fonti-2026-12-04/g6_brioche.md.
  "Di Nanterre (francese)": eggs 60%, butter 50%, no milk, sugar 12%, salt 2% (Chef Philippe/Meilleur du Chef and the French
  bakery teachers' association: 60/50/2; Philippe and Alléno: no milk; CNBPF/INBP code of practice); 350 g mould, 50 g balls,
  180 °C fan 25-30 min. Each variant sets its own bake time (variant set.bakeMin, new in engine/app 1.81).
- genovese: brine 50 g salt per litre of water, about 180 g water + 50 g oil per 1 kg of dough (Ezio Rocchi at SIGEP and
  for Molino Grassi), was 67 g/l.
- barese: Giovanni Di Serio's recipe (Consorzio, published by PAT Puglia): 40% semola, 20% potato, extra-virgin oil in
  the dough (50 ml per 500 g flour ≈ 9%); Gabriella Falco and Sandro Romano (Barinedita) also put oil in the dough.
- voltri: 230 °C (Lievitati di Liguria book and Fulvio Marino on Rai both 230 °C), was 250 °C.
- recco: official bake 4-8 min (2024 IGP specification); local recipes Squarzati (Consorzio) and Manuelina. The cheese
  stays at 120% of the dough weight: both local recipes give about 120% of the dough (200% of the flour).
- riminese: lard or oil 18 → 12% (Romagna Tourism 12%, Rimini.com 10%).
- friselle: dropped the unsourced "over 62% water the ring loses its shape"; PAT allows barley and wheat.

## Process alignment 04/12/2026: one authoritative local method per recipe
Folds, rise split, time out of the fridge, preferment timings, dough temperature and bake now follow ONE complete method
per recipe (Codex reports: fonti-2026-12-04/processi_*.md; key numbers checked on the pages). Values no source gives
(mostly preheat minutes, fridge timings the method does not have, home-oven translations of pro bakes) stay as app
defaults and the texts say so: "valore indicativo La Madia" or "adattamento La Madia per il forno di casa".
- pizza: Carlo Sammarco (no folds, stone ~250 °C 7-8 min); pro bake Moretti Forni 340 °C ~3 min.
- napoletana: AVPN 2024 (no folds, 12-24 h, 60-90 s); home: Ciro Salvo's tray bake (5-6 min bottom + 7-8 middle).
- contemporanea: Vincenzo Capuano (biga, no folds, ≥30 min bulk, balls used within 6 h); pro Vitagliano 440 °C ~100 s.
  Not taken: Codex read "within 6 h" as a 6 h proof.
- pala: Alessandro Lo Stocco (Scatti di Gusto): bulk 2-3 h, proof 2-3 h, 280 °C 6-8 min (read on the page).
- teglia: Quelli di Bonci: 3 folds 15-20 min, bulk in the fridge 18-24 h, 30-60 min out then balls 2-6 h, 250 °C 8-9 min
  bottom + 6-7 middle.
- pinsa: Corrado Di Marco: bulk in the fridge ≥24 h, divide cold, ≥3 h proof. Home bake kept at 250 °C two stages
  (Di Marco's shaping lesson + Molino Pordenone), not his recipe's 200 °C 20 min.
- padellino: Debora Rossetto (Pizze & Focacce): dough 26 °C, bulk 90 min, ≥10 min + 60-75 min in the pan, 250 °C 12-14 min.
- pane: Fulvio Marino, pane in pentola: no folds, 3 h bulk, 90 min shaped, 250 °C 20 min + 220 °C 25 min.
- panepala: no local method: labelled "ricetta La Madia".
- ciabatta: Ezio Marinato (Molino Pordenone sheet): biga, no folds, 60 min + 35-40 min, dough 27-28 °C, 230-240 °C steam.
- grissini: Fulvio Marino: 90 min bulk, 30 min after stretching, 200 °C 20 min (+10 if soft).
- panini: Fulvio Marino: 50 min bulk, ~45 min proof, 240 °C 12-14 min; dough 26 °C De Grada/IRCA.
- focaccia: Fulvio Marino, focaccia di casa: 2 h bulk, 30 min in the tray, 240 °C 20 min (read on the page);
  fridge: Molino Spadoni 90 + 90 min.
- crackers: Flora De Iacob / Petra: bulk to doubling, 30 min after brushing, 200-210 °C.
- baguette: Grands Moulins de Paris Copaline Tradition: one fold at 45 min, dough 25 °C, cold bulk 12-14 h at 4 °C, 60 min
  bench rest, 45-75 min proof; five cuts kept (Label Rouge, Fernandez), not GMP's single cut.
- pan brioche: Chef Philippe (Nanterre: 30 min, degas, fridge ≥1 h or overnight, 2 h at 28 °C) and Molino Pasini (Italian).
- pancarré: L'atelier des Chefs pain de mie ouvert/fermé: 15 min bulk, 50 min bench rest, 90 min proof, 190 °C 25 min.
- altamura: disciplinare (≥90 min, 30, ≥15); label "Pane allo stile di Altamura" (the DOP needs the production area).
- genovese: Ezio Rocchi (Molino Grassi), read on the page: divide at once, 30-40 + 30-40 min stretches, 1 h, brine, 60 min,
  230 °C 16-17 min; dough 22 °C Regione Liguria.
- barese: Giovanni Di Serio (PAT Puglia): balls at once, 8 h above 20 °C (12 h at 15-20), 250-270 °C 20-25 min, stone 40 min.
- voltri: Fioravanti and Venuti, Lievitati di Liguria: fold at 15 min, 30 + 30 + 60 + 60 min, 230 °C ~15 min.
- recco: IGP 2024: rest ≥30 min, sheets <1 mm, 270-320 °C 4-8 min.
- piadina: IGP 2022; riminese: Romagna Tourism (30 min rest, 30 cm × 2-3 mm, 1-2 min per side).
- taralli: Marco Lattanzi: rest 5-10 min, cords ~5 mm, boil ~20 at a time, dry 2-3 h or overnight, 200 °C 20-40 min.
- friselle: PAT is barley/wheat with madre: our all-semola version labelled "ricetta La Madia"; PAT 15 cm spirals, ~2 h,
  biscottatura 150 °C.

## Rebalancing rules (04/12/2026, app 1.82)
Research: fonti-2026-12-04/regole_ribilanciamento.md.
- Hours a flour holds (engine.js W_HOURS, maxHoursForW/suggestedW), now separate for room temperature (~20 °C)
  and fridge (4 °C): Molino Grassi rising series (W 220 4-6 h, 270 8-10, 290 12-14, 350 16-18, 380 18-24),
  Petra 5046 (W 180-220: 6 h at 20 °C, 12 h at 4 °C) and 5072 (W 320-340: over 48 h at 4 °C), Cosma PrimaStella
  (20 °C and 4 °C windows per flour), Garofalo (W 260 24 h, W 350 48 h in the fridge). Below W 180: La Madia estimate.
  Mills disagree on the same W (Cosma Stella Rossa and Blu): the tables are a guide, the flour's own sheet wins.
- Weak flour: the warning now offers the fridge when the same flour holds the hours at 4 °C, a blend with a
  stronger white flour from the user's favourites/own flours (linear W rule, Chef Academy; reinforcement with
  Manitoba: Caputo, Spadoni) and, as before, shorter times. Water: the existing cap; Marino advises ~5% less water.
- Strong flour for short times: offers autolysis. Autolysis is now 30 min (Giorilli 25-30 min for tenacious
  flours, Marino 20-30 min), was 45.
- Water by flour type (hydCap): +5 type 1, +10 type 2, +15 whole wheat, +5 semola, from Mulino Marino's bread
  starting ranges (0: 60-65, 1: 65-70, 2: 70-75, integrale 75-80, semola 65-70). Was +4/+8. The W-based ceiling
  stays a La Madia estimate: no mill publishes a W-to-water table (farinograph absorption is a lab figure).
- Water temperature (3 × dough − room − flour − friction, Giorilli / Le 5 Stagioni): spiral friction 9 (was 11).

## Pane in cassetta (05/12/2026)
Requested by the user as an Italian recipe separate from the French pan carré. Method: Fulvio Marino's white
pane in cassetta (È sempre mezzogiorno, Rai; recap read on ricetteintv): 1 kg flour 0, 630 g water, 30 g honey,
20 g salt, 15 g fresh yeast, 100 g butter or olive oil (two variants), 40 min in the bowl, shaped log in a
buttered tin until doubled, 200 °C static 30 min, last 5 min out of the tin. Confirmed by Marino's farro and
whole-wheat tin loaves (same honey/salt/oil, 40 min, proof to the rim, 200 °C) and by Sara Papa for Molino Petra
(oil, acacia honey, salt ~2%, proof to the rim). La Madia estimates: 1 h proof, dough 24 °C, 900 g per 30 cm tin,
2 h out of the fridge, 30 min preheat. Not used: a Paesi del Gusto interview Codex proposed (page gone, 404).
