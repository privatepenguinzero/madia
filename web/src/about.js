// "Perché La Madia": what a madia is, where the word comes from, how it was used and why the app has
// its name. One text per language (long prose reads better whole than split into T() keys).
// Every fact comes from the sources listed at the end (dictionaries, CNR, museum records).
import { I18N } from './i18n.js';

export function init() {
  const SRC = [
    ['Treccani, Vocabolario: «màdia¹»', 'https://www.treccani.it/vocabolario/madia1/'],
    ['Treccani, Vocabolario: «radimàdia»', 'https://www.treccani.it/vocabolario/radimadia/'],
    ['De Mauro, Dizionario italiano: «madia»', 'https://dizionario.internazionale.it/parola/madia'],
    ['CNR, Tesoro della Lingua Italiana delle Origini (documento senese del 1221)', 'https://iris.cnr.it/retrieve/9d9ad2ad-58c9-46a1-a85b-039400040cb1/prod_260099-doc_70780.pdf#page=63'],
    ['Regione Umbria, La casa contadina (Garavelle)', 'https://www.regione.umbria.it/documents/18/18607360/CASA%2BCONTADINA-italiano.pdf/39e0c06e-c465-4227-8100-ab5d509cb0d9?version=1.0#page=2'],
    ['Museo della Vita Contadina in Romagna: grano e pane', 'https://www.vitacontadina.ra.it/approfondimenti/grano-e-pane/'],
    ['Museo Demoantropologico di Leonessa: il pane', 'https://www.museum-eu.it/index.php/products-k2/categories/alimenti/item/11-pane'],
    ['Museo Demoantropologico di Leonessa: forno e cottura', 'https://www.museum-eu.it/index.php/products-k2/categories/alimenti/item/13-cottura'],
    ['Lombardia Beni Culturali: madia di Schilpario', 'https://www.lombardiabeniculturali.it/beni-etnoantropologici/schede/y3010-00248/'],
    ['Regione Siciliana, Casa Museo Antonino Uccello: la madia (maidda)', 'https://www2.regione.sicilia.it/beniculturali/casamuseouccello/stampa.asp?id_news=857'],
    ['Università del Salento: inventario di Parabita del 1840 («mattera»)', 'https://iris.unisalento.it/retrieve/4a32917f-51ca-4f94-b392-cc4a93c43d1c/26116-140718-1-PB.pdf#page=9'],
    ['Università di Milano: il vocabolario di Cherubini («panèra»)', 'https://air.unimi.it/retrieve/dfa8b9a1-4887-748b-e053-3a05fe0a3a96/14%20-%20Mario%20Piotti.pdf#page=19'],
  ];
  // [heading, paragraph] pairs; the first entry has no heading.
  const TEXT = {
    it: {
      sources: 'Fonti',
      parts: [
        ['', 'Per secoli, nelle case di campagna italiane, il pane è nato in un mobile: la madia. Una cassa di legno rettangolare con il coperchio a cerniera, dove si impastava, si lasciava lievitare l\'impasto e si conservavano farina, pane e lievito.'],
        ['Da dove viene la parola', 'Madia viene dal latino magida, che a sua volta viene dal greco magís, «pane, madia», parola vicina al verbo mássō, «impastare». In italiano è antichissima: «una madia» compare già in un documento senese del 1221.'],
        ['Tanti nomi, lo stesso mobile', 'C\'era in quasi ogni casa e ogni zona le dava il suo nome: maidda in Sicilia, màttera o mattra nel Salento, panèra nel Cremonese e nella Bergamasca, arca in alcune zone dell\'Umbria.'],
        ['Come si usava', 'La sera prima si setacciava la farina. Nella madia si preparava il lievito con una parte della farina, si richiudeva e il composto lievitava fino al mattino; poi si impastava lì dentro, nella madia stessa. La pasta rimasta attaccata al legno si raschiava via con un raschietto apposito, il «radimadia» o rasiera.'],
        ['Il lievito per la volta dopo', 'Un pezzetto dell\'impasto si teneva da parte: chiuso in una scodella dentro la madia, aspettava qualche giorno e diventava il lievito della cottura seguente. È lo stesso gesto di chi oggi rinfresca il lievito madre.'],
        ['Il pane della settimana', 'Il pane si faceva una volta alla settimana, in certi paesi ogni quindici giorni, e doveva bastare fino alla volta successiva. Spesso si cuoceva nel forno del paese, che serviva molte famiglie.'],
        ['E poi', 'Dal dopoguerra il pane si è comprato sempre più spesso dal fornaio e, poco a poco, i forni di paese si sono spenti. Le madie sono rimaste nelle case come mobili: ancora oggi «madia» vuol dire anche credenza.'],
        ['Perché l\'app si chiama così', 'La Madia fa, in piccolo, lo stesso lavoro: tiene insieme farina, acqua, lievito e tempo, e ti dice quando impastare perché l\'impasto sia pronto all\'ora giusta. Le ricette vengono da disciplinari, consorzi e maestri fornai.'],
      ],
    },
    en: {
      sources: 'Sources',
      parts: [
        ['', 'For centuries, in Italian country homes, bread was born in a piece of furniture: the madia. A rectangular wooden chest with a hinged lid, where dough was kneaded and left to rise, and where flour, bread and leaven were kept.'],
        ['Where the word comes from', 'Madia comes from Latin magida, which in turn comes from Greek magís, "bread, kneading trough", a word close to the verb mássō, "to knead". It is very old in Italian: "una madia" already appears in a document from Siena dated 1221.'],
        ['Many names, one piece of furniture', 'Almost every house had one, and every area gave it its own name: maidda in Sicily, màttera or mattra in Salento, panèra around Cremona and Bergamo, arca in parts of Umbria.'],
        ['How it was used', 'The evening before, the flour was sifted. In the madia the leaven was prepared with part of the flour, the chest was closed and the mixture rose until morning; then the dough was kneaded right there, inside the madia. Dough stuck to the wood was scraped off with a special scraper, the "radimadia" or rasiera.'],
        ['Leaven for next time', 'A small piece of the dough was set aside: kept in a bowl inside the madia, it waited a few days and became the leaven for the next bake. It is the same gesture as feeding a sourdough starter today.'],
        ['Bread for the week', 'Bread was made once a week, in some villages every fortnight, and had to last until the next time. It was often baked in the village oven, which served many families.'],
        ['And then', 'After the war bread was more and more often bought from the baker, and one by one the village ovens went cold. The madie stayed in homes as furniture: in Italian, "madia" still also means a sideboard.'],
        ['Why the app has this name', 'La Madia does the same job on a small scale: it brings together flour, water, yeast and time, and tells you when to start so that your dough is ready at the right hour. Its recipes come from official specifications, consortia and master bakers.'],
      ],
    },
    fr: {
      sources: 'Sources',
      parts: [
        ['', 'Pendant des siècles, dans les maisons de campagne italiennes, le pain naissait dans un meuble : la madia, le pétrin. Un coffre en bois rectangulaire au couvercle à charnière, où l\'on pétrissait, où la pâte levait et où l\'on gardait la farine, le pain et le levain.'],
        ['D\'où vient le mot', 'Madia vient du latin magida, lui-même tiré du grec magís, « pain, pétrin », un mot proche du verbe mássō, « pétrir ». C\'est la même famille que le français « maie ». En italien, le mot est très ancien : « una madia » figure déjà dans un document siennois de 1221.'],
        ['Beaucoup de noms, un seul meuble', 'Presque chaque maison en avait une, et chaque région lui donnait son nom : maidda en Sicile, màttera ou mattra dans le Salento, panèra autour de Crémone et de Bergame, arca dans certaines zones de l\'Ombrie.'],
        ['Comment on s\'en servait', 'La veille au soir, on tamisait la farine. Dans la madia, on préparait le levain avec une partie de la farine, on refermait et le mélange levait jusqu\'au matin ; puis on pétrissait là, dans la madia même. La pâte restée collée au bois se raclait avec un racloir prévu pour cela, le « radimadia » ou rasiera.'],
        ['Le levain pour la fois suivante', 'On mettait de côté un petit morceau de pâte : gardé dans un bol à l\'intérieur de la madia, il attendait quelques jours et devenait le levain de la cuisson suivante. C\'est le même geste que rafraîchir son levain aujourd\'hui.'],
        ['Le pain de la semaine', 'On faisait le pain une fois par semaine, dans certains villages tous les quinze jours, et il devait durer jusqu\'à la fois suivante. On le cuisait souvent au four du village, qui servait à de nombreuses familles.'],
        ['Et ensuite', 'Après la guerre, on a acheté de plus en plus souvent le pain chez le boulanger et, peu à peu, les fours de village se sont éteints. Les madie sont restées dans les maisons comme meubles : en italien, « madia » désigne encore aussi un buffet.'],
        ['Pourquoi l\'appli porte ce nom', 'La Madia fait le même travail, en petit : elle réunit farine, eau, levure et temps, et te dit quand commencer pour que ta pâte soit prête à la bonne heure. Ses recettes viennent de cahiers des charges officiels, de consortiums et de maîtres boulangers.'],
      ],
    },
    de: {
      sources: 'Quellen',
      parts: [
        ['', 'Jahrhundertelang entstand das Brot in italienischen Bauernhäusern in einem Möbelstück: der Madia, dem Backtrog. Eine rechteckige Holztruhe mit Klappdeckel, in der man knetete, den Teig gehen ließ und Mehl, Brot und Sauerteig aufbewahrte.'],
        ['Woher das Wort kommt', 'Madia kommt vom lateinischen magida, das wiederum aus dem griechischen magís stammt, „Brot, Backtrog“, verwandt mit dem Verb mássō, „kneten“. Im Italienischen ist das Wort sehr alt: „una madia“ steht schon in einer Urkunde aus Siena von 1221.'],
        ['Viele Namen, ein Möbel', 'Fast jedes Haus hatte eine, und jede Gegend gab ihr einen eigenen Namen: maidda auf Sizilien, màttera oder mattra im Salento, panèra um Cremona und Bergamo, arca in Teilen Umbriens.'],
        ['Wie man sie benutzte', 'Am Abend vorher wurde das Mehl gesiebt. In der Madia setzte man den Sauerteig mit einem Teil des Mehls an, schloss sie, und die Mischung ging bis zum Morgen; dann wurde direkt darin geknetet, in der Madia selbst. Teigreste am Holz kratzte man mit einem eigenen Schaber ab, dem „radimadia“ oder rasiera.'],
        ['Sauerteig fürs nächste Mal', 'Ein Stück Teig legte man beiseite: In einer Schüssel in der Madia wartete es ein paar Tage und wurde zum Triebmittel für das nächste Backen. Es ist dieselbe Geste wie heute das Auffrischen des Sauerteigs.'],
        ['Brot für die Woche', 'Brot wurde einmal pro Woche gebacken, in manchen Dörfern alle vierzehn Tage, und musste bis zum nächsten Mal reichen. Oft buk man es im Dorfofen, den viele Familien gemeinsam nutzten.'],
        ['Und dann', 'Nach dem Krieg kaufte man das Brot immer öfter beim Bäcker, und nach und nach erloschen die Dorföfen. Die Madie blieben als Möbel in den Häusern: Auf Italienisch heißt „madia“ bis heute auch Anrichte.'],
        ['Warum die App so heißt', 'La Madia macht im Kleinen dieselbe Arbeit: Sie bringt Mehl, Wasser, Hefe und Zeit zusammen und sagt dir, wann du anfangen musst, damit dein Teig zur richtigen Stunde fertig ist. Ihre Rezepte stammen aus offiziellen Produktvorschriften, von Konsortien und Bäckermeistern.'],
      ],
    },
    es: {
      sources: 'Fuentes',
      parts: [
        ['', 'Durante siglos, en las casas de campo italianas, el pan nacía en un mueble: la madia, la artesa. Un arcón de madera rectangular con tapa de bisagra, donde se amasaba, se dejaba subir la masa y se guardaban la harina, el pan y la levadura.'],
        ['De dónde viene la palabra', 'Madia viene del latín magida, que a su vez viene del griego magís, «pan, artesa», palabra cercana al verbo mássō, «amasar». En italiano es antiquísima: «una madia» aparece ya en un documento de Siena de 1221.'],
        ['Muchos nombres, un solo mueble', 'Había una en casi todas las casas y cada zona le daba su nombre: maidda en Sicilia, màttera o mattra en el Salento, panèra en torno a Cremona y Bérgamo, arca en algunas zonas de Umbría.'],
        ['Cómo se usaba', 'La noche anterior se tamizaba la harina. En la madia se preparaba la levadura con una parte de la harina, se cerraba y la mezcla subía hasta la mañana; luego se amasaba allí mismo, dentro de la madia. La masa pegada a la madera se raspaba con un rascador hecho para ello, el «radimadia» o rasiera.'],
        ['La levadura para la próxima vez', 'Se apartaba un trocito de masa: guardado en un cuenco dentro de la madia, esperaba unos días y se convertía en la levadura de la siguiente hornada. Es el mismo gesto de quien hoy refresca su masa madre.'],
        ['El pan de la semana', 'El pan se hacía una vez a la semana, en algunos pueblos cada quince días, y tenía que durar hasta la vez siguiente. A menudo se cocía en el horno del pueblo, que servía a muchas familias.'],
        ['Y después', 'Tras la guerra el pan se compró cada vez más en la panadería y, poco a poco, los hornos de pueblo se apagaron. Las madie se quedaron en las casas como muebles: en italiano, «madia» todavía significa también aparador.'],
        ['Por qué la app se llama así', 'La Madia hace, en pequeño, el mismo trabajo: reúne harina, agua, levadura y tiempo, y te dice cuándo empezar para que la masa esté lista a la hora justa. Sus recetas vienen de pliegos de condiciones oficiales, consorcios y maestros panaderos.'],
      ],
    },
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function render() {
    const box = document.getElementById('aboutBody'); if (!box) return;
    const L = TEXT[(I18N.lang) || 'it'] || TEXT.it;
    box.innerHTML = L.parts.map(([h, p]) => (h ? `<h3>${esc(h)}</h3>` : '') + `<p>${esc(p)}</p>`).join('')
      + `<details class="about-src"><summary>${esc(L.sources)}</summary><ul>${SRC.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul></details>`;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render); else render();
}
