// PDF: a small A4 text-only PDF writer (Helvetica, WinAnsi encoding) made on the device, so
// recipes can be downloaded without a server. Used for one recipe and for everything.


export const PDF = {};

export function init() {
  // Helvetica / Helvetica-Bold widths (1/1000 em) for ASCII 32..126, from the standard AFM files.
  const W_R = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  const W_B = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
  // Unicode -> WinAnsi (cp1252) for the characters outside Latin-1 that the app uses.
  const CP = { '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, 'Œ': 0x8C, 'œ': 0x9C, 'Š': 0x8A, 'š': 0x9A, 'Ÿ': 0x9F, 'ž': 0x9E, 'Ž': 0x8E };
  const SUB = { '−': '-', '★': '*', '☆': '', '✓': '', '⚠': '!', '›': '>', '‹': '<', '→': '->', '≈': '~', '×': 'x', '\u202f': ' ', '\u2009': ' ', '\u2007': ' ' };
  function bytes(s) {
    const out = [];
    for (let ch of String(s).normalize('NFC')) {
      if (ch in SUB) ch = SUB[ch];
      for (const c of ch) {
        const u = c.codePointAt(0);
        if (u >= 32 && u < 127) out.push(u);
        else if (CP[c]) out.push(CP[c]);
        else if (u >= 0xA0 && u <= 0xFF) out.push(u);
        else if (u === 10 || u === 9) out.push(32);
        else {
          const base = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
          const b = base.codePointAt(0);
          out.push(b >= 32 && b < 127 ? b : 63);
        }
      }
    }
    return out;
  }
  const latin = (b) => String.fromCharCode(b).normalize('NFD').replace(/[\u0300-\u036f]/g, '').charCodeAt(0);
  function width(bs, size, bold) {
    const W = bold ? W_B : W_R;
    let w = 0;
    for (const b of bs) { const a = b < 127 ? b : latin(b); w += a >= 32 && a < 127 ? W[a - 32] : 556; }
    return (w * size) / 1000;
  }
  const lit = (bs) => '(' + bs.map((b) => b === 40 || b === 41 || b === 92 ? '\\' + String.fromCharCode(b) : b < 32 || b > 126 ? '\\' + b.toString(8).padStart(3, '0') : String.fromCharCode(b)).join('') + ')';

  const PW = 595.28, PH = 841.89, M = 50, BOTTOM = 60;
  function doc(footer) {
    const pages = [];
    let ops = null, y = 0;
    const page = () => { ops = []; pages.push(ops); y = PH - M; };
    page();
    const need = (h) => { if (y - h < BOTTOM) page(); };
    const color = (c) => c === 'muted' ? '0.42 0.45 0.48 rg' : c === 'accent' ? '0.88 0.29 0.2 rg' : '0.09 0.13 0.17 rg';
    const put = (x, yy, bs, size, bold, c) => ops.push(`BT ${color(c)} /${bold ? 'F2' : 'F1'} ${size} Tf ${x.toFixed(2)} ${yy.toFixed(2)} Td ${lit(bs)} Tj ET`);
    function wrap(text, size, bold, maxW) {
      const lines = [];
      for (const para of String(text).split('\n')) {
        let cur = [];
        for (const word of para.split(/ +/)) {
          const cand = cur.length ? cur.concat([32], bytes(word)) : bytes(word);
          if (cur.length && width(cand, size, bold) > maxW) { lines.push(cur); cur = bytes(word); } else cur = cand;
        }
        lines.push(cur);
      }
      return lines;
    }
    const api = {
      text(text, { size = 11, bold = false, color: c, indent = 0, gap = 3, keep = 0 } = {}) {
        const lh = size * 1.3, lines = wrap(text, size, bold, PW - 2 * M - indent);
        need(Math.min(lines.length, 2) * lh + keep);
        for (const l of lines) { need(lh); y -= size; put(M + indent, y, l, size, bold, c); y -= lh - size; }
        y -= gap; return api;
      },
      title(text) { return api.text(text, { size: 20, bold: true, gap: 4 }); },
      h2(text) { y -= 8; return api.text(text, { size: 14, bold: true, gap: 4, keep: 40 }); },
      h3(text) { y -= 4; return api.text(text, { size: 12, bold: true, gap: 2, keep: 30 }); },
      // Two columns: label on the left (wrapped), value right-aligned.
      row(label, value, { bold = false, size = 11 } = {}) {
        const vb = bytes(value), vw = width(vb, size, bold), lines = wrap(label, size, bold, PW - 2 * M - vw - 16), lh = size * 1.35;
        need(lines.length * lh);
        lines.forEach((l, i) => { y -= size; put(M, y, l, size, bold); if (i === 0) put(PW - M - vw, y, vb, size, bold); y -= lh - size; });
        return api;
      },
      // Time column + title + text, for the schedule.
      step(when, title, text) {
        const tw = 92, size = 11;
        const tl = wrap(title, size, true, PW - 2 * M - tw), xl = text ? wrap(text, 10, false, PW - 2 * M - tw) : [];
        need(tl.length * 14 + Math.min(xl.length, 2) * 13);
        y -= size; put(M, y, bytes(when), size, true, 'accent');
        tl.forEach((l, i) => { if (i) y -= 14; put(M + tw, y, l, size, true); });
        y -= 3;
        for (const l of xl) { need(13); y -= 10; put(M + tw, y, l, 10, false, 'muted'); y -= 3; }
        y -= 6; return api;
      },
      rule() { need(14); y -= 6; ops.push(`0.85 0.87 0.88 RG 0.6 w ${M} ${y.toFixed(2)} m ${PW - M} ${y.toFixed(2)} l S`); y -= 10; return api; },
      space(h = 10) { y -= h; return api; },
      newPage() { page(); return api; },
      blob() {
        const objs = [];
        const add = (s) => { objs.push(s); return objs.length; };
        const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
        const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
        const pagesId = objs.length + 1; objs.push(null);
        const kids = [];
        pages.forEach((o, i) => {
          const foot = bytes(`${footer || 'La Madia'} · ${i + 1}/${pages.length}`);
          const body = o.concat([`BT 0.42 0.45 0.48 rg /F1 9 Tf ${M} 32 Td ${lit(foot)} Tj ET`]).join('\n');
          const c = add(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`);
          kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${c} 0 R >>`));
        });
        objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map((k) => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
        const cat = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
        let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
        const off = [];
        objs.forEach((s, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${s}\nendobj\n`; });
        const xref = out.length;
        out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map((n) => String(n).padStart(10, '0') + ' 00000 n \n').join('');
        out += `trailer\n<< /Size ${objs.length + 1} /Root ${cat} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
        const u8 = new Uint8Array(out.length);
        for (let i = 0; i < out.length; i++) u8[i] = out.charCodeAt(i) & 255;
        return new Blob([u8], { type: 'application/pdf' });
      },
    };
    return api;
  }

  // One dough (a plan, a saved recipe or a diary run) on the document.
  // d = { title, sub: [lines], sections: [{ title, rows: [{ name, g, pct }], total, note }], steps: [{ when, title, text }], notes }
  function dough(D, d, f) {
    D.title(d.title);
    for (const s of d.sub || []) if (s) D.text(s, { size: 10, color: 'muted', gap: 1 });
    D.space(4);
    for (const s of d.sections || []) {
      if (s.title) D.h3(s.title); else D.space(4);
      for (const x of s.rows) D.row(x.name, (x.pct != null ? f.pct(x.pct) + '   ' : '') + f.g(x.g));
      if (s.total) D.row(f.total, f.g(s.total), { bold: true });
      if (s.note) D.text(s.note, { size: 9.5, color: 'muted' });
    }
    if (d.steps && d.steps.length) {
      D.h2(f.schedule);
      for (const s of d.steps) D.step(s.when, s.title, s.text);
    }
    if (d.notes) { D.h2(f.notes); D.text(d.notes); }
  }

  async function save(blob, name) {
    const file = new File([blob], name, { type: blob.type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: name }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  const fileName = (s) => (String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 60) || 'la-madia') + '.pdf';

  Object.assign(PDF, { ready: true, doc, dough, save, fileName });
}
