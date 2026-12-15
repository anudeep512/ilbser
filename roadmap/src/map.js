(() => {
'use strict';
const RANK = { drill: 0, warm: 1, deep: 2, brutal: 3 };
const D = window.DATA, KEY = D.meta.storageKey;
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lineOf = new Map(); D.lines.forEach((l, i) => { l.lane = i; l.letter = l.tag; l.phases.forEach(n => lineOf.set(n, l)); });
const labelOf = new Map(), usedBy = new Map();
D.lines.forEach(l => l.phases.slice().sort().forEach((n, i) => labelOf.set(n, l.tag + String(i).padStart(2, '0'))));
const lab = n => labelOf.get(n) || n;
D.phases.forEach(p => (p.needs || []).forEach(n => (usedBy.get(n) || usedBy.set(n, []).get(n)).push(p.num)));
const P = D.phases, byNum = new Map(P.map(p => [p.num, p]));
const shortT = t => { const i = t.indexOf(': '); return i > 0 ? esc(t.slice(0, i)) + '<span class="rest">' + esc(t.slice(i)) + '</span>' : esc(t); };
const docsOf = n => D.docs.filter(d => d[2] === n);
const docTitle = new Map(D.docs.map(d => [d[0], d[1]]));

// ---------- progress (localStorage, asks the browser to keep it)
let S = {};
try { S = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { S = {}; }
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const keysOf = p => [...p.read.map(r => `r:${p.num}:${r[0]}`), ...p.code.map((_, i) => `c:${p.num}:${i}`), ...p.ex.map((_, i) => `x:${p.num}:${i}`), ...p.check.map((_, i) => `q:${p.num}:${i}`)];
const msKeys = c => (c.milestones || []).map((_, i) => `m:${c.id}:${i}`);
const ratio = ks => ks.length ? ks.filter(k => S[k]).length / ks.length : 0;
const pctOf = p => ratio(keysOf(p));
const allKeys = () => [...P.flatMap(keysOf), ...D.projects.flatMap(msKeys)];
const fmt = r => (r * 100).toFixed(r > 0 && r < .1 ? 1 : 0) + '%';
const nextStation = () => P.find(p => pctOf(p) < 1);

// ---------- shell
const app = $('#app');
app.innerHTML = `
<header class="top">
  <a class="brand" href="#/"><i aria-hidden="true"></i><b>${esc(D.meta.title)}</b><span>${esc(D.meta.sub)}</span></a>
  <nav aria-label="Sections">
    <a href="#/" data-v="map">Map</a>
    <a href="#/destinations" data-v="destinations">Destinations</a>
    <a href="#/sources" data-v="sources" class="hide-s">Sources</a>
    <div class="menu"><button type="button" id="savebtn" aria-expanded="false" aria-haspopup="true">Save</button>
      <ul id="savemenu" hidden>
        <li><button type="button" data-act="export">Export progress (.json)</button></li>
        <li><button type="button" data-act="import">Import progress…</button></li>
        <li><button type="button" data-act="reset">Clear all ticks…</button></li>
      </ul></div>
    <div class="pct" title="Everything ticked, across all stations and destinations"><b id="pct">0%</b><span>complete</span></div>
  </nav>
</header>
<main id="view"></main>
<input type="file" id="importfile" accept="application/json,.json" hidden>`;

// ---------- the map
const Y0 = 96; // room for line bullets above the first station
function mapView(open) {
  const nx = nextStation();
  return `<div class="wrap">
  <div class="poster">
    <h1 class="title">Learn C <em>×</em> Wire formats</h1>
    <p class="lede">Ride the route top to bottom, one station at a time. Amber stations are <i>Effective C</i> chapters, teal stations are serialization formats. Every teal station says which amber ones to read right before it, and you build each format in C as you go.</p>
    <div class="legend" aria-label="Lines">${D.lines.map(l => `<a href="#/line/${l.id}"><span class="bullet" style="background:${l.color}">${l.letter}</span>${esc(l.name)} <small>${fmt(ratio(l.phases.flatMap(n => keysOf(byNum.get(n)))))}</small></a>`).join('')}</div>
    <div class="map" id="map">
      <svg id="svg" aria-hidden="true"></svg>
      ${P.map((p, i) => { const l = lineOf.get(p.num); const r = pctOf(p); return `<a class="row" href="#/p/${p.num}" data-n="${p.num}" style="top:${Y0 + i * 0}px" ${open === p.num ? 'aria-current="true"' : ''}>
        <span class="lab"><span class="t">${shortT(p.title)}</span><span class="m"><span class="tag" style="background:${l.color}">${lab(p.num)}</span>${esc(l.name)}<span class="bar"><i style="width:${r * 100}%;background:${l.color}"></i></span>${fmt(r)}</span></span></a>`; }).join('')}
      ${nx ? `<span class="next" id="next">Next stop</span>` : ''}
    </div>
  </div>
  <aside class="side ${open ? 'open' : 'board'}" id="side" aria-label="Station">${open ? dossier(byNum.get(open)) : board()}</aside>
</div>`;
}

function layout() {
  const map = $('#map'); if (!map) return;
  const cs = getComputedStyle(document.documentElement);
  const row = parseFloat(cs.getPropertyValue('--row')), lane = parseFloat(cs.getPropertyValue('--lane'));
  const x0 = lane * .6, X = i => x0 + i * lane, labX = X(D.lines.length - 1) + lane * .9;
  const H = Y0 + P.length * row + 60;
  map.style.height = H + 'px';
  const pts = P.map((p, i) => ({ p, l: lineOf.get(p.num), x: X(lineOf.get(p.num).lane), y: Y0 + i * row + row / 2 }));
  map.querySelectorAll('.row').forEach((a, i) => { a.style.top = (Y0 + i * row) + 'px'; a.style.paddingLeft = labX + 'px'; });
  const sw = lane >= 50 ? 9 : 7, rad = lane >= 50 ? 14 : 10, sr = lane >= 50 ? 9 : 7;
  let g = '';
  // faint lanes, with a bullet at each end
  D.lines.forEach(l => { const x = X(l.lane); g += `<line x1="${x}" y1="${Y0 - 30}" x2="${x}" y2="${H - 30}" stroke="${l.color}" stroke-opacity=".28" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/>`; });
  // the route: orthogonal with rounded bends, coloured by the line you are leaving
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    let d;
    if (a.x === b.x) d = `M${a.x} ${a.y}V${b.y}`;
    else {
      const ym = (a.y + b.y) / 2, s = Math.sign(b.x - a.x), r = Math.min(rad, Math.abs(b.x - a.x) / 2, (b.y - a.y) / 4);
      d = `M${a.x} ${a.y}V${ym - r}Q${a.x} ${ym} ${a.x + s * r} ${ym}H${b.x - s * r}Q${b.x} ${ym} ${b.x} ${ym + r}V${b.y}`;
    }
    g += `<path d="${d}" fill="none" stroke="#151515" stroke-width="${sw + 4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${a.l.color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  // stations: hollow until finished, half-filled while in progress
  pts.forEach(({ p, l, x, y }) => {
    const r = pctOf(p);
    g += `<circle cx="${x}" cy="${y}" r="${sr + 3}" fill="#FFFCF6" stroke="#151515" stroke-width="3.5"/>`;
    if (r >= 1) g += `<circle cx="${x}" cy="${y}" r="${sr - 1}" fill="${l.color}"/>`;
    else if (r > 0) g += `<path d="M${x - sr + 1} ${y}A${sr - 1} ${sr - 1} 0 0 0 ${x + sr - 1} ${y}Z" fill="${l.color}"/>`;
  });
  $('#svg').innerHTML = g;
  // line bullets at the top of each lane
  map.querySelectorAll('.terminus').forEach(e => e.remove());
  D.lines.forEach(l => { const s = document.createElement('a'); s.className = 'terminus'; s.href = `#/line/${l.id}`; s.style.left = X(l.lane) + 'px'; s.style.top = (Y0 - 42) + 'px'; s.innerHTML = `<span class="bullet" style="background:${l.color}" title="${esc(l.name)} line">${l.letter}</span>`; map.appendChild(s); });
  const nx = nextStation(), tag = $('#next');
  if (nx && tag) { const pt = pts.find(q => q.p === nx); tag.style.left = pt.x + 'px'; tag.style.top = (pt.y - sr - 4) + 'px'; }
}

// ---------- the board shown before a station is picked
function board() {
  const nx = nextStation();
  return `<div class="band" style="background:linear-gradient(90deg,${D.lines.map((l, i, a) => `${l.color} ${i / a.length * 100}% ${(i + 1) / a.length * 100}%`).join(',')})"></div><div class="in board">
  <div class="kick">Departures</div><h2>${P.length} stations · ${D.lines.length} lines</h2>
  <p class="obj">Start at the first station and follow the line down. Each station is one topic: steps, reading (book pages are the printed numbers in your copy), source, exercises in <code>libser</code>, checkpoints, then optional reading. When the route switches line, the next station builds on the chapters you just finished.</p>
  ${nx ? `<a class="nav2" style="display:block;text-decoration:none" href="#/p/${nx.num}"><span style="display:block;padding:12px 14px;border:2px solid var(--ink);border-radius:8px;background:${lineOf.get(nx.num).color};color:#fff"><small class="mono" style="display:block;margin-bottom:4px;opacity:.85">NEXT STOP · ${lab(nx.num)} · ${fmt(pctOf(nx))}</small><b style="font:800 20px/1.1 var(--sans);font-stretch:78%;text-transform:uppercase">${esc(nx.title)}</b></span></a>` : ''}
  <ul class="lines">${D.lines.map(l => { const ks = l.phases.flatMap(n => keysOf(byNum.get(n))); return `<li><span class="bullet" style="background:${l.color}">${l.letter}</span><b>${esc(l.name)} line</b><span class="mono">${fmt(ratio(ks))}</span><p>${esc(l.role)} · ${l.phases.length} stations</p></li>`; }).join('')}</ul>
  <p class="hint">Ticks are saved in this browser. Use Save → Export for a backup.</p></div>`;
}

// ---------- a station's dossier
const tick = (k, inner) => `<li><input class="ck" type="checkbox" data-k="${esc(k)}" ${S[k] ? 'checked' : ''} aria-label="Done"><span class="it">${inner}</span></li>`;
const shortPath = p => { const a = p.replace(/\/$/, '').split('/'); return a.length > 4 ? a[0] + '/…/' + a.slice(-2).join('/') : p; };
function codeItem(path) {
  const [file, ...rest] = path.split(/\s—\s/), fns = rest.join(' — ');
  const tail = fns ? `<span class="fn">${esc(fns)}</span>` : '';
  if (!/^https?:\/\//.test(file)) return `<code>${esc(file)}</code>${tail}`;
  const m = file.match(/^https?:\/\/github\.com\/[^/]+\/([^/]+)\/(?:blob|tree)\/[^/]+\/(.+)$/);
  return `<a href="${esc(file)}" target="_blank" rel="noopener"><code>${esc(m ? m[1] + ': ' + shortPath(m[2]) : file.replace(/^https?:\/\//, ''))}</code></a>${tail}`;
}
function readItem(p, [k, note]) {
  const t = docTitle.get(k) || k;
  let label;
  if (k.startsWith('ec:')) { const m = t.match(/^(.*?)\s·\sp\.(\S+)$/) || [, t, '']; label = `<span class="book">p.${esc(m[2])}</span>${esc(m[1])}`; }
  else label = `<a href="${esc(k)}" target="_blank" rel="noopener">${esc(docTitle.get(k) || k.replace(/^https?:\/\//, ''))}</a>`;
  return tick(`r:${p.num}:${k}`, label + (note ? `<span class="n">${note}</span>` : ''));
}

// ---------- topic body: outline of subtopics, then each subtopic with its reading, source, steps and optional links
const readTick = (p, x) => readItem(p, x);
const codeTick = (p, [path, note], j) => tick(`c:${p.num}:${j}`, codeItem(path) + (note ? `<span class="n">${note}</span>` : ''));
const frItem = f => `<div class="fr"><span class="ty">${esc(f[0])}</span><div><a href="${esc(f[2])}" target="_blank" rel="noopener">${esc(f[1])}</a>${f[3] ? `<p>${esc(f[3])}</p>` : ''}</div></div>`;
function topicBody(p) {
  if (!p.sub) return `<section><h3>How to learn it</h3><ol class="steps">${p.method.map(m => `<li>${m}</li>`).join('')}</ol></section>
  <section><h3>Read <small>${p.read.length}</small></h3><ul class="ticks">${p.read.map(x => readTick(p, x)).join('')}</ul></section>
  <section><h3>Source <small>${p.code.length}</small></h3><ul class="ticks">${p.code.map((x, j) => codeTick(p, x, j)).join('')}</ul></section>
  <details><summary>Further reading <small>${p.further.length} · optional</small></summary><div class="body">${p.further.map(frItem).join('')}</div></details>`;
  const outline = `<section class="outline"><h3>In this topic <small>${p.sub.length} subtopics</small></h3><ol>${p.sub.map((s, i) => `<li><button type="button" data-sub="sub-${p.num}-${i}"><b>${esc(s.t)}</b><span>${s.pts.join(' · ')}</span></button></li>`).join('')}</ol></section>`;
  const blocks = p.sub.map((s, i) => `<section class="subt" id="sub-${p.num}-${i}"><h3><span class="sn">${i + 1}</span>${esc(s.t)}</h3>
    <ul class="pts">${s.pts.map(x => `<li>${x}</li>`).join('')}</ul>
    ${s.how.length ? `<ol class="steps">${s.how.map(m => `<li>${m}</li>`).join('')}</ol>` : ''}
    ${(s.r || []).length ? `<h4>Read <small>${s.r.length}</small></h4><ul class="ticks">${s.r.map(j => readTick(p, p.read[j])).join('')}</ul>` : ''}
    ${(s.c || []).length ? `<h4>Source <small>${s.c.length}</small></h4><ul class="ticks">${s.c.map(j => codeTick(p, p.code[j], j)).join('')}</ul>` : ''}
    ${(s.f || []).length ? `<h4>Go deeper <small>optional</small></h4><div class="body sf">${s.f.map(j => frItem(p.further[j])).join('')}</div>` : ''}
  </section>`).join('');
  return outline + blocks;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-sub]'); if (!b) return; const t = document.getElementById(b.dataset.sub); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
function dossier(p) {
  const l = lineOf.get(p.num), i = P.indexOf(p), prev = P[i - 1], next = P[i + 1];
  const r = pctOf(p);
  const readSet = new Set(p.read.map(x => x[0]));
  const more = docsOf(p.num).filter(d => !readSet.has(d[0]));
  const spec = [].concat(p.specimen || []).filter(s => s && s.type === 'commands');
  return `<div class="band" style="background:${l.color}"></div><div class="in">
  <button type="button" class="close" data-act="close">Close</button>
  <div class="kick"><span class="tag" style="background:${l.color}">${lab(p.num)}</span><span class="bullet" style="background:${l.color}">${l.letter}</span>${esc(l.name)} line</div>
  <h2>${esc(p.title)}</h2>
  <p class="obj">${p.objective}</p>
  ${(p.needs || []).length ? `<div class="chips need"><small>Read first</small>${p.needs.map(n => `<a href="#/p/${n}" class="tag" style="background:${lineOf.get(n).color}">${lab(n)}</a>`).join('')}</div>` : ''}${(usedBy.get(p.num) || []).length ? `<div class="chips need"><small>Used by</small>${usedBy.get(p.num).map(n => `<a href="#/p/${n}" class="tag" style="background:${lineOf.get(n).color}">${lab(n)}</a>`).join('')}</div>` : ''}
  <div class="prog"><span class="bar"><i id="dbar" style="width:${r * 100}%;background:${l.color}"></i></span><span id="dpct">${fmt(r)}</span></div>
  ${topicBody(p)}
  ${spec.map(s => `<section><h3>${esc(s.title)}</h3>${s.items.map(([t, c]) => `<div class="cmd"><header><span>${esc(t)}</span><button type="button" data-copy>Copy</button></header><pre><code>${esc(c)}</code></pre></div>`).join('')}</section>`).join('')}
  <section><h3>Exercises <small>${p.ex.length}</small></h3><ul class="ticks">${p.ex.map((e, j) => [e, j]).sort((a, b) => (RANK[String(a[0][0]).toLowerCase()] ?? 9) - (RANK[String(b[0][0]).toLowerCase()] ?? 9) || a[1] - b[1]).map(([[tier, title, body], j]) => { const t = String(tier).toLowerCase(); return tick(`x:${p.num}:${j}`, `<span class="ex"><span class="tier ${t}">${t}</span><b>${esc(title)}</b><p>${body}</p></span>`); }).join('')}</ul></section>
  <section><h3>Checkpoints <small>${p.check.length}</small></h3><ul class="ticks">${p.check.map((q, j) => tick(`q:${p.num}:${j}`, q)).join('')}</ul></section>
  ${more.length ? `<details><summary>More docs on this station <small>${more.length}</small></summary><div class="body">${more.map(d => `<div class="fr"><span class="ty">${d[0].startsWith('ec:') ? 'BOOK' : 'DOCS'}</span><div>${d[0].startsWith('http') ? `<a href="${esc(d[0])}" target="_blank" rel="noopener">${esc(d[1])}</a>` : esc(d[1].replace(/ · p\.(\S+)$/, ' · p.$1'))}</div></div>`).join('')}</div></details>` : ''}
  <div class="nav2">${prev ? `<a href="#/p/${prev.num}"><small>← ${lab(prev.num)}</small>${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a href="#/p/${next.num}"><small>${lab(next.num)} →</small>${esc(next.title)}</a>` : ''}</div>
</div>`;
}

// ---------- destinations (capstones)
function destinations() {
  return `<div class="page"><h1 class="title">Destinations</h1><p class="lede">${D.projects.length} capstones that cross several stations. No tutorial to copy; each names the internals it forces and ends in a measured or fault-tested milestone.</p>
  <div class="cards">${D.projects.map(c => `<article class="ticket" id="${esc(c.id)}">
    <div class="stub"><span class="id">${esc(c.id)}</span>${c.src === 'yours' ? '<span class="yours">Your goal</span>' : ''}<span class="dots" title="Difficulty ${c.difficulty} of 5">${[1, 2, 3, 4, 5].map(n => `<i class="${n <= c.difficulty ? 'on' : ''}"></i>`).join('')}</span></div>
    <div class="bd"><h3>${esc(c.name)}</h3><p>${esc(c.pitch)}</p>${c.hard ? `<p class="hard"><b>Forces:</b> ${esc(c.hard)}</p>` : ''}
    <div class="chips">${(c.phases || []).map(n => { const l = lineOf.get(n); return l ? `<a href="#/p/${n}" class="tag" style="background:${l.color}">${lab(n)}</a>` : ''; }).join('')}</div>
    <ul class="ticks">${(c.milestones || []).map((m, i) => tick(`m:${c.id}:${i}`, esc(m))).join('')}</ul>
    <div class="refs">${(c.refs || []).map(r => `<a href="${esc(r[1])}" target="_blank" rel="noopener">${esc(r[0])}</a>`).join('')}</div></div>
  </article>`).join('')}</div></div>`;
}

// ---------- sources: every channel searched, then every further-reading link by type
function sources() {
  const seen = new Set(), groups = {};
  for (const p of P) for (const f of p.further) { if (seen.has(f[2])) continue; seen.add(f[2]); (groups[f[0]] ||= []).push([f, p.num]); }
  return `<div class="page"><h1 class="title">Sources</h1><p class="lede">Every channel searched on ${esc(D.meta.researched)}, with what each produced.</p>
  <table class="srcs"><thead><tr><th>Channel</th><th>Searched for</th><th>Kept</th></tr></thead><tbody>${D.meta.searched.map(([c, w, n]) => `<tr><td><b>${esc(c)}</b></td><td>${esc(w)}</td><td>${n}</td></tr>`).join('')}</tbody></table>
  ${Object.keys(groups).sort().map(t => `<div class="grp"><h3>${esc(t)} · ${groups[t].length}</h3>${groups[t].map(([f, n]) => `<div class="fr"><a class="ty tag" style="background:${lineOf.get(n).color}" href="#/p/${n}">${lab(n)}</a><div><a href="${esc(f[2])}" target="_blank" rel="noopener">${esc(f[1])}</a>${f[3] ? `<p>${esc(f[3])}</p>` : ''}</div></div>`).join('')}</div>`).join('')}</div>`;
}

// ---------- routing
let cur = '';
function route() {
  const h = location.hash || '#/';
  let m, v = 'map', open = null;
  if ((m = h.match(/^#\/p\/(\d\d)$/)) && byNum.has(m[1])) open = m[1];
  else if ((m = h.match(/^#\/line\/([a-z]+)$/))) { const l = D.lines.find(x => x.id === m[1]); if (l) { const p = l.phases.map(n => byNum.get(n)).find(q => pctOf(q) < 1) || byNum.get(l.phases[0]); location.replace('#/p/' + p.num); return; } }
  else if (h === '#/destinations') v = 'destinations';
  else if (h === '#/sources') v = 'sources';
  document.querySelectorAll('.top nav a[data-v]').forEach(a => a.toggleAttribute('aria-current', a.dataset.v === v) || (a.dataset.v === v && a.setAttribute('aria-current', 'page')));
  document.querySelectorAll('.top nav a[data-v]').forEach(a => a.dataset.v === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const view = $('#view');
  if (v === 'map') {
    if (cur === 'map' && $('#side')) { // keep scroll position, swap only the panel
      const side = $('#side');
      side.className = 'side ' + (open ? 'open' : 'board');
      side.innerHTML = open ? dossier(byNum.get(open)) : board();
      side.scrollTop = 0;
      document.querySelectorAll('.row').forEach(r => r.dataset.n === open ? r.setAttribute('aria-current', 'true') : r.removeAttribute('aria-current'));
    } else { view.innerHTML = mapView(open); layout(); }
    document.title = open ? `${lab(open)} ${byNum.get(open).title} · ${D.meta.title}` : `${D.meta.title} · transit map`;
  } else {
    view.innerHTML = v === 'destinations' ? destinations() : sources();
    document.title = `${v === 'destinations' ? 'Destinations' : 'Sources'} · ${D.meta.title}`;
    window.scrollTo(0, 0);
  }
  cur = v; refresh();
}
function refresh() {
  $('#pct').textContent = fmt(ratio(allKeys()));
  const open = (location.hash.match(/^#\/p\/(\d\d)$/) || [])[1];
  if (open && $('#dpct')) { const r = pctOf(byNum.get(open)); $('#dpct').textContent = fmt(r); $('#dbar').style.width = r * 100 + '%'; }
}
function rerenderMapBits() { // after a tick: labels, legend, stations
  if (cur !== 'map') return;
  document.querySelectorAll('.row').forEach(a => { const p = byNum.get(a.dataset.n), r = pctOf(p); a.querySelector('.bar i').style.width = r * 100 + '%'; a.querySelector('.m').lastChild.textContent = fmt(r); });
  document.querySelectorAll('.legend a').forEach((a, i) => { const l = D.lines[i]; a.querySelector('small').textContent = fmt(ratio(l.phases.flatMap(n => keysOf(byNum.get(n))))); });
  layout();
}

// ---------- events
document.addEventListener('change', e => {
  const k = e.target.dataset && e.target.dataset.k; if (!k) return;
  if (e.target.checked) S[k] = 1; else delete S[k];
  save(); refresh(); rerenderMapBits();
});
document.addEventListener('click', e => {
  const c = e.target.closest('[data-copy]');
  if (c) { const t = c.closest('.cmd').querySelector('pre').innerText; navigator.clipboard?.writeText(t).then(() => { c.textContent = 'Copied'; setTimeout(() => c.textContent = 'Copy', 1200); }); return; }
  if (e.target.closest('[data-act="close"]')) { location.hash = '#/'; return; }
  const sb = e.target.closest('#savebtn'), menu = $('#savemenu');
  if (sb) { menu.hidden = !menu.hidden; sb.setAttribute('aria-expanded', String(!menu.hidden)); return; }
  const act = e.target.closest('[data-act]');
  if (act && menu.contains(act)) {
    menu.hidden = true; sb && sb.setAttribute('aria-expanded', 'false');
    const a = act.dataset.act;
    if (a === 'export') { const b = new Blob([JSON.stringify({ key: KEY, saved: new Date().toISOString(), ticks: S }, null, 1)], { type: 'application/json' }); const u = URL.createObjectURL(b); const l = document.createElement('a'); l.href = u; l.download = `${D.meta.slug}-progress.json`; l.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }
    if (a === 'import') $('#importfile').click();
    if (a === 'reset' && confirm('Clear every tick on this map? This cannot be undone (export first if unsure).')) { S = {}; save(); cur = ''; route(); }
    return;
  }
  if (!e.target.closest('.menu')) { menu.hidden = true; $('#savebtn').setAttribute('aria-expanded', 'false'); }
});
$('#importfile').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return;
  try { const j = JSON.parse(await f.text()); const t = j.ticks || j; if (typeof t !== 'object') throw 0; S = { ...S, ...t }; save(); cur = ''; route(); }
  catch { alert('That file is not a progress export from this map.'); }
  e.target.value = '';
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && /^#\/p\//.test(location.hash)) location.hash = '#/'; });
let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 80); });
window.addEventListener('hashchange', route);
window.addEventListener('storage', e => { if (e.key === KEY) { try { S = JSON.parse(e.newValue || '{}'); } catch {} cur = ''; route(); } });
route();
})();
