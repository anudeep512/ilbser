// Parses src/data/study/<num>.md: one "## <subtopic index> <title>" block per section, in the seven-part format.
// Keys: Q, WHY, IDEA, DIA, CODE (C) or SH (shell), OUT, BUILD, IN, EXPECT, HINT*, REAL, CHECK* (3), GET <read index>*, and book lines.
// Book lines name a section that must exist in data/books.mjs:  EC 3.6: what to get / CSAPP 2.1.3: … / TLPI 61.1: … / SYSP 13.8: … / DDIA avro: …
import { readFile } from 'node:fs/promises';
import { BOOKS } from './data/books.mjs';

const KEY = /^(Q|WHY|IDEA|DIA|CODE|SH|OUT|BUILD|IN|EXPECT|HINT|REAL|CHECK|GET \d+|(?:EC|CSAPP|TLPI|SYSP|DDIA) \S+): ?(.*)$/;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const inline = s => esc(s).split(/(`[^`]+`)/).map(p => p[0] === '`' && p.length > 2 ? `<code>${p.slice(1, -1)}</code>` : p.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')).join('');
const paras = s => s.trim().split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, ' '));

export function parse(text, at) {
  const errs = [], out = [];
  for (const block of text.split(/^## /m).slice(1)) {
    const nl = block.indexOf('\n'), title = block.slice(0, nl).trim(), here = `${at} §${title}`;
    const idx = +title.split(' ')[0], raw = [];
    for (const line of block.slice(nl + 1).split('\n')) {
      const m = line.match(KEY);
      if (m) raw.push([m[1], m[2] ? [m[2]] : []]); else if (raw.length) raw[raw.length - 1][1].push(line); else if (line.trim()) errs.push(`${here}: text before the first key`);
    }
    const all = k => raw.filter(r => r[0] === k).map(r => r[1].join('\n').replace(/\s+$/, ''));
    const one = k => { const v = all(k); if (v.length > 1) errs.push(`${here}: ${k} appears twice`); return v[0] || ''; };
    const flow = k => inline(one(k).replace(/\s*\n\s*/g, ' '));
    const s = { title: title.replace(/^\d+ /, ''), q: flow('Q'), why: flow('WHY'), idea: paras(one('IDEA')).map(inline), dia: one('DIA'), lang: one('SH') ? 'sh' : 'c', code: one('CODE') || one('SH'), out: one('OUT'),
      build: { do: flow('BUILD'), in: flow('IN'), out: flow('EXPECT'), hints: all('HINT').map(h => inline(h.replace(/\s*\n\s*/g, ' '))) }, check: all('CHECK').map(c => inline(c.replace(/\s*\n\s*/g, ' '))), get: {}, books: [] };
    // REAL: <code index or URL> | <one function> | <one question>
    const real = one('REAL').replace(/\s*\n\s*/g, ' ').split(' | ');
    s.real = { at: /^\d+$/.test(real[0]) ? +real[0] : real[0], fn: real[1] || '', q: inline(real.slice(2).join(' | ')) };
    for (const [k, v] of raw) {
      const txt = inline(v.join(' ').trim()), g = k.match(/^GET (\d+)$/), b = k.match(/^(EC|CSAPP|TLPI|SYSP|DDIA) (\S+)$/);
      if (g) s.get[g[1]] = txt;
      if (b) { const book = BOOKS[b[1]], sec = book && book.sections[b[2]]; if (!sec) errs.push(`${here}: ${k} is not in the verified contents (data/books.mjs)`); else s.books.push([k, book.title, sec, txt, book.url]); }
    }
    for (const [f, v] of [['Q', s.q], ['WHY', s.why], ['IDEA', s.idea[0]], ['DIA', s.dia], ['CODE/SH', s.code], ['OUT', s.out], ['BUILD', s.build.do], ['IN', s.build.in], ['EXPECT', s.build.out], ['HINT', s.build.hints.length], ['REAL', s.real.fn && s.real.q]]) if (!v) errs.push(`${here}: missing ${f}`);
    if (s.check.length !== 3) errs.push(`${here}: needs exactly 3 CHECK questions, has ${s.check.length}`);
    out[idx] = s;
  }
  return { sections: out, errs };
}
export const load = async num => { const u = new URL(`./data/study/${num}.md`, import.meta.url); try { return parse((await readFile(u, 'utf8')).replace(/\r/g, ''), num); } catch (e) { if (e.code === 'ENOENT') return { sections: [], errs: [`${num}: no study file`] }; throw e; } };
