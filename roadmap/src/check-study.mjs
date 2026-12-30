// Compiles and runs every worked example in data/study/*.md and compares it with the output shown on the page.
// Run: node src/check-study.mjs [topic numbers]     CC=clang STD=c2x node src/check-study.mjs
import { execFile } from 'node:child_process';
import { mkdtemp, writeFile, rm, readdir } from 'node:fs/promises';
import { cpus, tmpdir } from 'node:os';
import { join } from 'node:path';
import { load } from './study.mjs';

const CC = process.env.CC || 'gcc', STD = process.env.STD || 'c2x';
const FLAGS = [`-std=${STD}`, '-D_GNU_SOURCE', '-Wall', '-Wextra', '-Werror', '-O1', '-g', ...(process.env.SAN === 'off' ? [] : ['-fsanitize=address,undefined', '-fno-sanitize-recover=undefined'])]; // SAN=off for a compiler without the sanitizer runtime
const run = (cmd, args, cwd) => new Promise(ok => execFile(cmd, args, { cwd, timeout: 20000, env: { ...process.env, CC, LC_ALL: 'C.UTF-8' } }, (e, so, se) => ok({ code: e ? e.code ?? 1 : 0, out: so, err: se })));
const want = process.argv.slice(2);
const nums = (await readdir(new URL('./data/study/', import.meta.url))).map(f => f.slice(0, -3)).filter(n => !want.length || want.includes(n)).sort();
const jobs = [];
for (const n of nums) (await load(n)).sections.forEach((s, i) => jobs.push([`${n}.${i}`, s]));
const root = await mkdtemp(join(tmpdir(), 'study-')), trim = t => t.split('\n').map(l => l.trimEnd()).join('\n').trim();
let bad = 0;
const worker = async () => {
  for (let j; (j = jobs.shift());) {
    const [id, s] = j, dir = await mkdtemp(join(root, 'x-'));
    let r;
    if (s.lang === 'sh') { await writeFile(join(dir, 'x.sh'), s.code + '\n'); r = await run('bash', ['x.sh'], dir); }
    else { await writeFile(join(dir, 'x.c'), s.code + '\n'); r = await run(CC, [...FLAGS, 'x.c', '-o', 'x', '-lm'], dir); if (!r.code) r = await run('./x', [], dir); }
    if (r.code || trim(r.out) !== trim(s.out)) { bad++; console.log(`FAIL ${id} (exit ${r.code})\n--- got\n${trim(r.out)}\n--- page\n${trim(s.out)}\n${r.err.slice(0, 1500)}`); }
  }
};
const total = jobs.length;
await Promise.all(Array.from({ length: Math.max(2, cpus().length) }, worker));
await rm(root, { recursive: true, force: true });
console.log(`${total - bad} of ${total} examples match (${CC} -std=${STD})`);
process.exit(bad ? 1 : 0);
