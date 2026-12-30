// Research agent c: topics P18–P24 (schema-first binary formats, zero-copy, hardening, benchmarking)
const AVRO = 'https://avro.apache.org/docs/1.11.1/specification/';
const CAPNP = 'https://capnproto.org/encoding';
const FBS = 'https://flatbuffers.dev/internals/';
const FLATCC_FMT = 'https://github.com/dvidelabs/flatcc/blob/master/doc/binary-format.md';
const SBE_SPEC = 'https://github.com/FIXTradingCommunity/fix-simple-binary-encoding';
const SBE_PDF = 'https://github.com/FIXTradingCommunity/fix-simple-binary-encoding/blob/master/v1-0-STANDARD/doc/publication/Simple_Binary_Encoding_V1.0_with_Errata_November_2020.pdf';
const SBE_FIELDS = 'https://github.com/FIXTradingCommunity/fix-simple-binary-encoding/blob/master/v1-0-RC4/doc/02FieldEncoding.md';
const CONFLUENT = 'https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html';
const BUF = 'https://buf.build/docs/breaking/rules/';
const PB3 = 'https://protobuf.dev/programming-guides/proto3/';
const INT30 = 'https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/rules/integers-int/int30-c';
const ARR30 = 'https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/rules/arrays-arr/arr30-c/';
const SAF = 'https://github.com/google/fuzzing/blob/master/docs/structure-aware-fuzzing.md';
const FBS_BENCH = 'https://flatbuffers.dev/benchmarks/';
const KLEPP = 'https://martin.kleppmann.com/2012/12/05/schema-evolution-in-avro-protocol-buffers-thrift.html';

