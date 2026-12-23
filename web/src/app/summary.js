// Orari as a timeline: each step is a fold with its time, a dot on the rail, the title and one
// short line; the engine's full text opens on tap. No imports, so node tests can load it.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// First sentence of the text (a full stop followed by a space or the end, not "2.5"),
// cut at a space with an ellipsis past max characters.
export function stepSummary(text, max = 90) {
  const t = String(text ?? '').trim();
  if (!t) return '';
  const m = t.match(/^.*?[.!?](?=\s|$)/s);
  const first = (m ? m[0] : t).replace(/\s+/g, ' ');
  if (first.length <= max) return first;
  const cut = first.slice(0, max), sp = cut.lastIndexOf(' ');
  return (sp > 0 ? cut.slice(0, sp) : cut).replace(/[\s,;:]+$/, '') + '…';
}

// One step. time: already formatted; line: what the closed step shows under the title (the summary,
// or "fatto alle 10:15"); how: the translated "Come si fa"; badge: html of the badge, or ''.
export function stepHtml({ time, title, text, line, how, badge = '', cls = '', open = false, done = false }) {
  return `<details class="step${cls}"${open ? ' open' : ''}><summary><span class="when">${esc(time)}</span><span class="rail" aria-hidden="true"></span>`
    + `<span class="sb"><b>${done ? '✓ ' : ''}${esc(title)}${badge}</b><span class="one">${esc(line ?? stepSummary(text))}</span>`
    + `${text ? `<span class="how">${esc(how)}</span>` : ''}</span></summary>`
    + `${text ? `<div class="sbody"><p>${esc(text)}</p></div>` : ''}</details>`;
}
