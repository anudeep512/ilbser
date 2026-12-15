// C + serialization roadmap ("libser"): two tracks over one project. Research 2026-12-15, see BRIEF.md.
import { ecDocs, phases, spec, searched as rawSearched, labelOf } from './tracks.mjs';
import * as caps from './projects.mjs';

// the ride: book order for the C line, format order for the serialization line, interleaved so every
// serialization station comes after the chapters it needs (checked by the build)
const ROUTE = ['L00','S00','L01','S01','L02','L03','S02','S03','S04','L04','S05','L05','S06','L06','L07','S07','S08','L08','S09','L09','S10','S11','S12','S13','S14','S15','S16','S17','S18','S19','S20','L10','S21','S22','L11'];
const numOf = l => String(l[0] === 'L' ? +l.slice(1) : +l.slice(1) + 12).padStart(2, '0');
const byNum = new Map(phases.map(p => [p.num, p]));
const route = ROUTE.map(l => byNum.get(numOf(l)));
const LC = route.filter(p => +p.num < 12).map(p => p.num), SR = route.filter(p => +p.num >= 12).map(p => p.num);
const seen = new Set(ecDocs.map(d => d[0]));
const specDocs = [];
for (const d of spec) if (!seen.has(d[0])) { seen.add(d[0]); specDocs.push(d); }
for (const p of phases) for (const [k, note] of p.read) if (/^https?:/.test(k) && !seen.has(k)) { seen.add(k); specDocs.push([k, (note || k).replace(/ — .*/, ''), p.num]); }
const docs = [...ecDocs, ...specDocs];

const canon = s => {
  const k = String(s).toLowerCase();
  if (/youtube|talk|video/.test(k)) return 'YouTube & talks';
  if (/hacker/.test(k)) return 'Hacker News';
  if (/reddit/.test(k)) return 'Reddit';
  if (k === 'x' || /twitter|^x\b/.test(k)) return 'X';
  if (/github|source|repo/.test(k)) return 'GitHub';
  if (/course|universit/.test(k)) return 'University courses';
  if (/blog/.test(k)) return 'Blogs';
  if (/paper/.test(k)) return 'Papers';
  if (/book/.test(k)) return 'Books';
  if (/forum|mail|list|wiki|stack/.test(k)) return 'Forums & wikis';
  if (/doc|spec|rfc/.test(k)) return 'Official docs & specs';
  return String(s);
};
const acc = new Map();
for (const [ch, what, n] of rawSearched) {
  const k = canon(ch); const e = acc.get(k) || { what: new Set(), n: 0 };
  String(what).split(/;\s*/).filter(Boolean).forEach(w => e.what.add(w.trim())); e.n += Number(n) || 0; acc.set(k, e);
}
acc.set('Official docs & specs', { what: new Set([`all ${ecDocs.length} sections of Effective C 2e (printed page numbers), plus ${specDocs.length} spec and concept pages`]), n: docs.length });
const ORDER = ['Official docs & specs', 'GitHub', 'University courses', 'YouTube & talks', 'Hacker News', 'Reddit', 'X', 'Blogs', 'Papers', 'Books', 'Forums & wikis'];
const searched = [...acc.entries()].sort((x, y) => (ORDER.indexOf(x[0]) + 1 || 99) - (ORDER.indexOf(y[0]) + 1 || 99)).map(([ch, e]) => [ch, [...e.what].slice(0, 3).join('; '), e.n]);

// subtopics: each topic's outline, with its reading, source, steps and further reading grouped per subtopic
{ const u = new URL('./sub.mjs', import.meta.url);
  if ((await import('node:fs')).existsSync(u)) { const sub = (await import(u.href)).default; for (const p of phases) if (sub[p.num]) p.sub = sub[p.num]; } }
// extra exercises (drills etc.): appended after the existing ones so tick indices never move
for (const f of ['a','b','c','d','e','f']) { const u = new URL('./ex-' + f + '.mjs', import.meta.url);
  if ((await import('node:fs')).existsSync(u)) { const { extra } = await import(u.href); for (const [n, list] of Object.entries(extra)) { const p = phases.find(x => x.num === n); if (p) p.ex = [...p.ex, ...list]; } } }
export default {
  meta: {
    title: 'libser',
    short: 'libser',
    sub: 'Effective C and every wire format, built in one C library',
    slug: 'c-serialization',
    storageKey: 'c-serialization:v1',
    searched,
    researched: '2026-12-15',
    tracks: [
      { id: 'L', name: 'C language', sub: 'Effective C, chapter by chapter · printed page numbers', color: '#f6c177' },
      { id: 'S', name: 'Serialization', sub: 'Concepts, specs and tradeoffs, each format built in C', color: '#9ccfd8' },
    ],
  },
  lines: [
    { id: 'l', tag: 'L', name: 'Learn C', color: '#D99412', role: 'Effective C, one chapter per station. Book page numbers are the printed ones.', phases: LC },
    { id: 's', tag: 'S', name: 'Serialization', color: '#13817C', role: 'Concepts, specs and tradeoffs; each format is built in C.', phases: SR },
  ],
  phases: route,
  docs,
  projects: caps.projects,
};
