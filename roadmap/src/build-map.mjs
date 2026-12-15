// Builds index.html for the libser transit-map roadmap (C x serialization). Run: node src/build-map.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const SRC = dirname(fileURLToPath(import.meta.url));
const ROOT = join(SRC, '..');
const DATA = (await import(pathToFileURL(join(SRC, 'data', 'index.mjs')).href)).default;
const { meta, lines, phases, docs, projects } = DATA;
const NOTE = (s) => s;

// ---------- validation: refuse to write a broken map, warn about thin stations
const errs = [], warns = [];
const docKeys = new Set(docs.map(d => d[0]));
const nums = new Set();
const TIERS = new Set(['drill', 'warm', 'deep', 'brutal']);
const TYPES = new Set(['DOCS', 'SOURCE', 'REPO', 'ISSUE', 'COURSE', 'VIDEO', 'TALK', 'HN', 'REDDIT', 'X', 'BLOG', 'POST', 'PAPER', 'BOOK', 'FORUM', 'TOOL']);
const onLine = new Map(); lines.forEach(l => l.phases.forEach(p => onLine.set(p, l.id)));
for (const p of phases) {
  const at = `P${p.num}`;
  if (nums.has(p.num)) errs.push(`${at}: duplicate number`); nums.add(p.num);
  if (!onLine.has(p.num)) errs.push(`${at}: not on any line`);
  for (const f of ['title', 'objective']) if (!p[f]) errs.push(`${at}: missing ${f}`);
  for (const f of ['method', 'read', 'code', 'ex', 'check', 'further']) if (!Array.isArray(p[f])) errs.push(`${at}: ${f} must be an array`);
  if (errs.length) continue;
  for (const [k] of p.read) if (!docKeys.has(k) && !/^https?:\/\//.test(k)) errs.push(`${at}: read key not in docs: ${k}`);
  for (const e of p.ex) if (!TIERS.has(String(e[0]).toLowerCase())) errs.push(`${at}: bad tier ${e[0]}`);
  for (const f of p.further) { if (!TYPES.has(f[0])) errs.push(`${at}: bad further type ${f[0]}`); if (!/^https?:\/\//.test(f[2] || '')) errs.push(`${at}: further without URL: ${f[1]}`); }
  if (p.method.length < 3) warns.push(`${at}: fewer than 3 method steps`);
  if (p.read.length < 2) warns.push(`${at}: fewer than 2 read items`);
  if (p.code.length < 2) warns.push(`${at}: fewer than 2 source entries`);
  if (p.ex.length < 20) warns.push(`${at}: fewer than 20 exercises (${p.ex.length})`);
  if (p.ex.filter(e => String(e[0]).toLowerCase() === 'drill').length < 10) warns.push(`${at}: fewer than 10 drills`);
  if (p.ex.filter(e => String(e[0]).toLowerCase() === 'brutal').length < 2) warns.push(`${at}: fewer than 2 brutal exercises`);
  if (!p.ex.some(e => String(e[0]).toLowerCase() === 'brutal')) warns.push(`${at}: no brutal exercise`);
  if (p.check.length < 3) warns.push(`${at}: fewer than 3 checkpoints`);
  if (p.further.length < 5) warns.push(`${at}: fewer than 5 further-reading items`);
}
const pos = new Map(phases.map((p, i) => [p.num, i]));
for (const p of phases) for (const n of p.needs || []) { if (!pos.has(n)) errs.push('P' + p.num + ': needs unknown ' + n); else if (pos.get(n) > pos.get(p.num)) errs.push('P' + p.num + ' comes before ' + n + ', which it needs'); }
for (const l of lines) for (const n of l.phases) if (!phases.some(p => p.num === n)) errs.push(`line ${l.id}: no topic P${n}`);
for (const d of docs) if (!nums.has(d[2])) errs.push(`doc ${d[0]} points at missing P${d[2]}`);
const ids = new Set();
for (const c of projects) {
  if (ids.has(c.id)) errs.push(`${c.id}: duplicate id`); ids.add(c.id);
  for (const n of c.phases || []) if (!nums.has(n)) errs.push(`${c.id}: unknown topic ${n}`);
  if ((c.milestones || []).length < 3) warns.push(`${c.id}: fewer than 3 milestones`);
  for (const r of c.refs || []) if (!/^https?:\/\//.test(r[1] || '')) errs.push(`${c.id}: ref without URL`);
}
if (/\b\d+\s*(day|days|week|weeks|hour|hours)\b/i.test(JSON.stringify(phases.map(p => [p.objective, p.method])))) warns.push('a duration appears in an objective or method step');
warns.forEach(w => console.warn('warn:', w));
if (errs.length) { errs.forEach(e => console.error('error:', e)); console.error(`\n${errs.length} error(s); index.html not written.`); process.exit(1); }

// ---------- emit
const css = (await readFile(join(SRC, 'fonts.css'), 'utf8')) + (await readFile(join(SRC, 'map.css'), 'utf8'));
const js = await readFile(join(SRC, 'map.js'), 'utf8');
const json = JSON.stringify({ meta, lines, phases, docs, projects }).replace(/</g, '\\u003c');
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${meta.title} · transit map</title>
<meta name="description" content="${meta.sub}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='12' fill='%23fff' stroke='%23151515' stroke-width='6'/%3E%3C/svg%3E">
<style>${css}</style>
</head>
<body>
<div id="app"></div>
<script>window.DATA=${json};</script>
<script>${js}</script>
</body>
</html>
`;
await writeFile(join(ROOT, 'index.html'), html);
const count = f => phases.reduce((n, p) => n + p[f].length, 0);
console.log(`index.html written: ${Math.round(html.length / 1024)} KB · stations ${phases.length} · lines ${lines.length} · docs ${docs.length} · exercises ${count('ex')} · further reading ${count('further')} · destinations ${projects.length}${warns.length ? ` · ${warns.length} warning(s)` : ''}`);
