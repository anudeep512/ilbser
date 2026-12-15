# C + serialization roadmap: research brief (shared by every research agent)

The learner is refreshing C end to end with Robert Seacord, *Effective C*, 2nd ed. (C23), and learning every major serialization format by **implementing each one in C** against its official spec. C concepts are learned *by building the serializers* — no separate toy drills. All code lives in one repo, `libser/`:
- `libser/core/` — `ser_buf` (growable byte buffer), `ser_arena`, `ser_value` (tagged-union value model), endian/varint helpers, counting allocator
- `libser/fmt/<format>/` — one encoder+decoder per format (`json`, `tlv`, `msgpack`, `cbor`, `bson`, `xdr`, `ber`, `pb`, `thrift`, `avro`, `capnp`, `fbs`, `sbe`)
- `libser/test/` — unit tests, official test vectors, round-trip + cross-check against a reference library
- `libser/bench/` — the benchmark harness (encode/decode speed, size, allocation count, schema-evolution behaviour)
- Toolchain: gcc/clang with `-std=c23 -Wall -Wextra -Wconversion -fsanitize=address,undefined`, gdb/lldb, valgrind, libFuzzer/AFL++.

**Budget (hard):** at most 35 tool calls total. Search each channel once or twice per topic, no verification passes beyond what's needed to confirm a URL appeared in a result. Firecrawl may be out of credits: if a Firecrawl call fails, use WebSearch (load it with ToolSearch `select:WebSearch`) for everything.

## Standards
Read `C:\Users\anude\.claude\skills\roadmap\references\content-standards.md` (exercise tiers, checkpoints, further-reading, anti-slop). Skip the other references.

## The spine
`C:\Users\anude\peranu\c-serialization\src\data\docs-by-phase.md` lists every *Effective C* section as `ec:<ch>.<n>` keys with printed page numbers, grouped by topic.
- C topics (P00–P11): `read` = the 4–14 most essential `ec:` keys of that topic, exact keys, with a short note (e.g. `['ec:8.20','byte order — the htonl you will rewrite']`). Others auto-appear as "more to skim".
- Format topics (P10–P24): ALSO put the official spec pages in `read` as absolute URLs (RFC, spec site, encoding doc) found in your searches. List them in a `docsExtra` export too: `[[url, title, phaseNum]]`.
- **Cite book pages inline** in exercises/method wherever a C concept is used, as `(EC p.191)`, so every format topic still points at the book.

## `code` entries
No single repo: use the best real C (or C++) reference implementations as full GitHub blob URLs plus function names, e.g. `['https://github.com/DaveGamble/cJSON/blob/master/cJSON.c — parse_string(), print_number()', 'what to notice']`. 3–6 per topic. URLs must come from a search result or the GitHub tools (mcp__github__get_file_contents / search_code), never memory.

## Exercises
4–6 per topic, ≥1 brutal, each ending in a checkable artifact in `libser/` (test vectors pass, round-trips with the reference lib, fuzz runs N minutes clean, ASan clean). Format topics: implement-it-in-C against the official spec and its test vectors (RFC 8949 App. A, JSONTestSuite, protobuf conformance, etc.), plus one exercise that feeds `libser/bench`.

## Output
Write ONE file `C:\Users\anude\peranu\c-serialization\src\data\phases-<letter>.mjs` (your letter is in your task) exporting:
```js
export const phases = [ { num:'04', title, objective, method:[...], read:[[key,note]], code:[[path,what]], ex:[[tier,title,body]], check:[...], further:[[TYPE,title,url,note]] } ];
export const docsExtra = [[url, title, num]];   // spec URLs used in read (may be [])
export const searched = [[channel, 'what you searched', keptCount]];  // every channel: official docs, GitHub, university courses, YouTube/talks, Hacker News, Reddit, X, blogs, papers, books, forums — 0 when nothing kept
export const capRefs = [[title, url, 'one-line why']];  // 4–8 prior-art projects useful for capstones (benchmarks, fuzzers, schema tools)
```
Use the exact topic titles given in your task. Text short, no durations/days anywhere. `further` 6–10 items from ≥3 channels, TYPE in DOCS SOURCE REPO ISSUE COURSE VIDEO TALK HN REDDIT X BLOG POST PAPER BOOK FORUM TOOL. Make sure the file parses (`node -e "import('file:///C:/Users/anude/peranu/c-serialization/src/data/phases-<letter>.mjs')"`). Reply with a 5-line summary only.
