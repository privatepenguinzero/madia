## Baguette · `baguette`

**Chosen method.** Grands Moulins de Paris, *Copaline Tradition T65*. The French mill’s technical sheet gives both direct and cold-bulk schedules for the same dough, from mixing through baking. Its water range includes the app’s 68% hydration, and its salt dose matches 1.8%. I used the mill’s companion technical guidance for the final dough temperature. [Copaline Tradition T65, p. 2](https://www.grandsmoulinsdeparis.com/media/fiche_technique/46041.pdf#page=2) · [Grands Moulins de Paris, baguette technical guidance](https://www.grandsmoulinsdeparis.com/conseils/qualite-baguette)

**`patch`**

```json
{
  "data": {
    "folds": [1, 45, "bowl"],
    "tDough": 25
  },
  "texts_it": {
    "desc": "Baguette di tradizione francese dalla crosta sottile e croccante e dalla mollica leggera.",
    "mixText": "Mescola farina e acqua, poi aggiungi sale e lievito e impasta. Punta a 25 °C a fine impasto. La piega in ciotola è un valore indicativo La Madia.",
    "shape": "Formatura: preforma a filoncino senza stringere troppo, lascia riposare 20 min, poi allunga a 40 cm con le punte arrotondate",
    "fridgeShape": "Riposo in massa: lascia l'impasto coperto nel contenitore e mettilo in frigo per 12–14 ore a 4 °C",
    "note": "Dividi, preforma a filoncino e lascia riposare 60 min, finché l'impasto arriva ad almeno 13 °C al cuore. Forma le baguette e lasciale lievitare 45–75 min a 25 °C. Il tempo totale fuori frigo è un valore indicativo La Madia.",
    "proofNote": "Con il diretto, lascia lievitare 45–60 min a 25 °C. Con biga o poolish, il tempo del piano è un valore indicativo La Madia.",
    "preheatText": "Accendi il forno {m} min prima, con la pietra o l'acciaio già dentro se li usi. È un adattamento La Madia per il forno di casa.",
    "bake": "Fai un taglio lungo con la lametta. Cuoci a 250 °C con vapore all'infornata per 20–23 min. Fai raffreddare su una griglia. Cottura su pietra o acciaio, se li usi, come adattamento La Madia per il forno di casa."
  }
}
```

**`provenance`**

| Field or text | Attribution |
|---|---|
| `folds` → `[1, 45, "bowl"]` | **source — Grands Moulins de Paris:** direct bulk is 45 min, one *rabat*, then 45 min. The cold branch recommends 60 min bulk with one fold and gives no exact fold minute. **adattamento:** the bowl technique and carrying the 45-minute mark into the cold branch. |
| `split` = `0.6` | **source — Grands Moulins de Paris:** `45 + 45 = 90 min` bulk and `45–60 min` proof. Using 60 min gives `90 ÷ (90 + 60) = 0.60`. Bench rest is a separate stage. |
| `outHours` = `2` | **adattamento — based on Grands Moulins de Paris:** `60 min` bench rest plus a selected `60 min` within the `45–75 min` proof range gives `(60 + 60) ÷ 60 = 2 h`. This is a rounded planning window for both stages, with handling time left implicit. |
| `prefFinal` = `[1.5, 1]` | **adattamento — based on Grands Moulins de Paris:** `90 ÷ 60 = 1.5 h` bulk and `60 ÷ 60 = 1 h` proof. These are direct-dough timings used as a planning estimate at the app’s 24 °C reference. The sheet gives 25 °C for proof. |
| `tDough` → `25` | **source — Grands Moulins de Paris technical guidance:** 25–26 °C at the end of mixing. The patch selects 25 °C and gives it explicitly in `mixText`. |
| `preheat` = `45` | **adattamento:** existing home-oven allowance for heating the oven and, if used, a stone or steel. `{m}` displays 45 min. |
| `bakeMin` = `22` and `bake` | **source — Grands Moulins de Paris:** one full-length slash, steam, 250 °C ±20 °C, about 20–23 min. **adattamento:** use the published center temperature and range in the home oven, with 22 min selected from that range for the timer. |
| `shape`, `fridgeShape`, `note`, `proofNote` | **source — Grands Moulins de Paris:** direct bench rest 20 min, shape to 40 cm, cold bulk 12–14 h at 4 °C, cold bench rest 60 min and at least 13 °C at the core before shaping, direct proof 45–60 min at 25 °C, cold proof 45–75 min at 25 °C. |
| `bakeProMin`, `bakePro` | Inapplicable to this bread. |

**Weight.** The mill specifies a 300 g piece for its 40 cm baguette. The current 350 g is a valid size documented by another French mill. The 22-minute timer is therefore indicative for the app’s heavier piece. [Grands Moulins de Paris, p. 2](https://www.grandsmoulinsdeparis.com/media/fiche_technique/46041.pdf#page=2) · [Moulins Dumée, *Tradition en pointage retardé avec levain liquide*](https://moulins-dumee.com/wp-content/uploads/2025/04/TRADITION-LEVAIN.pdf#page=1)

## Pan brioche · `panbrioche`

**Chosen method.** Philippe Gachen, publishing as Chef Philippe, *Brioche Nanterre*. The French professional chef’s illustrated method matches the app’s 350 g Nanterre variant and documents mixing, cold handling, moulding, proof, baking and cooling. The French bakery teachers’ association supplies a final-dough target range. The existing Italian milk-dough variant uses its own cited Molino Pasini method for the Italian instructions. [Chef Philippe, *Brioche Nanterre*](https://www.meilleurduchef.com/fr/recette/brioche-nanterre.html) · [Philippe Gachen, Pays Basque Excellence](https://www.pays-basque-excellence.org/talents/philippe-gachen/) · [Technomitron, *Pâte à Brioche sur Direct*](https://technomitron.aainb.com/recettes-2/viennoiserie/pate-a-brioche/) · [Molino Pasini, *Pan brioche*](https://www.molinopasini.com/it/news/160-pan-brioche)

**`patch`**

```json
{
  "data": {
    "split": 0.2,
    "outHours": 2.5,
    "prefFinal": [0.5, 2.64]
  },
  "texts_it": {
    "mixText": "Per la Nanterre, metti in ciotola lievito, farina, sale, zucchero e uova. Incorda, poi incorpora il burro morbido. Punta a 24 °C, con un massimo di 26 °C. Per l'italiana, mescola latte tiepido, lievito e zucchero, unisci la farina, poi sale, uova e burro a pezzetti.",
    "shape": "Formatura: per la Nanterre, ricava 7 palline da 50 g e mettile appena distanziate, con la chiusura sotto, nello stampo foderato. Per l'italiana, dividi l'impasto e riempi lo stampo da plumcake fino a metà",
    "fridgeShape": "Riposo in frigo: per la Nanterre, dopo 30 min di riposo sgonfia l'impasto, fai una palla e avvolgila bene. Lasciala in frigo almeno 1 ora, anche tutta la notte. Per l'italiana, segui la formatura con il metodo diretto",
    "note": "Per la Nanterre, forma le palline appena tiri fuori l'impasto e falle lievitare nello stampo. Il riferimento è 2 ore a 28 °C. Il tempo fuori frigo del piano è un valore indicativo La Madia.",
    "proofNote": "Per l'italiana, lascia lievitare fino al bordo. Per la Nanterre, il riferimento è 2 ore a 28 °C dopo la formatura a freddo. Con la Nanterre senza frigo o con biga o poolish, il tempo del piano è un valore indicativo La Madia.",
    "preheatText": "Accendi il forno {m} min prima di infornare. È un adattamento La Madia per il forno di casa.",
    "bake": "Per la Nanterre, spennella con uovo sbattuto e un pizzico di sale. Cuoci in ventilato già caldo a 180 °C per 25–30 min e lascia raffreddare nello stampo di legno. Per l'italiana, spennella con uovo e un goccio di latte prima della lievitazione finale. Inforna a 200 °C, abbassa dopo poco a 180 °C e cuoci per circa 30 min. Sforma e cuoci altri 5 min."
  }
}
```

**`provenance`**

| Field or text | Attribution |
|---|---|
| `folds` = `[0, 0, ""]` | **source — Chef Philippe and Molino Pasini:** zero scheduled fold rounds during bulk. Philippe degasses once at the end of bulk, before chilling. The zero interval and empty style encode zero rounds. |
| `split` → `0.2` | **adattamento — based on Chef Philippe:** `30 ÷ (30 + 120) = 0.20`. This transfers the 30-minute bulk and 2-hour warm proof to the app’s no-fridge schedule. Philippe’s published method chills the dough between those stages. The Pasini variant gives about 20 min before moulding and a rise-to-the-rim cue, so there is no timed Pasini ratio. |
| `outHours` → `2.5` | **adattamento — based on Chef Philippe:** shape immediately from the fridge, then proof 2 h at 28 °C. The app’s temperature model gives `2 × 2^((28−24)/10) = 2.64 h` at 24 °C, rounded to the nearest half hour for the fridge default. This is a planning estimate that includes shaping at the start. |
| `prefFinal` → `[0.5, 2.64]` | **adattamento — based on Chef Philippe:** `30 ÷ 60 = 0.5 h` bulk and the same model conversion gives `2.64 h` proof at the 24 °C reference. This transfers the direct-yeast timings to the optional preferment schedule. |
| `tDough` = `24` | **source — Technomitron:** final dough 23–25 °C, with `(23 + 25) ÷ 2 = 24 °C`. **Source — Chef Philippe:** 26 °C is a ceiling during kneading, as stated in `mixText`. The 24 °C target is the shared setting. |
| `preheat` = `20` | **adattamento:** existing home-oven allowance. Philippe calls for a preheated oven and gives its temperature. `{m}` displays 20 min. |
| `bakeMin` = `35` for the base and Italian variant, `28` for Nanterre | **source — Molino Pasini:** about `30 + 5 = 35 min` for the existing Italian timer. The source leaves the initial hot stage as *dopo poco*. **Source — Chef Philippe:** 25–30 min, with `(25 + 30) ÷ 2 = 27.5`, rounded to the existing 28 min for Nanterre. |
| `bake` | **source — Chef Philippe:** 180 °C fan, 25–30 min. **Source — Molino Pasini:** 200 °C at loading, lower to 180 °C after a short time, about 30 min and then another 5 min out of the mould. |
| `shape`, `fridgeShape`, `note`, `proofNote` | **source — Chef Philippe:** seven 50 g balls, `7 × 50 = 350 g` per loaf, 30 min before degassing and chilling, at least 1 h in the fridge or overnight, and 2 h proof at 28 °C. **Source — Molino Pasini:** fill the plumcake mould halfway and proof to the rim. |
| `bakeProMin`, `bakePro` | Inapplicable to this bread. |

**App behavior.** The variant already selects the correct bake timer. The engine shares `split` and `prefFinal` across both variants, so the proposed defaults follow Nanterre and the Italian instructions give Pasini’s visual proof cue. The engine also applies its generic 15–20 °C reduction when the fan-oven option is selected. Philippe’s 180 °C is already a fan setting, and the proposed bake text states that directly. [App variant and planner inputs](web/app.js:856) · [Engine bake text](web/engine.js:799)

## Pan carré · `pancarre`

**Chosen method.** L’atelier des Chefs, *Pain de mie ouvert*, with the same French culinary school’s *Pain de mie fermé* for the lidded form. The two sheets publish the same dough formula, mixing sequence, dough temperature, rise times and deck bake. They specify the different shaping and mould handling for each form. [*Pain de mie ouvert*](https://www.atelierdeschefs.fr/recettes/32511/pain-de-mie-ouvert/) · [*Pain de mie fermé*](https://www.atelierdeschefs.fr/recettes/32510/pain-de-mie-ferme/)

**`patch`**

```json
{
  "data": {
    "folds": [0, 0, ""],
    "split": 0.142857,
    "prefFinal": [0.25, 1.5],
    "bakeMin": 25
  },
  "texts_it": {
    "mixText": "Impasta tutti gli ingredienti tranne il burro. Aggiungi il burro e continua a impastare fino a ottenere una pasta liscia. Punta a 23 °C a fine impasto.",
    "shape": "Formatura: lascia distendere l'impasto per 50 min prima di formare. Ungi lo stampo. Senza coperchio, forma 3 palline uguali. Con il coperchio, forma un filone corto",
    "wLabel": "Impasto per stampo (riferimento per 1,5 L: 720 g senza coperchio, 740 g con coperchio)",
    "proofNote": "Con il diretto, fai lievitare nello stampo per 90 min. Con biga o poolish, il tempo del piano è un valore indicativo La Madia.",
    "note": "Se usi il frigo, lascia riprendere la lievitazione nello stampo prima di cuocere. Il tempo fuori frigo è un valore indicativo La Madia.",
    "preheatText": "Accendi il forno {m} min prima di infornare. È un adattamento La Madia per il forno di casa.",
    "bake": "Scalda il forno statico a 190 °C e cuoci per circa 25 min senza vapore. Nello stampo aperto, spennella con uovo prima di infornare. Nello stampo chiuso, metti il coperchio appena prima di infornare. Sforma e lascia raffreddare su una griglia. È un adattamento La Madia per il forno di casa."
  }
}
```

**`provenance`**

| Field or text | Attribution |
|---|---|
| `folds` → `[0, 0, ""]` | **source — L’atelier des Chefs:** both sheets go from 15 min bulk to bench rest and shaping, with zero fold rounds specified. Zero rounds are explicit in the patch so a hydration adjustment cannot trigger the engine’s automatic folds. |
| `split` → `0.142857` | **source — L’atelier des Chefs:** 15 min bulk and 90 min proof. `15 ÷ (15 + 90) = 0.142857…`. The 50-minute bench rest is separate. |
| `outHours` = `2` | **adattamento:** existing fridge allowance. Both school sheets use a direct dough with a 90-minute proof. The app’s 120-minute allowance gives an extra 30 min as an indicative starting point for cold dough. |
| `prefFinal` → `[0.25, 1.5]` | **adattamento — based on L’atelier des Chefs:** `15 ÷ 60 = 0.25 h` bulk and `90 ÷ 60 = 1.5 h` proof. These direct-dough durations are used as planning estimates at the app’s 24 °C preferment reference. |
| `tDough` = `23` | **source — L’atelier des Chefs:** final dough 23 °C in both sheets, also stated in `mixText`. |
| `preheat` = `30` | **adattamento:** existing home-oven allowance. `{m}` displays 30 min. |
| `bakeMin` → `25` and `bake` | **source — L’atelier des Chefs:** 190 °C on the deck, 25 min and no steam in both versions, with egg wash for the open mould. **adattamento:** use those settings in a static home oven at the stated mould loads. |
| `shape`, `proofNote`, `wLabel` | **source — L’atelier des Chefs:** 50 min bench rest and 90 min proof in both sheets. Open mould: three balls at `240 × 3 = 720 g`. Lidded mould: one 740 g short loaf. Both specify a 1.5 L mould. |
| `bakeProMin`, `bakePro` | Inapplicable to this bread. |

**Formula and load.** The school’s sheets use `8 ÷ 400 = 2%` salt and `32 ÷ 400 = 8%` sugar. The app’s 1.8% salt and 4% sugar have support in the audited French references, so the patch uses the school’s process with the current app formula. The 700 g batch default is close to the school’s 720 g open loaf. The old 900 g lidded suggestion has a different load from the school’s 740 g bake, so the mould label now gives the published reference loads. [L’atelier des Chefs, open method](https://www.atelierdeschefs.fr/recettes/32511/pain-de-mie-ouvert/) · [Technomitron, *Pain de Mie*](https://technomitron.aainb.com/recettes-2/pains-speciaux/pain-de-mie/)

The current planner assigns a fixed 15-minute shaping slot and a fixed one-hour rest before refrigeration. The proposed texts carry the published bench rests and Nanterre’s 30-minute pre-fridge rest, while the generated timestamps still use those engine defaults. Each recipe has an authoritative local method, so the *ricetta La Madia* fallback is unnecessary. No files were edited. [Engine timing constants](web/engine.js:289)