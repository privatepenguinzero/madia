// La Madia: entry point. The language comes first (several modules translate their labels as they
// load), then start.js brings in every module and starts them in order.
import { loadLang } from './i18n.js';

// Only the chosen language is downloaded (Italian needs nothing).
await loadLang();
(await import('./start.js')).start();