export const phases = [
  {
    num: '18',
    title: 'Avro: binary encoding, container files, schema resolution',
    objective: 'Avro writes no tags and no field names, so a datum is unreadable without the writer schema; you will build an encoder, an object container file reader/writer with sync markers, and a reader/writer schema resolver in C.',
    method: [
      'Hand-encode one record in hex before writing any code',
      'Reuse the P05 zigzag varint for <code>long</code>; add block-counted arrays and maps',
      'Write the container file, then recover from a corrupted block via the sync marker',
      'Build the resolver as a compiled plan, not a per-datum schema walk',
    ],
    read: [
      [AVRO, 'Avro spec: binary encoding, object container files, schema resolution, Parsing Canonical Form'],
      [AVRO + '#object-container-files', 'container header: magic Obj\\x01, metadata map, 16-byte sync marker, blocks'],
      [AVRO + '#schema-resolution', 'the reader/writer matching rules you will compile into a plan'],
      [AVRO + '#parsing-canonical-form-for-schemas', 'canonical form + the CRC-64-AVRO (Rabin) fingerprint'],
    ],
    code: [
      ['https://github.com/apache/avro/blob/main/lang/c/src/datafile.c — avro_file_writer_create(), avro_file_reader(), block/sync handling', 'how the writer buffers a block, counts objects, then emits size + sync; how the reader re-syncs'],
      ['https://github.com/apache/avro/blob/main/lang/c/src/resolved-writer.c — avro_resolved_writer_new()', 'resolution compiled once into a tree of per-type handlers; promotion int→long→float→double'],
      ['https://github.com/apache/avro/blob/main/lang/c/src/avro/resolver.h', 'the public resolver API: what avro-c treats as "plan" vs "datum"'],
      ['https://github.com/apache/avro/blob/main/lang/c/src/datum_skip.c — avro_skip_data()', 'skipping writer-only fields: why every type needs a skip() path'],
    ],
    ex: [
      ['warm', 'Hex-encode by hand', 'Encode a record {long id=-3, string name="ok", array&lt;int&gt;=[1,2]} on paper, then make <code>libser/fmt/avro</code> emit exactly those bytes (zigzag via unsigned shifts, EC p.49 and p.86). Artifact: golden-bytes test.'],
      ['warm', 'Canonical form + fingerprint', 'Implement Parsing Canonical Form and CRC-64-AVRO over a tiny JSON schema parser (reuse P10). Artifact: fingerprints match those printed by avro-tools for 5 schemas.'],
      ['deep', 'Object container file', 'Write and read <code>.avro</code> files with null and deflate codecs, block counts as zigzag longs, random 16-byte sync (fread/fseek, EC p.180 and p.188). Artifact: avro-c\'s <code>avrocat</code> reads your file; you read one written by avro-c.'],
      ['deep', 'Block-count arrays with negative counts', 'Support the spec\'s negative block count (followed by byte size) on read so the reader can skip a whole block without decoding. Artifact: skip test on a 10^6-item array runs without touching items.'],
      ['brutal', 'Compiled resolver', 'Compile (writer, reader) schemas into a flat opcode plan: read, skip, promote, default, union-branch-map, enum-symbol-map; then execute it per datum with no schema walking. Artifact: 30 resolution cases from the spec pass, mismatches return errors not UB, ASan clean (EC p.253).'],
      ['deep', 'Bench feed: Avro vs protobuf size', 'Add Avro to <code>libser/bench</code> with the shared corpus; record bytes/record with and without container overhead. Artifact: a row in the size table.'],
    ],
    check: [
      'Why does avro-c\'s datafile reader need the sync marker even when no block is corrupted?',
      'In avro-c\'s resolver, how is a writer union mapped onto a reader non-union, and when does that fail?',
      'Which schema attributes does Parsing Canonical Form strip, and why must field order survive?',
    ],
    further: [
      ['BLOG', 'Schema evolution in Avro, Protocol Buffers and Thrift (Kleppmann)', KLEPP, 'the classic side-by-side byte layouts of one record in three formats'],
      ['BLOG', 'Why Apache Avro needs two schemas', 'https://pierrezemb.fr/posts/why-apache-avro-needs-two-schemas/', 'clear walk-through of writer vs reader schema and single-object encoding'],
      ['SOURCE', 'Formal specification for Avro Schema', 'https://gist.github.com/opwvhk/38481bf19a175a86c703d8ba0ab08866', 'a stricter restatement of the encodings, useful when the spec is vague'],
      ['DOCS', 'Avro 1.11.0 spec (fingerprints section)', 'https://avro.apache.org/docs/1.11.0/spec.html', 'older single-page spec; handy for grep'],
      ['FORUM', 'Avro container file without the Java library (StackOverflow)', 'https://stackoverflow.com/questions/7537959/in-java-how-can-i-create-an-equivalent-of-an-apache-avro-container-file-without', 'what people get wrong when hand-rolling the container'],
      ['BLOG', 'Apache Avro: a data serialization system (Xebia)', 'https://xebia.com/blog/apache-avro/', 'single-object encoding and fingerprint prefix explained'],
    ],
  },
  {
    num: '19',
    title: 'Schema evolution and compatibility rules, across every format',
    objective: 'Every format answers "what may change without breaking old readers" differently; you will build one compatibility checker in libser that encodes protobuf, Thrift, Avro, Cap\'n Proto and SBE rules and proves them with cross-version round trips.',
    method: [
      'Tabulate add/remove/rename/retype per format before coding',
      'Generate v1 and v2 schemas; encode with one, decode with the other',
      'Map each rule to Confluent\'s BACKWARD/FORWARD/FULL and buf\'s WIRE category',
      'Encode the table as data so the checker is format-agnostic',
    ],
    read: [
      [PB3 + '#updating', 'protobuf: updating a message type, reserved numbers and names, wire-compatible type swaps'],
      [BUF, 'buf breaking rules: FILE, PACKAGE, WIRE_JSON, WIRE categories'],
      [CONFLUENT, 'Confluent: BACKWARD, FORWARD, FULL and their _TRANSITIVE variants'],
      [AVRO + '#schema-resolution', 'Avro: defaults, promotion, aliases'],
      ['https://capnproto.org/language.html#evolving-your-protocol', 'Cap\'n Proto: ordinal rules, what may grow'],
    ],
    code: [
      ['https://github.com/capnproto/capnproto/blob/v2/c++/src/capnp/schema-loader.c++ — CompatibilityChecker', 'Cap\'n Proto\'s own upgrade checker: struct sizes may only grow, ordinals never reuse'],
      ['https://github.com/apache/avro/blob/main/lang/c/src/resolved-writer.c — avro_resolved_writer_new()', 'what avro-c rejects at plan time vs at datum time'],
      ['https://github.com/confluentinc/schema-registry', 'registry source: the compatibility checkers behind the REST API'],
      ['https://github.com/bufbuild/buf/blob/main/README.md', 'entry point to buf\'s breaking-change implementation'],
    ],
    ex: [
      ['warm', 'Compatibility matrix', 'For 12 changes (add field, remove field, rename, int32→int64, int32→sint32, required→optional, enum value add...) record per format whether old→new and new→old decode. Artifact: <code>libser/test/evolution/matrix.csv</code> generated by a test that actually runs both directions.'],
      ['deep', 'Unknown-field round trip', 'Make libser/pb and libser/thrift preserve unknown fields on decode→re-encode (store raw spans, EC p.127 flexible arrays). Artifact: v2 message passed through a v1 hop comes out byte-identical.'],
      ['deep', 'Reserved enforcement', 'Teach libser\'s schema loader <code>reserved</code> ranges and names and refuse a schema that reuses one. Artifact: tests derived from protobuf\'s "updating" rules.'],
      ['brutal', 'libser-compat: a mini schema registry check', 'Implement BACKWARD, FORWARD, FULL and *_TRANSITIVE over a version list for Avro and protobuf schemas, rules as table data (EC p.207 _Generic dispatch optional). Artifact: agrees with buf breaking (WIRE) and Confluent\'s checker on 40 generated pairs.'],
      ['deep', 'Bench feed: evolution cost', 'Measure decode time with 0%, 20%, 50% unknown/skipped fields per format. Artifact: evolution column in <code>libser/bench</code>.'],
    ],
    check: [
      'Why is int32→sint32 wire-incompatible in protobuf while int32→int64 is safe?',
      'In Cap\'n Proto\'s CompatibilityChecker, what happens when a struct\'s data section shrinks?',
      'Why is FULL_TRANSITIVE strictly stronger than FULL when only adjacent versions are checked?',
    ],
    further: [
      ['BLOG', 'Schema evolution in Avro, Protocol Buffers and Thrift (Kleppmann)', KLEPP, 'how tags vs field names decide what can evolve'],
      ['BOOK', 'Designing Data-Intensive Applications, 1st ed. ch. 4 / 2nd ed. ch. 5 “Encoding and Evolution”: “The Merits of Schemas” and “Modes of Dataflow”', 'https://dataintensive.net/', 'the canonical overview of forward/backward compatibility'],
      ['VIDEO', 'Schema Compatibility | Schema Registry 101', 'https://www.youtube.com/watch?v=vQ4mPepAM7Q', 'Confluent walk-through of each compatibility mode'],
      ['DOCS', 'Confluent: Schema Compatibility pattern', 'https://developer.confluent.io/patterns/event-stream/schema-compatibility/', 'short pattern page with producer/consumer upgrade order'],
      ['FORUM', 'FULL vs FULL_TRANSITIVE (StackOverflow)', 'https://stackoverflow.com/questions/53224005/difference-between-full-compatibility-and-transitive-full-compatibility', 'worked counterexample'],
      ['DOCS', 'buf: detecting breaking changes', 'https://buf.build/docs/breaking/', 'how buf diffs images, not text'],
      ['BLOG', 'Avro schema evolution strategies on Kafka', 'https://tkaszuba.medium.com/avro-schema-evolution-strategies-on-kafka-3c072a9a5347', 'practitioner view of deploy ordering'],
      ['PAPER', 'Managing schema evolution and backward compatibility in Kafka', 'https://ijcsmc.com/docs/papers/March2026/V15I3202652.pdf', 'recent survey; skim for taxonomy'],
    ],
  },
  {
    num: '20',
    title: 'Cap\'n Proto: pointers, segments, packing',
    objective: 'Cap\'n Proto\'s wire form is its in-memory form: 64-bit struct, list and far pointers over word-aligned segments; you will write a reader with traversal and nesting limits, a builder, and the packing codec.',
    method: [
      'Decode a pointer word by hand: offset, kind, sizes',
      'Read before you build; read with bounds checks from day one',
      'Implement far pointers and multi-segment framing next',
      'Add packing last as a separate stream codec',
    ],
    read: [
      [CAPNP, 'encoding spec: struct/list/far/capability pointers, segments, packing, traversal limit'],
      [CAPNP + '#serialization-over-a-stream', 'segment table framing: count-1, sizes, padding'],
      [CAPNP + '#packing', 'tag byte + nonzero bytes, 0x00 and 0xFF run tags'],
      [CAPNP + '#security-considerations', 'amplification, traversal limit, nesting limit'],
    ],
    code: [
      ['https://github.com/opensourcerouting/c-capnproto/blob/master/lib/capn.c — capn_getp(), pointer decode, far-pointer follow', 'a pure-C reader; compare its bounds checks with the C++ ones'],
      ['https://github.com/opensourcerouting/c-capnproto/blob/master/lib/capn-stream.c — capn_deflate()/capn_inflate()', 'packing in C; note how it handles 0xFF runs'],
      ['https://github.com/opensourcerouting/c-capnproto/blob/master/lib/capn-malloc.c', 'segment allocation and stream framing'],
      ['https://github.com/capnproto/capnproto/blob/v2/c++/src/capnp/layout.c++ — WireHelpers::followFars(), boundsCheck()', 'the reference reader; every read is a bounds check plus traversal accounting'],
      ['https://github.com/capnproto/capnproto/blob/v2/c++/src/capnp/serialize-packed.c++', 'reference packing; compare against the C version'],
      ['https://github.com/capnproto/capnproto/blob/v2/c++/src/capnp/arena.c++', 'ReaderArena: segment lookup and the read limiter'],
    ],
    ex: [
      ['warm', 'Pointer decoder', 'Write <code>capnp_ptr_decode(uint64_t)</code> returning kind, offset (signed 30-bit, sign-extend without UB, EC p.52), data/pointer sizes. Artifact: table test over 20 words from <code>capnp encode</code> output.'],
      ['deep', 'Bounds-checked reader', 'Read structs and lists (all element sizes incl. composite with tag word) from a segment array; every dereference checked with pointer arithmetic kept in-range (EC p.94, ARR30-C). Artifact: reads messages produced by <code>capnp encode</code>; ASan clean.'],
      ['deep', 'Far pointers and multi-segment', 'Support single and double-far landing pads and the stream segment table. Artifact: reads a message forced to 8 segments by a tiny first-segment size in the C++ builder.'],
      ['brutal', 'Amplification-proof reader', 'Add traversal limit (words) and nesting limit; craft a message where one list is pointed to 10^6 times and a 64-deep recursion. Artifact: both rejected with error codes, fuzz 30 min clean with libFuzzer (see P23).'],
      ['deep', 'Packing codec', 'Implement pack/unpack as a streaming codec on <code>ser_buf</code>, byte-identical to the C++ packer. Artifact: round trip + equality on 100 random messages.'],
      ['warm', 'Bench feed: zero-copy access', 'Add "decode+read 3 fields" for capnp packed and unpacked to the bench. Artifact: rows in <code>libser/bench</code>.'],
    ],
    check: [
      'In layout.c++, why does a double-far pointer need a second word in its landing pad?',
      'How does the traversal limit stop amplification when the same list is pointed at many times?',
      'Why does a composite list carry a tag word, and what does c-capnproto do if the tag disagrees with the pointer\'s word count?',
    ],
    further: [
      ['DOCS', 'Cap\'n Proto FAQ', 'https://capnproto.org/faq.html', 'why packing exists and when to use it'],
      ['BLOG', 'Cap\'n Proto, FlatBuffers, and SBE (Varda)', 'https://capnproto.org/news/2014-06-17-capnproto-flatbuffers-sbe.html', 'the author\'s own feature-by-feature comparison'],
      ['BLOG', 'Out-of-bounds memory access bug in capnproto-rust/c++', 'https://dwrensha.github.io/capnproto-rust/2022/11/30/out_of_bounds_memory_access_bug.html', 'a real fuzz-found bounds bug in this exact code path'],
      ['SOURCE', 'go-capnp segment.go', 'https://github.com/capnproto/go-capnp/blob/main/segment.go', 'a third reader implementation to diff your checks against'],
      ['HN', 'Cap\'n Proto vs protobuf zero-copy discussion', 'https://news.ycombinator.com/item?id=23588844', 'Varda explains why protobuf cannot be zero-copy'],
      ['HN', 'Critique: "I wouldn\'t recommend Capnp"', 'https://news.ycombinator.com/item?id=36909472', 'the honest downsides of zero-copy in practice'],
      ['VIDEO', 'Protocol Buffers with Kenton Varda', 'https://www.youtube.com/watch?v=Eg1YQ4V_Ouo', 'from protobuf v2 to Cap\'n Proto, by their author'],
      ['REDDIT', 'Cap\'n Proto 1.0 is released', 'https://www.reddit.com/r/programming/comments/15c2hks/capn_proto_10_is_released/', 'community reactions and use cases'],
    ],
  },
  {
    num: '21',
    title: 'FlatBuffers: vtables, offsets and the verifier',
    objective: 'FlatBuffers tables find fields through a shared vtable of 16-bit offsets and are built back to front; you will write a builder with vtable dedup, a reader, and a verifier that makes untrusted buffers safe to access.',
    method: [
      'Dump a flatc-built buffer and label every byte',
      'Build a downward-growing buffer before any table logic',
      'Write the verifier before trusting your reader with fuzz input',
      'Diff your verifier rules against flatcc\'s verifier.c',
    ],
    read: [
      [FBS, 'FlatBuffers internals: uoffset/soffset, vtables, tables, structs, vectors, alignment'],
      [FLATCC_FMT, 'flatcc binary format: the most precise byte-level description, incl. verifier rules'],
      ['https://flatbuffers.dev/languages/c/', 'flatcc as the C implementation'],
      ['https://flatbuffers.dev/schema/', 'schema: deprecated, required, nested_flatbuffer'],
    ],
    code: [
      ['https://github.com/dvidelabs/flatcc/blob/master/src/runtime/verifier.c — flatcc_verify_table_field(), vtable and vector checks', 'every check a verifier must do: alignment, bounds, depth, vtable size'],
      ['https://github.com/dvidelabs/flatcc/blob/master/include/flatcc/flatcc_verifier.h', 'error codes: one per way a buffer can lie'],
      ['https://github.com/dvidelabs/flatcc/blob/master/src/compiler/codegen_c_verifier.c', 'how per-table verifiers are generated from schema'],
      ['https://github.com/google/flatbuffers/blob/master/include/flatbuffers/verifier.h — Verifier::VerifyTableStart(), VerifyVectorOrString()', 'the C++ verifier: depth and table-count limits'],
      ['https://github.com/google/flatbuffers/blob/master/include/flatbuffers/vector_downward.h', 'the back-to-front buffer; growth copies data to the end'],
      ['https://github.com/google/flatbuffers/blob/master/include/flatbuffers/flatbuffer_builder.h — StartTable(), EndTable()', 'EndTable writes the vtable and dedups against earlier ones'],
    ],
    ex: [
      ['warm', 'Label a buffer', 'Build a Monster with <code>flatc</code>, then write <code>fbsdump</code> that prints root offset, vtable, each field\'s location. Artifact: annotated dump matching <code>flatc --annotate</code>.'],
      ['deep', 'Downward builder', 'Implement a back-to-front <code>ser_buf</code> variant with alignment padding (EC p.41 alignment, p.121 realloc moving the tail). Artifact: your builder\'s bytes equal flatc\'s for 5 tables.'],
      ['deep', 'Vtable dedup', 'In EndTable, hash and reuse identical vtables. Artifact: a 1,000-row vector of one table type emits exactly one vtable; size test.'],
      ['brutal', 'Verifier', 'Implement a verifier with alignment, bounds, string NUL, vector length overflow (INT30-C), max depth and max tables; reader only runs after verify. Artifact: agrees with flatcc verifier on fuzz corpus; libFuzzer 30 min clean (P23).'],
      ['warm', 'Bench feed', 'Add encode, verify, and verify+read timings to the bench. Artifact: three rows; note verify cost relative to decode-free access.'],
    ],
    check: [
      'Why is a soffset to the vtable signed, and what does flatcc\'s builder do differently with vtable placement?',
      'Which verifier.c check prevents a vector length from overflowing when multiplied by element size?',
      'Why must FlatBuffers finish a child object before starting its parent?',
    ],
    further: [
      ['DOCS', 'FlatBuffers tutorial', 'https://flatbuffers.dev/tutorial/', 'builder API order shows the back-to-front constraint'],
      ['DOCS', 'Racket FlatBuffers: a tour of the format', 'https://docs.racket-lang.org/flatbuffers/index.html', 'an independent implementation\'s concise format tour'],
      ['FORUM', 'FlatBuffers on small MCU targets', 'https://groups.google.com/g/flatbuffers/c/cjUBRMC4kJE', 'why back-to-front hurts incremental allocation'],
      ['HN', 'FlatBuffers: a memory efficient serialization library', 'https://news.ycombinator.com/item?id=7901991', 'launch thread with authors comparing to Cap\'n Proto'],
      ['HN', 'FlexBuffers', 'https://news.ycombinator.com/item?id=23588558', 'schemaless sibling and strong vs weak zero-copy'],
      ['BLOG', 'Cap\'n Proto, FlatBuffers, and SBE', 'https://capnproto.org/news/2014-06-17-capnproto-flatbuffers-sbe.html', 'notes FlatBuffers added a verifier only after launch'],
    ],
  },
  {
    num: '22',
    title: 'SBE and fixed-layout zero-copy (flyweights)',
    objective: 'SBE fixes every field\'s offset in the schema so a C flyweight reads and writes in place with no allocation; you will generate flyweights from SBE XML, including repeating groups and var-data, and check them against real-logic output.',
    method: [
      'Read the field-encoding chapter with a hex dump beside',
      'Write one flyweight by hand before any generator',
      'Respect field order: fixed block, groups, then var-data',
      'Use schema version and blockLength to skip unknown tail',
    ],
    read: [
      [SBE_SPEC, 'FIX SBE spec repository: standard text, XSD, versions'],
      [SBE_PDF, 'SBE v1.0 with errata: message header, groups, var-data, schema extension'],
      [SBE_FIELDS, 'field encoding: primitive types, null values, byte order, enums and bitsets'],
      ['https://real-logic.github.io/simple-binary-encoding/', 'real-logic SBE: design principles and restrictions'],
    ],
    code: [
      ['https://github.com/aeron-io/simple-binary-encoding/blob/master/sbe-tool/src/main/java/uk/co/real_logic/sbe/generation/c/CGenerator.java', 'the C codec generator: what an SBE flyweight looks like in C'],
      ['https://github.com/aeron-io/simple-binary-encoding/blob/master/sbe-tool/src/test/java/uk/co/real_logic/sbe/generation/c/CGeneratorTest.java', 'the generator’s own test: a small one, for infinity literals only'],
      ['https://github.com/FIXTradingCommunity/fix-sbe-examples', 'reference message schemas and sample encodings'],
      ['https://github.com/FIXTradingCommunity/fix-simple-binary-encoding/blob/master/v1-0-RC3/resources/SimpleBinary1-0.xsd', 'the schema grammar your generator must accept'],
    ],
    ex: [
      ['warm', 'Hand flyweight', 'Write <code>car_wrap(buf,len,offset)</code> and getters/setters using memcpy + explicit little-endian (EC p.191, p.28 why not a union). Artifact: reads bytes produced by real-logic\'s Java example.'],
      ['deep', 'Repeating groups and var-data', 'Implement group dimension headers (blockLength, numInGroup), nested groups, var-data length prefixes, with a cursor that refuses out-of-order access. Artifact: cross-decode 10 messages with the generated C from CGenerator.'],
      ['deep', 'Generator in C', 'Parse a subset of the SBE XSD and emit C flyweight headers using X-macros (P11, EC p.202). Artifact: generated code compiles with -Wconversion and passes the hand-flyweight tests.'],
      ['brutal', 'Version-tolerant decoder', 'Decode a v2 message with a v1 flyweight and vice versa using blockLength and sinceVersion, with null values for absent fields. Artifact: matrix test of 4 schema versions; fuzz 30 min clean.'],
      ['warm', 'Bench feed', 'Add SBE encode/decode to the bench; expect near raw-struct numbers. Artifact: rows plus a note on what you gave up for that speed.'],
    ],
    check: [
      'Why does SBE require var-data to come after all groups, and what breaks if it doesn\'t?',
      'How does a v1 decoder skip v2 fields appended to a group\'s fixed block?',
      'What null value does SBE assign to uint8, int32 and char, and why not zero?',
    ],
    further: [
      ['BLOG', 'Simple Binary Encoding (Mechanical Sympathy)', 'https://mechanical-sympathy.blogspot.com/2014/05/simple-binary-encoding.html', 'Thompson\'s design rationale and benchmark'],
      ['DOCS', 'SBE: how a message is laid out', 'https://structure.fi/guides/sbe-message-layout/', 'header, root block, groups, var-data in wire order'],
      ['DOCS', 'Aeron SBE basic sample', 'https://aeron.io/docs/simple-binary-encoding/basic-sample/', 'group size encoder and field ordering rules'],
      ['BLOG', '5 Simple Binary Encoding gotchas', 'https://medium.com/@tommyqq/5-simple-binary-encoding-gotchas-83d77de7bf4f', 'real pitfalls with cursors and groups'],
      ['DOCS', 'CME Group SBE', 'https://cmegroupclientsite.atlassian.net/wiki/spaces/EPICSANDBOX/pages/714113056', 'a production exchange feed using SBE'],
      ['HN', 'Cap\'n Proto, FlatBuffers, SBE all zero-copy', 'https://news.ycombinator.com/item?id=20264569', 'why fixed layout beats varints for CPUs'],
      ['DOCS', 'The Postcard wire format', 'https://postcard.jamesmunns.com/wire-format', 'contrast: compact varint+zigzag, not zero-copy (Rust, embedded)'],
      ['FORUM', 'bincode or postcard?', 'https://users.rust-lang.org/t/is-it-better-to-use-bincode-or-postcard/88740', 'bincode fixed-int vs postcard varint trade-off; Bebop sits nearby'],
    ],
  },
  {
    num: '23',
    title: 'Hardening decoders: fuzzing, CERT C, CVEs in parsers',
    objective: 'Every libser decoder takes attacker bytes; you will give each one a libFuzzer/AFL++ harness, a structure-aware mutator for schema formats, and an audit against the CERT C rules and the CVEs that hit real parsers.',
    method: [
      'Read three real parser CVEs and their fix diffs first',
      'One harness per decoder: decode, re-encode, compare',
      'Seed corpora from official test vectors; keep crashes as regression tests',
      'Audit every length-times-size against INT30-C',
    ],
    read: [
      ['ec:intro.3', 'CERT C: the rule set you audit libser against'],
      ['ec:intro.4', 'CWE: name each bug class (787 out-of-bounds write, 190 overflow, 400 resource)'],
      [INT30, 'INT30-C: unsigned wrap, the root of length*size overflows'],
      [ARR30, 'ARR30-C: out-of-bounds pointers and subscripts (with ARR38-C for library calls)'],
      [SAF, 'structure-aware fuzzing with libFuzzer and libprotobuf-mutator'],
    ],
    code: [
      ['https://github.com/PJK/libcbor/blob/master/oss-fuzz/cbor_load_fuzzer.cc', 'a minimal OSS-Fuzz harness for a C binary decoder; copy its shape'],
      ['https://github.com/davegamble/cjson/blob/6d9f2443ab071f86e5d9b43025a40929ec41c46c/fuzzing/ossfuzz.sh', 'how cJSON builds its fuzzers and seeds the corpus'],
      ['https://github.com/capnproto/capnproto/blob/v2/c++/src/capnp/llvm-fuzzer-testcase.c++', 'Cap\'n Proto\'s fuzz entry point: read under limits, then traverse everything'],
      ['https://github.com/capnproto/capnproto/blob/v2/c++/src/capnp/afl-testcase.c++', 'the AFL variant of the same harness'],
      ['https://github.com/google/libprotobuf-mutator', 'structure-aware mutation driven by a .proto grammar'],
    ],
    ex: [
      ['warm', 'Harness per decoder', 'Add <code>libser/fuzz/fuzz_&lt;fmt&gt;.c</code> with LLVMFuzzerTestOneInput: decode, re-encode, decode, compare (EC p.253 ASan, p.235 flags). Artifact: all 13 harnesses build with -fsanitize=fuzzer,address,undefined.'],
      ['deep', 'Seed corpora and dictionaries', 'Seed from RFC 8949 App. A, JSONTestSuite, protobuf conformance, and write <code>.dict</code> files of tags/magic bytes. Artifact: coverage report (llvm-cov) per decoder, before vs after seeds.'],
      ['deep', 'Reproduce CVE-2015-5237', 'Recreate the protobuf length*size overflow pattern in a scratch copy of libser/pb, find it with your fuzzer, then fix with checked arithmetic (ckd_mul, C23). Artifact: crash input kept as a regression test.'],
      ['brutal', 'Structure-aware fuzzing for schema formats', 'Write a custom mutator (LLVMFuzzerCustomMutator) that mutates a <code>ser_value</code> tree and re-encodes for avro, capnp, fbs, sbe, so inputs pass framing and reach deep code. Artifact: 4 decoders fuzzed 60 min each, zero crashes, coverage above byte-level fuzzing.'],
      ['deep', 'CERT audit', 'Grep every decoder for size arithmetic, signed shifts and memcpy lengths; tag each with INT30-C, INT32-C, ARR30-C/ARR38-C or "ok" (EC p.70 safe conversions, p.251 static analysis). Artifact: <code>libser/SECURITY.md</code> table plus clang-tidy cert-* clean.'],
      ['warm', 'Differential fuzzing', 'Fuzz libser/cbor against libcbor and libser/json against cJSON; any disagreement is a bug in one of them. Artifact: disagreement log triaged.'],
    ],
    check: [
      'In CVE-2015-5237, which multiplication overflowed and why did a 32-bit size make it reachable?',
      'Why does libcbor\'s harness need to free the decoded item on every path, and what would leak detection catch otherwise?',
      'Why does Cap\'n Proto\'s fuzz harness traverse the whole message instead of just reading the root?',
    ],
    further: [
      ['ISSUE', 'CVE-2015-5237: integer overflow in protobuf serialization', 'https://github.com/protocolbuffers/protobuf/issues/760', 'the canonical length*size overflow in a serializer'],
      ['TALK', 'Structure-aware fuzzing for Clang and LLVM (Serebryany)', 'https://llvm.org/devmtg/2017-10/slides/Serebryany-Structure-aware%20fuzzing%20for%20Clang%20and%20LLVM%20with%20libprotobuf-mutator.pdf', 'why byte fuzzers stall on structured input'],
      ['DOCS', 'Trail of Bits libFuzzer guide', 'https://trailofbits.com/skills/libfuzzer/', 'practical harness and corpus advice'],
      ['BLOG', 'When to reach for structure-aware fuzzing', 'https://fuzze.rs/blog/structure-aware-fuzzing', 'decision guide with examples'],
      ['PAPER', 'Grammarinator meets libFuzzer', 'https://www.scitepress.org/Papers/2025/135715/135715.pdf', 'grammar-based in-process fuzzing'],
      ['BLOG', 'Cap\'n Proto out-of-bounds bug found by fuzzing', 'https://dwrensha.github.io/capnproto-rust/2022/11/30/out_of_bounds_memory_access_bug.html', 'a fuzz find in a zero-copy reader'],
      ['DOCS', 'CVE-2015-5237 (Red Hat)', 'https://access.redhat.com/security/cve/cve-2015-5237', 'severity and impact framing'],
      ['BLOG', 'Structure-aware Linux kernel fuzzing with libFuzzer', 'https://r00tkitsmm.github.io/fuzzing/2024/03/27/libffuzzerkernel.html', 'custom mutators beyond userland parsers'],
    ],
  },
  {
    num: '24',
    title: 'Benchmark lab: harness, perf counters and the verdict',
    objective: 'A serialization benchmark is easy to fake; you will build a C harness with warmup, percentiles, allocation counts, size tables and perf counters, run every libser format on one corpus, and publish a defended verdict.',
    method: [
      'Fix the corpus and the questions before timing anything',
      'Measure distributions, not means; report p50/p99',
      'Count allocations and bytes beside every timing',
      'Explain each surprising number with perf stat',
    ],
    read: [
      [FBS_BENCH, 'FlatBuffers C++ benchmarks: decode/traverse/dealloc split, size, transient memory'],
      ['https://github.com/thekvs/cpp-serializers', 'cpp-serializers: the standard cross-library table and its methodology'],
      ['https://capnproto.org/news/2014-06-17-capnproto-flatbuffers-sbe.html#benchmarks', 'Varda on why contrived benchmarks mislead'],
    ],
    code: [
      ['https://github.com/thekvs/cpp-serializers', 'one record type through 10+ libraries; note what "deserialize" means per lib'],
      ['https://github.com/felixguendling/cpp-serialization-benchmark', 'a non-trivial graph corpus: closer to real workloads'],
      ['https://github.com/apache/avro/blob/main/lang/c/src/datafile.c', 'block size choice affects container throughput: a knob to sweep'],
      ['https://github.com/google/flatbuffers/blob/master/include/flatbuffers/flatbuffer_builder.h', 'builder reuse (Clear) vs fresh builder: an allocation-count trap'],
    ],
    ex: [
      ['warm', 'Timing core', 'Write <code>bench_run()</code> with clock_gettime(CLOCK_MONOTONIC), warmup, N samples, p50/p90/p99, and a volatile sink against dead-code elimination (EC p.32). Artifact: stable p50 within 2% across 5 runs.'],
      ['deep', 'Allocation and size columns', 'Route every format through the counting allocator (P08, EC p.118) and record allocs, bytes, and encoded size raw/zstd. Artifact: <code>libser/bench/results/size.csv</code> and <code>alloc.csv</code>.'],
      ['deep', 'perf stat per format', 'Run <code>perf stat -e cycles,instructions,cache-misses,branch-misses</code> per decode loop; compute IPC. Artifact: table explaining one surprise (e.g. capnp vs fbs) with counters.'],
      ['brutal', 'The verdict', 'One harness, one corpus, 13 formats: encode, decode, decode+touch-all, size, allocs, evolution cost (P19), cold vs warm cache (flush a 64 MiB buffer). Artifact: a reproducible report with commands, CPU, compiler flags and a per-use-case recommendation, re-runnable by one script.'],
      ['deep', 'Replicate a published table', 'Reproduce two rows of flatbuffers.dev/benchmarks or cpp-serializers using libser equivalents and explain the gaps. Artifact: side-by-side table with causes.'],
    ],
    check: [
      'In cpp-serializers, which libraries\' "deserialize" does not touch every field, and how does that skew the table?',
      'Why does flatbuffers.dev report decode as 0 and how should your harness make the comparison fair?',
      'Why can a warm-cache benchmark rank Cap\'n Proto above protobuf yet a cold-cache one reverse it on large messages?',
    ],
    further: [
      ['PAPER', 'A Benchmark of JSON-compatible Binary Serialization Specifications (Viotti)', 'https://arxiv.org/abs/2201.03051', 'size-focused benchmark on the SchemaStore corpus'],
      ['REDDIT', 'Benchmarking eight serialization formats in C and C++', 'https://www.reddit.com/r/cpp/comments/1drz3eg/benchmarking_eight_serialization_formats_in_c_and/', 'yyjson, simdjson, flatbuffers and critique in comments'],
      ['BLOG', 'Benchmark of serializers (pkok)', 'https://pkok.github.io/2020/01/28/', 'yas vs capnproto vs flatbuffers with methodology notes'],
      ['BLOG', 'Benchmarking JSON vs Protobuf vs FlatBuffers', 'https://medium.com/@harshiljani2002/benchmarking-data-serialization-json-vs-protobuf-vs-flatbuffers-3218eecdba77', 'a simple baseline to critique'],
      ['BLOG', 'Cap\'n Proto, FlatBuffers, and SBE: benchmarks?', 'https://capnproto.org/news/2014-06-17-capnproto-flatbuffers-sbe.html', 'the argument against contrived benchmarks'],
      ['BOOK', 'Designing Data-Intensive Applications, 1st ed. ch. 4 / 2nd ed. ch. 5 “Encoding and Evolution”: “JSON, XML, and Binary Variants” and “Avro”', 'https://dataintensive.net/', 'the byte counts given for the same record in each format; put yours beside them'],
      ['BLOG', 'Mechanical Sympathy: SBE benchmark', 'https://mechanical-sympathy.blogspot.com/2014/05/simple-binary-encoding.html', 'how a latency-focused team measures codecs'],
    ],
  },
];

