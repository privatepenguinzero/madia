// Builds the published site into dist/.
//   node scripts/build.mjs            production build
//   node scripts/build.mjs --dev      no minification, no service worker
//   node scripts/build.mjs --serve    rebuild on every change and serve dist/ on http://localhost:8000
// Every address in it is relative, so it works at any path (GitHub Pages serves it under /madia/).
// Code: web/src/main.js bundled by esbuild into hashed files under dist/assets/. Languages are separate unhashed files
// (dist/assets/lang/<code>.js), fetched only for the language in use. The pages get the hashed names,
// the service worker gets the list of files to keep offline.
import * as esbuild from 'esbuild';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WEB = path.join(ROOT, 'web'), OUT = path.join(ROOT, 'dist');
const args = new Set(process.argv.slice(2));
const dev = args.has('--dev'), serve = args.has('--serve');
const version = /v: '([^']+)'/.exec(fs.readFileSync(path.join(WEB, 'src/version.js'), 'utf8'))[1];
const date = new Date().toISOString().slice(0, 10);
const LANGS = ['en', 'fr', 'de', 'es'];
// Files served as they are (pages are rewritten below).
const STATIC = ['manifest.webmanifest', 'favicon.svg', 'icon.svg', 'icon-maskable.svg', 'icon-monochrome.svg', 'mark.svg',
  'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'icon-monochrome-512.png', 'legal.css', '404.html'];
const PAGES = ['index.html', 'privacy.html', 'termini.html'];


const options = {
  absWorkingDir: ROOT,
  entryPoints: { main: 'web/src/main.js', style: 'web/style.css' },
  outdir: 'dist/assets',
  bundle: true, splitting: true, format: 'esm',
  entryNames: '[name]-[hash]', chunkNames: 'chunks/[name]-[hash]', assetNames: 'media/[name]-[hash]',
  loader: { '.woff2': 'file' },
  target: ['es2022', 'safari15.4', 'chrome100', 'firefox100'],
  minify: !dev, sourcemap: true, metafile: true, logLevel: 'warning',
  define: { __PROD__: String(!dev), __BUILD_DATE__: JSON.stringify(date) },
  plugins: [{ name: 'after', setup(b) { b.onEnd((r) => { if (!r.errors.length) finish(r.metafile); }); } }],
};

function finish(meta) {
  const outs = Object.entries(meta.outputs);
  const entry = (name) => outs.find(([, o]) => o.entryPoint && o.entryPoint.endsWith(name))[0].replace(/^dist\//, '');
  const main = entry('web/src/main.js'), css = entry('web/style.css');
  // Chunks a page needs at start: static imports of the entry, followed through.
  const startup = (file) => {
    const seen = new Set(); const walk = (f) => { if (seen.has(f)) return; seen.add(f); for (const i of meta.outputs['dist/' + f].imports) if (i.kind === 'import-statement' && !i.external) walk(i.path.replace(/^dist\//, '')); };
    walk(file);
    // start.js is imported right after the language: it belongs to the start-up too.
    for (const i of meta.outputs['dist/' + file].imports) if (i.kind === 'dynamic-import' && /start-/.test(i.path)) walk(i.path.replace(/^dist\//, ''));
    return [...seen];
  };
  const mainFiles = startup(main);
  const fonts = outs.filter(([f]) => f.endsWith('.woff2')).map(([f]) => f.replace(/^dist\//, ''));

  // Languages: each one minified on its own.
  fs.mkdirSync(path.join(OUT, 'assets/lang'), { recursive: true });
  for (const l of LANGS) {
    const src = fs.readFileSync(path.join(WEB, `src/lang/${l}.js`), 'utf8');
    fs.writeFileSync(path.join(OUT, `assets/lang/${l}.js`), dev ? src : esbuild.transformSync(src, { minify: true, format: 'esm' }).code);
  }
  for (const f of STATIC) fs.copyFileSync(path.join(WEB, f), path.join(OUT, f));
  // Pages: hashed names, plus modulepreload for the start-up chunks so they download in parallel.
  const preload = (files) => files.slice(1).map((f) => `<link rel="modulepreload" href="${f}">`).join('\n');
  for (const p of PAGES) {
    let h = fs.readFileSync(path.join(WEB, p), 'utf8');
    h = h.replace('<link rel="stylesheet" href="style.css">', `<link rel="stylesheet" href="${css}">`)
      .replace('<script type="module" src="src/main.js"></script>', `${preload(mainFiles)}\n<script type="module" src="${main}"></script>`);
    // Content Security Policy, in the page because GitHub Pages cannot send headers: scripts and data only
    // from this site (plus the page's own inline scripts by hash), so markup that ever slipped into the
    // page could not run a script, nor send anything out.
    const inline = [...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${crypto.createHash('sha256').update(m[1]).digest('base64')}'`);
    const csp = ["default-src 'self'", ["script-src 'self'", ...inline].join(' '), "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:",
      "object-src 'none'", "base-uri 'self'", "form-action 'self'"].join('; ');
    h = h.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${csp}">\n<meta name="referrer" content="strict-origin-when-cross-origin">`);
    fs.writeFileSync(path.join(OUT, p), h);
  }
  // Service worker: the version names its cache; these files are kept offline from the first visit.
  const precache = ['./', 'index.html', css, ...mainFiles, ...fonts, 'manifest.webmanifest', 'favicon.svg', 'icon.svg', 'mark.svg',
    'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'icon-monochrome-512.png', 'privacy.html', 'termini.html', 'legal.css'];
  const sw = fs.readFileSync(path.join(WEB, 'sw.js'), 'utf8').replace("'__VERSION__'", JSON.stringify(version)).replace("['__PRECACHE__']", JSON.stringify(precache));
  if (dev) { try { fs.rmSync(path.join(OUT, 'sw.js')); } catch {} } else fs.writeFileSync(path.join(OUT, 'sw.js'), sw);
  fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
  const kb = (f) => Math.round(fs.statSync(path.join(OUT, f)).size / 1024);
  console.log(`built dist/ v${version} ${date}${dev ? ' (dev)' : ''}: start-up JS ${mainFiles.reduce((a, f) => a + kb(f), 0)} KB in ${mainFiles.length} files, CSS ${kb(css)} KB`);
}

fs.rmSync(OUT, { recursive: true, force: true });
if (serve) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: OUT, port: 8000 });
  console.log(`serving dist/ on http://localhost:${port}`);
} else {
  await esbuild.build(options);
}
