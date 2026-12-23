// Days and times in words ("oggi alle 18:30") and for date fields.
import { I18N, T } from '../i18n.js';
import { hm } from '../format.js';

export function dayName(ms) {
  const a = new Date(ms), n = new Date();
  const d = Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5);
  if (d === 0) return T('oggi');
  if (d === 1) return T('domani');
  if (d === -1) return T('ieri');
  if (d === 2) return T('dopodomani');
  return a.toLocaleDateString(I18N.locale, { weekday: 'long', day: 'numeric' });
}
export const when = (ms) => T('{d} alle {h}', { d: dayName(ms), h: hm(ms) });
export const toLocal = (ms) => {
  const d = new Date(ms), z = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`;
};