export const docsExtra = [
  [AVRO, 'Apache Avro Specification', '18'],
  [CONFLUENT, 'Confluent Schema Registry: Schema Evolution and Compatibility', '19'],
  [BUF, 'buf: Breaking change rules and categories', '19'],
  [PB3, 'Protocol Buffers Language Guide (proto3): Updating a Message Type', '19'],
  [CAPNP, 'Cap\'n Proto Encoding Spec', '20'],
  [FBS, 'FlatBuffers Internals', '21'],
  [FLATCC_FMT, 'flatcc: FlatBuffers Binary Format', '21'],
  [SBE_SPEC, 'FIX Simple Binary Encoding specification (repo)', '22'],
  [SBE_PDF, 'SBE v1.0 with Errata (PDF)', '22'],
  [SBE_FIELDS, 'SBE Field Encoding', '22'],
  [INT30, 'SEI CERT C INT30-C', '23'],
  [ARR30, 'SEI CERT C ARR30-C', '23'],
  [SAF, 'Structure-aware fuzzing with libFuzzer', '23'],
  [FBS_BENCH, 'FlatBuffers C++ Benchmarks', '24'],
];

export const searched = [
  ['official docs', 'Avro spec, Cap\'n Proto encoding, FlatBuffers internals, SBE spec, Confluent compat, buf rules, protobuf updating, CERT C', 14],
  ['GitHub', 'avro-c resolver/datafile, c-capnproto lib, capnproto c++ layout/fuzz, flatcc verifier, flatbuffers headers, SBE CGenerator, libcbor/cJSON fuzzers', 24],
  ['blogs', 'Kleppmann schema evolution, Zemb Avro, Varda comparison, Mechanical Sympathy SBE, capnproto-rust OOB bug, benchmark posts', 12],
  ['Hacker News', 'Cap\'n Proto / FlatBuffers / SBE zero-copy threads', 5],
  ['Reddit', 'Cap\'n Proto 1.0; C/C++ serialization benchmark', 2],
  ['YouTube/talks', 'Schema Registry 101; Varda on protobuf/capnp; Serebryany structure-aware fuzzing', 3],
  ['papers', 'Viotti binary serialization benchmark; Grammarinator; Kafka schema evolution', 3],
  ['forums', 'StackOverflow Avro container, FULL vs FULL_TRANSITIVE; flatbuffers google group; rust-lang users', 4],
  ['issues/CVEs', 'CVE-2015-5237 protobuf, cJSON/libcbor/asn1c CVEs', 2],
  ['books', 'DDIA, “Encoding and Evolution”', 1],
  ['university courses', 'not searched separately (budget)', 0],
  ['X', 'Varda on Cap\'n Web vs zero-copy (seen, not kept)', 0],
];

export const capRefs = [
  ['thekvs/cpp-serializers', 'https://github.com/thekvs/cpp-serializers', 'reference cross-library serialization benchmark to match and beat'],
  ['felixguendling/cpp-serialization-benchmark', 'https://github.com/felixguendling/cpp-serialization-benchmark', 'benchmark on a non-trivial graph corpus'],
  ['Confluent Schema Registry', 'https://github.com/confluentinc/schema-registry', 'prior art for a compatibility-checking registry service'],
  ['buf', 'https://github.com/bufbuild/buf', 'breaking-change detector over compiled schema images'],
  ['Cap\'n Proto (C++)', 'https://github.com/capnproto/capnproto', 'zero-copy RPC reference with fuzz harnesses and traversal limits'],
  ['flatcc', 'https://github.com/dvidelabs/flatcc', 'C FlatBuffers compiler with generated verifiers and JSON parsers'],
  ['libprotobuf-mutator', 'https://github.com/google/libprotobuf-mutator', 'structure-aware fuzzing engine to model a libser mutator on'],
  ['real-logic SBE', 'https://github.com/aeron-io/simple-binary-encoding', 'flyweight codec generator for low-latency messaging'],
];
