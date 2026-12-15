# Exercise top-up brief (shared by every agent)

Goal: bring every topic in your list to **22-28 exercises**. Today each has 4-10, no drills. You only ADD exercises; never edit or reorder existing ones (progress ticks are keyed by index).

## What to add per topic
- **12 drills** (`'drill'`): 10-45 minutes, ONE nuance each. Predict the output, fix this compile error, spot the UB, what breaks at the boundary, which line decides this, hand-encode these bytes. Together they must touch every idea in the topic's reading (every Effective C section group for a C topic; every spec clause that matters for a format topic).
- 1-3 extra `'warm'`/`'deep'` if the topic still has fewer than 22 in total.
- **1 extra `'brutal'`** so the topic has at least 2 (build a miniature with a fault-injection or test harness, or change a real codebase and prove it).

Each exercise is `[tier, title, body]`: a title that stands alone, a body of 1-2 sentences naming the exact thing (function, flag, spec section, page) and ending in a checkable result (expected output, test that passes, sanitizer report, hex bytes). Inline HTML allowed (`<code>`, `<em>`, `<sup>`); escape `<`, `>` and `&` in code as `&lt;`, `&gt;`, `&amp;`. No days/hours/weeks anywhere. No padding: a vague drill is worse than none.

## Book citations (C topics, and anywhere a drill leans on the book)
Cite the PRINTED page of Effective C 2nd ed. as `(EC p.N)`. Never write PDF page numbers. The extracted text is at
`C:\Users\anude\AppData\Local\Temp\claude\s\192887977202\scratchpad\book\ec.txt`: pages are separated by form feeds; the Nth page (1-based) is PDF page N, and **printed page = PDF page - 30**. Use `grep -n` and targeted reads of the chapter you are covering rather than reading the whole file. Base C drills on what the book actually says and shows (its listings, tables and warnings). The book is C23-based.

## Formats (S topics)
Drills should be verifiable: when a body gives expected hex bytes or values, compute them with a small node script first (`node -e`) and only then write them. Cite spec sections you have actually seen in the topic's `read`/`code` entries or by searching; do not invent section numbers or URLs. You do not need new URLs: only exercises.

## How to see a topic
```
node -e "import('file:///C:/Users/anude/peranu/c-serialization/src/data/index.mjs').then(m=>{const p=m.default.phases.find(x=>x.num==='NN');console.log(p.title);console.log(p.read.map(r=>r[0]+' '+(m.default.docs.find(d=>d[0]===r[0])||[])[1]).join('\n'));console.log(p.code.map(c=>c[0].slice(0,120)).join('\n'));console.log(p.ex.map(e=>e[0]+': '+e[1]).join('\n'))})"
```
(`NN` is the topic number given in your task.) Existing exercise titles are listed so you do not duplicate them. For C topics also list the chapter's sections from `docs` (keys `ec:...`, titles end with the printed page).

## Output
ONE file, `C:\Users\anude\peranu\c-serialization\src\data\ex-<letter>.mjs`, exporting
```js
export const extra = { '04': [ ['drill','Title','Body'], ... ], '05': [ ... ] };
```
keyed by the topic number from your task. Verify it with `node -e "import('file:///C:/Users/anude/peranu/c-serialization/src/data/ex-<letter>.mjs').then(m=>console.log(Object.entries(m.extra).map(([k,v])=>k+':'+v.length+' drills '+v.filter(e=>e[0]==='drill').length)))"`. Do not touch any other file. Hard cap: 30 tool calls. Reply with 3 lines: counts per topic and anything you could not verify.
