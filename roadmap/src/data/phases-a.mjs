// Research letter a: C topics P00-P09 (each C chapter learned by building a libser piece).
export const phases = [
  {
    num: '00',
    title: 'Workbench: toolchain, UB and the libser skeleton',
    objective: 'Stand up the libser repo with a strict C23 build, an opaque ser_buf API and clean linkage, and learn which undefined and implementation-defined behaviours bite byte-level code first.',
    method: [
      'Write the Makefile before any code: c23, -Wall -Wextra -Wconversion, sanitizers.',
      'Declare ser_buf as an incomplete type in ser.h; define it only in buf.c.',
      'List every UB you hit in a NOTES file with its EC page.',
      'Compare cJSON.h public macros against your own export header.'
    ],
    read: [
      ['ec:intro.2', 'what the standard does and does not promise'],
      ['ec:1.2', 'compile and run: the first Makefile target'],
      ['ec:1.10', 'portability: why wire code must not assume a host'],
      ['ec:1.11', 'implementation-defined: right shift of negatives, char signedness'],
      ['ec:1.12', 'unspecified: evaluation order in encoder argument lists'],
      ['ec:1.13', 'undefined: overflow, misaligned loads, out-of-bounds reads'],
      ['ec:10.4', 'data abstraction: ser_buf as an abstract type'],
      ['ec:10.5', 'opaque types: the pattern for ser_buf and ser_arena'],
      ['ec:10.7', 'linkage: static helpers vs exported ser_* symbols'],
      ['ec:10.8', 'structuring a program: core/ fmt/ test/ bench/'],
      ['ec:10.9', 'building the code: libraries, objects, flags']
    ],
    code: [
      ['https://github.com/DaveGamble/cJSON/blob/master/cJSON.h — CJSON_PUBLIC, CJSON_HIDE_SYMBOLS, cJSON_Hooks', 'how a one-file C library controls symbol visibility and lets callers swap the allocator'],
      ['https://github.com/DaveGamble/cJSON/blob/master/cJSON.c — static global_hooks, internal_malloc, cJSON_InitHooks', 'internal linkage keeps helpers private; one hook table routes every allocation'],
      ['https://github.com/redis/redis/blob/3f8a92e4aadece275fb4457451a42749c5bbd720/src/sds.c — sdsnewlen(), sdsfree()', 'a handle that is a plain char* while the header hides before it: an opaque type without a struct tag'],
      ['https://github.com/redis/hiredis/blob/master/hiredis.c — redisContext functions', 'a real public API surface built around one context object']
    ],
    ex: [
      ['warm', 'Strict skeleton build', 'Create libser/ with core/, fmt/, test/, bench/ and a Makefile whose default target builds libser.a with <code>-std=c23 -Wall -Wextra -Wconversion -Werror</code> (EC p.235). Artifact: <code>make</code> and <code>make asan</code> both pass on an empty test.'],
      ['warm', 'Opaque ser_buf', 'Declare <code>typedef struct ser_buf ser_buf;</code> in ser.h with new/free/data/len/append, define the struct only in core/buf.c (EC p.217). Artifact: a test that fails to compile if it touches a field.'],
      ['deep', 'UB gallery for byte code', 'Write six tiny programs: signed overflow in a length sum, misaligned <code>*(uint32_t*)p</code>, shift by 32, <code>char</code> sign extension of 0xFF, out-of-bounds read, unsequenced <code>i++ + i++</code> (EC p.10). Artifact: each one flagged by UBSan or ASan, logged in test/ub/README with the EC page.'],
      ['deep', 'Linkage audit', 'Make every helper in core/ <code>static</code> and export only <code>ser_*</code> (EC p.219). Artifact: <code>nm -g libser.a</code> output checked by a make target that fails on any non-ser_ symbol.'],
      ['brutal', 'Optimiser breaks a bounds check', 'Write <code>if (p + len &lt; p)</code> overflow guards in a decoder stub, compile at -O0 and -O2 with gcc and clang, and show the guard deleted. Rewrite with <code>len &gt; end - p</code>. Artifact: a test in test/ub that feeds len=SIZE_MAX and passes only with the rewrite.']
    ],
    check: [
      'Why does cJSON keep global_hooks static instead of exposing it, and what would break if two libraries linked different hooks?',
      'In sds.c, how does sdsfree find the start of the allocation from the pointer the caller holds?',
      'Which of your six UB programs did -O0 hide, and why does the optimiser get to assume it never happens?'
    ],
    further: [
      ['BLOG', 'A Guide to Undefined Behavior in C and C++, Part 1', 'https://blog.regehr.org/archives/213', 'the classic tour of why UB makes the whole program meaningless'],
      ['REDDIT', 'r/cpp discussion of the Regehr UB guide', 'https://www.reddit.com/r/cpp/comments/9u4lhj/a_guide_to_undefined_behavior_in_c_c/', 'practitioner pushback and extra examples'],
      ['BLOG', 'C++ programmer guide to undefined behavior (PVS-Studio, part 1 of 11)', 'https://pvs-studio.com/en/blog/posts/cpp/1129/', 'long catalogue of UB with analyser findings'],
      ['PAPER', 'Undefined Behavior in C and C++: An Experiment With Desktop Use Cases', 'https://arxiv.org/html/2606.12064v1', 'recent measurement of UB in real programs'],
      ['REPO', 'DaveGamble/cJSON', 'https://github.com/davegamble/cjson', 'small, readable library layout to copy for libser'],
      ['DOCS', 'Redis internals: SDS', 'https://github.com/redis/docs/blob/66f85b752d5b791346337d32663db08295d6c711/content/operate/oss_and_stack/reference/internals/internals-sds.md', 'design notes for the header-before-pointer string'],
      ['GIST', 'What is the Strict Aliasing Rule and Why do we care?', 'https://gist.github.com/shafik/848ae25ee209f698763cffee272a58f8', 'aliasing UB that every byte-level decoder must dodge']
    ].map(f => f[0] === 'GIST' ? ['POST', f[1], f[2], f[3]] : f)
  },
  {
    num: '01',
    title: 'Test bench: assertions, flags, sanitizers, unit tests',
    objective: 'Build the libser test runner around golden hex vectors, static assertions on layouts and ASan/UBSan builds, so every later encoder lands with a byte-exact proof.',
    method: [
      'Write the hex-vector loader before writing any encoder.',
      'Add a static_assert for every layout assumption you make.',
      'Run every test under ASan+UBSan and under gdb once.',
      'Read greatest.h to see how a one-header runner works.'
    ],
    read: [
      ['ec:11.2', 'static_assert: lock sizeof and offsetof assumptions'],
      ['ec:11.3', 'runtime assert vs returning an error from a decoder'],
      ['ec:11.5', 'GCC and Clang flags: the -W set for libser'],
      ['ec:11.7', 'debugging: gdb on a failing round-trip'],
      ['ec:11.8', 'unit testing: structure of the runner'],
      ['ec:11.9', 'static analysis: -fanalyzer, clang --analyze'],
      ['ec:11.10', 'dynamic analysis overview'],
      ['ec:11.11', 'AddressSanitizer: the default test build'],
      ['ec:11.13', 'instrumenting the code'],
      ['ec:11.14', 'reading sanitizer reports']
    ],
    code: [
      ['https://github.com/silentbicycle/greatest/blob/release/greatest.h — GREATEST_MAIN_DEFS, GREATEST_RUN_TEST, ASSERT_EQ_FMT, ASSERT_MEM_EQ', 'a whole runner in macros; note how failures carry file and line'],
      ['https://github.com/redis/redis/blob/3f8a92e4aadece275fb4457451a42749c5bbd720/deps/hiredis/test.c — test_reply_reader()', 'protocol reader tests fed malformed and partial input: the model for decoder negative tests'],
      ['https://github.com/silentbicycle/greatest/blob/release/example_shuffle.c', 'shuffled test order flushes hidden state between tests'],
      ['https://github.com/DaveGamble/cJSON/blob/master/cJSON.c — cJSON_ParseWithLengthOpts()', 'return_parse_end gives tests the exact failure offset to assert on']
    ],
    ex: [
      ['warm', 'Hex vector loader', 'Write <code>test/hexvec.c</code> that parses lines like <code>name: 01 ff 7f</code> into byte arrays and compares against a ser_buf with a hexdump diff on mismatch (EC p.245). Artifact: a self-test vector file that passes and one deliberately wrong vector that prints a readable diff.'],
      ['warm', 'Layout locks', 'Add <code>static_assert</code> on <code>sizeof(uint64_t)==8</code>, <code>CHAR_BIT==8</code> and two’s complement in core/ser.h (EC p.230). Artifact: build fails when you flip one assumption with -D.'],
      ['deep', 'Three build flavours', 'Add <code>make asan</code>, <code>make ubsan</code> (with <code>-fno-sanitize-recover=all</code>) and <code>make analyze</code> (EC p.253). Artifact: CI script running all three; a planted heap overflow in a test helper is caught by asan.'],
      ['deep', 'gdb a byte-order bug', 'Plant a swapped byte in a put_u32be stub, then use gdb with a breakpoint on the failing assertion and <code>x/8xb</code> on the buffer (EC p.241). Artifact: a saved gdb command file that reproduces the inspection.'],
      ['brutal', 'Runner with allocation-failure injection', 'Extend the runner so each test reruns with malloc failing at call 1, 2, ... N through the libser allocator hook; every decoder must return an error, never crash or leak. Artifact: <code>make test-oom</code> clean under ASan with leak detection.']
    ],
    check: [
      'How does greatest report a failing assertion without longjmp, and what does that force on your test bodies?',
      'In the hiredis reader tests, how is a reply split across two feeds checked?',
      'Which UBSan check catches shift-by-width, and why is it not on with plain -fsanitize=address?'
    ],
    further: [
      ['REPO', 'silentbicycle/greatest', 'https://github.com/silentbicycle/greatest', 'single-header C test runner; the shape to copy'],
      ['REPO', 'ThrowTheSwitch/Unity', 'https://github.com/throwtheswitch/unity', 'the other common C test framework, one .c and two headers'],
      ['DOCS', 'Unity: Unit Testing for C', 'https://www.throwtheswitch.org/unity', 'official docs and assertion list'],
      ['BLOG', 'TDD with Unity in C: compiling a C test runner', 'https://warrenmarkham.hashnode.dev/compile-the-c-test-runner', 'step through building a runner by hand'],
      ['REDDIT', 'Best framework for unit testing and mocking embedded projects?', 'https://www.reddit.com/r/embedded/comments/15fzwoj/best_framework_for_unit_testing_and_mocking/', 'practitioner comparison of C test tools'],
      ['DOCS', 'Clang sanitizer special case list', 'https://clang.llvm.org/docs/SanitizerSpecialCaseList.html', 'how to suppress a check narrowly instead of globally'],
      ['DOCS', 'Android: UndefinedBehaviorSanitizer', 'https://source.android.com/docs/security/test/ubsan', 'UBSan and IntSan used at scale in production C'],
      ['HN', 'greatest on Hacker News', 'https://news.ycombinator.com/item?id=7020683', 'discussion of macro-based runners']
    ]
  },
  {
    num: '02',
    title: 'The value model: objects, pointers, structs, unions',
    objective: 'Design ser_value, the tagged union every libser format decodes into and encodes from, and learn objects, pointers, arrays, structs, unions and tags by building it.',
    method: [
      'Sketch ser_value on paper before reading any library type.',
      'Compare msgpack_object, cJSON and jsmntok_t field by field.',
      'Write the deep-equal and the printer before any format.',
      'Keep the tag and the union in one struct always.'
    ],
    read: [
      ['ec:2.1', 'entities: objects vs identifiers vs types'],
      ['ec:2.4', 'swap with pointers: the cursor idiom in miniature'],
      ['ec:2.5', 'object types'],
      ['ec:2.6', 'bool on the wire is not sizeof(bool)'],
      ['ec:2.9', 'void* for opaque payloads'],
      ['ec:2.12', 'pointers: children, strings, bytes'],
      ['ec:2.13', 'arrays and decay: array of ser_value'],
      ['ec:2.14', 'structs: ser_value itself'],
      ['ec:2.15', 'unions: the payload, read only through the active tag'],
      ['ec:2.16', 'tags: struct ser_value vs typedef']
    ],
    code: [
      ['https://github.com/fluent/fluent-bit/blob/11b1abf9ce8eb925d648fd9f78ab688f18750592/lib/msgpack-c/include/msgpack/object.h — msgpack_object_type, msgpack_object_union, msgpack_object_kv', 'the canonical tagged union for a binary format; note the split of positive and negative integers'],
      ['https://github.com/fluent/fluent-bit/blob/11b1abf9ce8eb925d648fd9f78ab688f18750592/lib/msgpack-c/src/objectc.c — msgpack_object_print(), msgpack_object_equal()', 'the switch over the tag that every consumer must write'],
      ['https://github.com/DaveGamble/cJSON/blob/master/cJSON.h — struct cJSON (next, prev, child, type, valuestring, valuedouble)', 'a linked-tree value model with type bit flags instead of a union'],
      ['https://github.com/zserge/jsmn/blob/master/jsmn.h — jsmntok_t, jsmntype_t', 'a value model with no pointers at all: start/end offsets and a size count']
    ],
    ex: [
      ['warm', 'ser_value v1', 'Define <code>ser_value</code> with an enum tag (null, bool, int, uint, float, bytes, str, array, map) and a union payload; bytes/str carry pointer plus length (EC p.28). Artifact: constructors and <code>ser_value_free</code> pass ASan on a nested tree.'],
      ['warm', 'Debug printer', 'Write <code>ser_value_dump(FILE*, const ser_value*)</code> printing a diagnostic notation with escapes for bytes (EC p.23). Artifact: golden text output for ten trees in test/value/.'],
      ['deep', 'Deep equal with float rules', 'Write <code>ser_value_eq</code> that compares maps order-insensitively and treats NaN payloads bit-exactly; compare its choices to <code>msgpack_object_equal</code>. Artifact: 30 equality cases pass.'],
      ['deep', 'Three models, one tree', 'Encode the same document as a cJSON tree, a jsmn token array and a ser_value; measure bytes used per node with sizeof. Artifact: a table in bench/notes listing node size and pointer count for each.'],
      ['brutal', 'Arena-backed flat ser_value', 'Make a second representation where children are 32-bit indices into one array (jsmn style), with conversion both ways to the pointer tree. Artifact: round-trip property test over 10k random trees, ASan clean, and an allocation count of 1 for the flat form.']
    ],
    check: [
      'Why does msgpack_object keep POSITIVE_INTEGER and NEGATIVE_INTEGER as separate tags instead of one int64?',
      'How does jsmn tell a parent its child count without pointers, and what does that cost when you need the Nth child?',
      'In cJSON, which type bit marks a string that the tree does not own, and why does it exist?'
    ],
    further: [
      ['DOCS', 'msgpack-c v2 C overview', 'https://github.com/msgpack/msgpack-c/wiki/v2_0_c_overview', 'msgpack_object, zones and buffers explained'],
      ['DOCS', 'jsmn: the most simple JSON parser in C', 'https://zserge.com/jsmn/', 'the reasoning behind a pointer-free token model'],
      ['REPO', 'zserge/jsmn', 'https://github.com/zserge/jsmn', 'whole parser in one header'],
      ['FORUM', 'MessagePack C API (Stack Overflow)', 'https://stackoverflow.com/questions/12431441/messagepack-c-api', 'how users walk msgpack_object in practice'],
      ['FORUM', 'How do I unpack and extract data properly using msgpack-c', 'https://stackoverflow.com/questions/15393838/how-do-i-unpack-and-extract-data-properly-using-msgpack-c', 'common mistakes reading a tagged union'],
      ['BLOG', 'A simple, arena-backed, generic dynamic array for C', 'https://nullprogram.com/blog/2023/10/05/', 'growable children arrays for the value tree'],
      ['ISSUE', 'msgpack-c with stack only (issue 789)', 'https://github.com/msgpack/msgpack-c/issues/789', 'why value trees force heap use and how embedded users push back']
    ]
  },
  {
    num: '03',
    title: 'Qualifiers, storage and alignment: why memcpy(struct) is not a wire format',
    objective: 'Prove with offsetof dumps that a C struct carries padding, alignment and qualifier baggage that no wire format can share, and use const, restrict, storage classes and attributes to shape libser APIs.',
    method: [
      'Dump every libser struct with offsetof before reasoning about it.',
      'Run pahole on the debug build and compare.',
      'Mark every read-only input const and every hot copy restrict.',
      'Read sds.c headers and count the packed attributes.'
    ],
    read: [
      ['ec:2.17', 'qualifiers overview'],
      ['ec:2.18', 'const on decoder input buffers'],
      ['ec:2.19', 'volatile: not a tool for I/O buffers'],
      ['ec:2.20', 'restrict on put/get copy helpers'],
      ['ec:2.22', 'storage duration: static tables of tag names'],
      ['ec:2.24', 'static: internal linkage and persistent state'],
      ['ec:2.27', 'constexpr: compile-time wire constants'],
      ['ec:2.31', 'typeof for generic put helpers'],
      ['ec:2.32', 'alignment: why struct copies carry holes'],
      ['ec:2.34', 'attributes: [[nodiscard]] on decode results'],
      ['ec:A.1', 'C23 attribute list'],
      ['ec:A.3', 'integer constant expressions in static_assert']
    ],
    code: [
      ['https://github.com/redis/redis/blob/3f8a92e4aadece275fb4457451a42749c5bbd720/src/sds.c — sdshdr8..sdshdr64 (via sds.h), SDS_HDR, sdsReqType()', 'packed headers chosen by size class; the flags byte at s[-1] has no padding to hide behind'],
      ['https://github.com/sqlite/sqlite/blob/master/src/sqliteInt.h — ROUND8, EIGHT_BYTE_ALIGNMENT', 'how a portable engine reasons about alignment without trusting struct layout'],
      ['https://github.com/fluent/fluent-bit/blob/11b1abf9ce8eb925d648fd9f78ab688f18750592/lib/msgpack-c/include/msgpack/object.h — msgpack_object, msgpack_object_kv', 'measure its padding on x86-64 vs 32-bit with offsetof'],
      ['https://github.com/nanopb/nanopb/blob/0.4.9.1/pb_decode.c — pb_istream_t usage, const pb_msgdesc_t', 'const descriptors in static storage drive decoding instead of struct memcpy']
    ],
    ex: [
      ['warm', 'offsetof dumper', 'Write a macro <code>DUMP_LAYOUT(T, f1, f2, ...)</code> that prints size, alignof and each field offset and gap (EC p.41). Artifact: dumps of ser_value and three wire-ish structs in test/layout.txt.'],
      ['warm', 'The memcpy(struct) failure', 'memcpy a <code>struct { uint8_t t; uint32_t n; uint16_t k; }</code> to a file on x86-64 and read it back on a 32-bit or big-endian build (qemu or -m32). Artifact: a hexdump showing the padding bytes and the mismatch, plus the field-by-field encoder that fixes it.'],
      ['deep', 'Padding leaks', 'Show that uninitialised padding bytes leak heap or stack data into a memcpy-serialised struct, then fix with explicit field encoding. Artifact: a test where MSan or valgrind flags the leak and the fixed version is clean.'],
      ['deep', 'const and restrict on the core API', 'Annotate every core function: inputs <code>const uint8_t *restrict</code>, outputs non-const, results <code>[[nodiscard]]</code> (EC p.33, p.44). Artifact: gcc -O2 assembly diff of <code>ser_copy</code> before and after restrict.'],
      ['brutal', 'Layout fuzzer', 'Generate random struct definitions, compile each with gcc and clang at -m32/-m64, dump offsets, and diff against a pure-C model of the System V layout rules you write. Artifact: 1000 generated structs agree with your model.']
    ],
    check: [
      'Why does sds use packed header structs when the rest of Redis does not, and what alignment does that give the string data?',
      'What does ROUND8 in sqliteInt.h protect against when SQLite carves objects out of one allocation?',
      'Which offsetof gap in msgpack_object changes between 32-bit and 64-bit builds, and why?'
    ],
    further: [
      ['BLOG', 'The Lost Art of Structure Packing', 'http://www.catb.org/esr/structure-packing/', 'alignment, padding and reordering with pahole'],
      ['HN', 'The Lost Art of Structure Packing (2018) on HN', 'https://news.ycombinator.com/item?id=22995171', 'debate on packing vs wire formats'],
      ['BLOG', 'C Structure Padding Initialization (Memfault Interrupt)', 'https://interrupt.memfault.com/blog/c-struct-padding-initialization/', 'padding bytes leaking and how to zero them'],
      ['TOOL', 'pahole man page', 'https://linux.die.net/man/1/pahole', 'shows struct holes from DWARF'],
      ['POST', 'What is the Strict Aliasing Rule and Why do we care?', 'https://gist.github.com/shafik/848ae25ee209f698763cffee272a58f8', 'memcpy as the blessed way to type-pun'],
      ['VIDEO', 'C Strict Aliasing, restrict and Type Punning', 'https://www.youtube.com/watch?v=-Kptz5LUGzg', 'restrict and aliasing walked through in C'],
      ['REDDIT', 'How best to avoid strict aliasing UB', 'https://www.reddit.com/r/C_Programming/comments/1ewcjgi/how_best_to_avoid_strict_aliasing_undefined/', 'real case of casting buffers to structs']
    ]
  },
  {
    num: '04',
    title: 'Integers, bits and endianness: hand-rolled fixed-width binary',
    objective: 'Write put_u16be through get_u64le in core/endian.h with shifts and masks only, no UB and no host byte-order test, and learn unsigned and signed integers, two\'s complement and C23 bit utilities on the way.',
    method: [
      'Write get_u32le from bytes before reading any library.',
      'Check every shift operand is unsigned and narrower than its width.',
      'Look at the -O2 assembly: it must become one load.',
      'Compare against sqlite3Get4byte and pb_decode_fixed32.'
    ],
    read: [
      ['ec:3.2', 'padding, width, precision of integer types'],
      ['ec:3.5', 'unsigned: wraparound is defined, use it'],
      ['ec:3.6', 'signed: two\'s complement in C23, overflow still UB'],
      ['ec:3.7', '_BitInt for odd wire widths'],
      ['ec:3.8', 'integer constants: suffixes on masks'],
      ['ec:4.15', 'bitwise operators'],
      ['ec:4.17', 'shift: the width and sign traps'],
      ['ec:4.18', 'AND masks'],
      ['ec:4.20', 'OR to assemble bytes'],
      ['ec:8.20', 'byte order — the htonl you will rewrite'],
      ['ec:A.9', 'C23 integer representation rules'],
      ['ec:A.11', 'stdbit.h: stdc_leading_zeros, endian macros']
    ],
    code: [
      ['https://github.com/sqlite/sqlite/blob/master/src/util.c — sqlite3Get4byte(), sqlite3Put4byte()', 'big-endian load with compiler-specific fast paths and a portable fallback'],
      ['https://github.com/nanopb/nanopb/blob/0.4.9.1/pb_decode.c — pb_decode_fixed32(), pb_decode_fixed64()', 'little-endian assembly from bytes, with a memcpy fast path gated on endianness'],
      ['https://github.com/intel/tinycbor/blob/main/src/cborparser.c — extract_number_and_advance(), _cbor_value_decode_int64_internal()', 'big-endian CBOR argument widths 1/2/4/8 decoded from a cursor'],
      ['https://github.com/Maratyszcza/FP16/blob/master/include/fp16/fp16.h — fp32_to_bits(), fp32_from_bits()', 'bit-casting a float to uint32_t without aliasing UB']
    ],
    ex: [
      ['warm', 'core/endian.h', 'Write <code>put_u16be..put_u64le</code> and <code>get_*</code> as static inline functions using only <code>uint8_t</code> shifts and OR (EC p.86, p.191). Artifact: golden vectors for 0, 1, max and 0x0102..08 pass in all 12 functions.'],
      ['warm', 'Shift trap hunt', 'Write <code>get_u32be</code> the naive way with <code>p[0] &lt;&lt; 24</code> on <code>uint8_t</code> and show the int promotion makes 0x80 UB (EC p.66). Artifact: UBSan report, then the fixed cast version passes.'],
      ['deep', 'Assembly check', 'Compile endian.h at -O2 for x86-64 and aarch64 (godbolt or cross gcc) and confirm each get is one load (plus bswap where needed). Artifact: annotated asm in bench/notes/endian.md.'],
      ['deep', 'Signed fields on the wire', 'Add <code>get_i32be</code> that converts via unsigned without implementation-defined behaviour, and test INT32_MIN round-trip (EC p.52). Artifact: exhaustive test over all 65536 i16 values and 1M random i64.'],
      ['brutal', 'Big-endian CI', 'Run the whole endian test suite under qemu-user for a big-endian target (s390x or mips) with the same source. Artifact: <code>make test-be</code> passes, proving no host byte-order dependence.']
    ],
    check: [
      'In sqlite3Get4byte, which compile-time condition picks the builtin bswap path and what does the fallback look like?',
      'Why does pb_decode_fixed32 only memcpy directly on little-endian hosts?',
      'Why is <code>(uint32_t)p[0] &lt;&lt; 24</code> safe while <code>p[0] &lt;&lt; 24</code> is not?'
    ],
    further: [
      ['BLOG', 'The byte order fallacy', 'https://commandcenter.blogspot.com/2012/04/byte-order-fallacy.html', 'Pike: never ask the host byte order, assemble bytes'],
      ['REDDIT', 'The byte order fallacy on r/C_Programming', 'https://www.reddit.com/r/C_Programming/comments/bjuk3v/the_byte_order_fallacy/', 'counterpoints about performance and aliasing'],
      ['HN', 'The Byte Order Fallacy on HN', 'https://news.ycombinator.com/item?id=41554230', 'argument for little-endian wire defaults'],
      ['FORUM', 'The byte order fallacy (2012) on lobste.rs', 'https://lobste.rs/s/e2pfcs/byte_order_fallacy_2012', 'compiler output discussion'],
      ['REPO', 'projg2/portable-endianness', 'https://github.com/projg2/portable-endianness', 'UB-free endian snippets to compare with yours'],
      ['PAPER', 'N3074: More Modern Bit Utilities', 'https://www.open-std.org/jtc1/sc22/wg14/www/docs/n3074.htm', 'WG14 rationale behind stdbit.h'],
      ['FORUM', 'How to write endian agnostic C/C++ code?', 'https://stackoverflow.com/questions/13994674/how-to-write-endian-agnostic-c-c-code', 'common answers and their pitfalls']
    ]
  },
  {
    num: '05',
    title: 'Varints and zigzag: conversions, operators, pointer arithmetic',
    objective: 'Implement LEB128/protobuf varints, zigzag and SQLite-style prefix varints over a bounds-checked cursor, and master integer promotions, conversions, overflow and pointer arithmetic in the process.',
    method: [
      'Write the cursor struct (p, end) before the varint.',
      'Prove every loop terminates on 10 bytes or end.',
      'Diff your decoder against pb_decode_varint on the same bytes.',
      'Read the conversion chapters with -Wconversion warnings open.'
    ],
    read: [
      ['ec:3.15', 'arithmetic conversion overview'],
      ['ec:3.17', 'integer promotions: uint8_t becomes int'],
      ['ec:3.18', 'usual arithmetic conversions: signed meets unsigned'],
      ['ec:3.19', 'worked example of implicit conversion'],
      ['ec:3.20', 'safe conversions: narrowing a decoded u64'],
      ['ec:4.6', 'order of evaluation in cursor expressions'],
      ['ec:4.7', 'unsequenced *p++ pitfalls'],
      ['ec:4.10', 'arithmetic operators and overflow'],
      ['ec:4.22', 'casts: where they hide bugs'],
      ['ec:4.26', 'compound assignment: |= with shifts'],
      ['ec:4.28', 'pointer arithmetic: p + n past end is UB']
    ],
    code: [
      ['https://github.com/nanopb/nanopb/blob/0.4.9.1/pb_decode.c — pb_decode_varint32_eof(), pb_decode_varint(), pb_decode_svarint()', 'overlong and overflow checks, plus zigzag decode in one line'],
      ['https://github.com/sqlite/sqlite/blob/master/src/util.c — sqlite3PutVarint(), sqlite3GetVarint(), sqlite3GetVarint32()', 'a big-endian prefix varint whose ninth byte carries 8 bits'],
      ['https://github.com/sqlite/sqlite/blob/master/src/sqliteInt.h — getVarint32, putVarint32 macros', 'single-byte fast path inlined before the call'],
      ['https://github.com/intel/tinycbor/blob/main/src/cborparser.c — extract_number_and_advance()', 'CBOR chooses a length prefix instead of continuation bits: compare cost']
    ],
    ex: [
      ['warm', 'ser_cursor', 'Define <code>ser_cursor { const uint8_t *p, *end; }</code> with <code>need(c, n)</code> written as <code>n &lt;= (size_t)(c-&gt;end - c-&gt;p)</code> (EC p.94). Artifact: tests for n=0, exact fit and SIZE_MAX.'],
      ['warm', 'LEB128 and zigzag', 'Write <code>put_uvarint/get_uvarint</code> and <code>zigzag64</code> using only unsigned arithmetic (EC p.66). Artifact: protobuf docs vectors (150 encodes to 96 01; -500 zigzag gives 999) pass.'],
      ['deep', 'Reject overlong and overflowing input', 'Make get_uvarint reject 11-byte varints, a 10th byte above 1 and non-minimal encodings behind a flag; compare with nanopb. Artifact: 20 negative vectors return the right error code.'],
      ['deep', 'SQLite varint', 'Implement the SQLite 1..9 byte varint and cross-check against <code>sqlite3PutVarint</code> by linking the amalgamation in test/. Artifact: 1M random u64 encode identically.'],
      ['brutal', 'Fast varint decode', 'Write a branch-reduced decoder (8-byte load, find terminator with stdc_trailing_zeros, mask) that never reads past end, and fuzz it against the simple one. Artifact: libFuzzer differential run 10 minutes clean, bench shows ns per varint for both.']
    ],
    check: [
      'How does pb_decode_varint32_eof tell a clean end of stream from a truncated varint?',
      'Why does SQLite put the ninth byte as a full 8 bits instead of 7?',
      'In zigzag decode <code>(n &gt;&gt; 1) ^ -(n &amp; 1)</code>, which operand must be unsigned and why?'
    ],
    further: [
      ['DOCS', 'Protocol Buffers: Encoding', 'https://protobuf.dev/programming-guides/encoding/', 'official varint and zigzag spec with examples'],
      ['BLOG', 'How Protobuf Works: The Art of Data Encoding', 'https://victoriametrics.com/blog/go-protobuf/', 'why -1 costs 10 bytes without zigzag'],
      ['BLOG', 'Demystifying the protobuf wire format, Part 2', 'https://kreya.app/blog/protocolbuffers-wire-format-part-2/', 'sint32 vs int32 on the wire'],
      ['BLOG', 'VarInt Encoding Guide: LEB128, Protobuf Varint, and ZigZag', 'https://devtoys.pro/blog/varint-encoding-guide', 'side-by-side variants'],
      ['HN', 'Protobuf and zigzag encoding thread', 'https://news.ycombinator.com/item?id=33746624', 'history and alternatives'],
      ['BLOG', 'Protobuf Tip #10: Choosing the right integer type', 'https://buf.build/blog/choosing-the-right-protobuf-integer-type', 'when each encoding wins'],
      ['FORUM', 'Google Protocol Buffers: ZigZag Encoding', 'https://stackoverflow.com/questions/4533076/google-protocol-buffers-zigzag-encoding', 'derivation of the bit trick']
    ]
  },
  {
    num: '06',
    title: 'Floats on the wire: IEEE 754, half floats, round-trip text',
    objective: 'Move floats through libser bit-exactly: bit-cast float and double, convert to and from CBOR half precision, keep NaN and infinity intact, and print the shortest text that reads back to the same bits.',
    method: [
      'Print bit patterns with %a before touching any converter.',
      'Write half-to-float first; it is the easy direction.',
      'Test exhaustively where the space is small (all 65536 halves).',
      'Read d2s.c after your own %.17g round-trip works.'
    ],
    read: [
      ['ec:3.9', 'floating-point representation'],
      ['ec:3.10', 'float types and encodings'],
      ['ec:3.11', 'the C floating-point model: FLT_EVAL_METHOD'],
      ['ec:3.12', 'arithmetic: rounding during conversion'],
      ['ec:3.13', 'values: NaN, infinity, subnormals'],
      ['ec:3.14', 'floating constants, hex floats'],
      ['ec:A.12', 'C23 IEEE support: _Float16 and friends']
    ],
    code: [
      ['https://github.com/Maratyszcza/FP16/blob/master/include/fp16/fp16.h — fp16_ieee_to_fp32_value(), fp16_ieee_from_fp32_value()', 'branch-free half conversion that handles subnormals via float arithmetic tricks'],
      ['https://github.com/ulfjack/ryu/blob/master/ryu/d2s.c — d2d(), to_chars(), d2s_buffered_n()', 'shortest round-trip decimal using only 64/128-bit integer math'],
      ['https://github.com/DaveGamble/cJSON/blob/master/cJSON.c — print_number()', 'the pragmatic %1.15g then %1.17g fallback, and why it is not shortest'],
      ['https://github.com/intel/tinycbor/blob/main/src/cborparser.c — float and half-float value getters', 'how a CBOR decoder exposes half floats without a native type']
    ],
    ex: [
      ['warm', 'Bit casts', 'Write <code>f64_to_bits/bits_to_f64</code> with memcpy and show the union and pointer-cast versions in a comment with the rule each breaks (EC p.59). Artifact: NaN payload 0x7ff8000000000123 survives a round-trip.'],
      ['warm', 'Exhaustive half decode', 'Write <code>half_to_float</code> and compare all 65536 inputs with <code>fp16_ieee_to_fp32_value</code> bit for bit. Artifact: test passes, including signalling NaNs.'],
      ['deep', 'float to half with correct rounding', 'Write round-to-nearest-even <code>float_to_half</code> and a CBOR encoder rule that picks the shortest exact width (half, single, double). Artifact: RFC 8949 Appendix A float vectors pass in libser/test/cbor_floats.'],
      ['deep', 'Round-trip text', 'Print doubles with %.17g and strtod back; then find inputs where %.15g fails (EC p.62). Artifact: 10M random doubles round-trip; list of 5 that need 17 digits.'],
      ['brutal', 'Shortest printer', 'Implement shortest round-trip printing (Ryu or Schubfach) for double in core/dtoa.c and check against d2s.c output. Artifact: 100M random bit patterns match Ryu exactly, and bench compares speed with snprintf %.17g.']
    ],
    check: [
      'How does fp16.h handle half subnormals without a loop or a count-leading-zeros?',
      'Why does Ryu need 128-bit multiplication tables, and which function picks the shortest digit count?',
      'Why can cJSON print_number output a longer string than needed even when it round-trips?'
    ],
    further: [
      ['PAPER', 'Ryu: fast float-to-string conversion (PLDI 2018)', 'https://dl.acm.org/doi/10.1145/3192366.3192369', 'the algorithm and its correctness proof'],
      ['TALK', 'Ryu at PLDI 2018', 'https://pldi18.sigplan.org/details/pldi-2018-papers/20/Ry-Fast-Float-to-String-Conversion', 'conference page with talk materials'],
      ['PAPER', 'Converting Binary Floating-Point Numbers to Shortest Decimal Strings: An Experimental Review', 'https://arxiv.org/html/2603.06581v1', 'benchmarks Ryu, Dragonbox, Schubfach, Grisu'],
      ['HN', 'Floating-Point Printing and Parsing Can Be Simple and Fast', 'https://news.ycombinator.com/item?id=46685317', 'Schubfach and Dragonbox discussion'],
      ['HN', 'Printing Floating-Point Numbers: A Faster, Always Correct Method', 'https://news.ycombinator.com/item?id=10915182', 'Grisu and Errol edge cases like 1e23'],
      ['REPO', 'Maratyszcza/FP16', 'https://github.com/Maratyszcza/FP16', 'reference half conversions including ARM alt format'],
      ['DOCS', 'TinyCBOR releases (half-float API)', 'https://github.com/intel/tinycbor/releases', 'cbor_encode_float_as_half_float and friends'],
      ['FORUM', 'Faster float / string conversion (Ryu) on discuss.python.org', 'https://discuss.python.org/t/faster-float-string-conversion-ryu/2466', 'why runtimes care about this for JSON']
    ]
  },
  {
    num: '07',
    title: 'TLV and parser state machines: control flow',
    objective: 'Build libser\'s TLV encoder and an incremental decoder that accepts input in arbitrary chunks, using switch on tags, enums, goto cleanup and unreachable() the way real C parsers do.',
    method: [
      'Draw the decoder states before writing the switch.',
      'Make every switch over a tag enum exhaustive under -Wswitch-enum.',
      'Feed every vector one byte at a time as well as whole.',
      'Read hiredis read.c and tinycbor cborparser.c for state handling.'
    ],
    read: [
      ['ec:5.3', 'selection statements'],
      ['ec:5.5', 'switch: dispatch on tag bytes'],
      ['ec:5.6', 'iteration statements: the decode loop'],
      ['ec:5.8', 'do...while for continuation bytes'],
      ['ec:5.10', 'jump statements overview'],
      ['ec:5.11', 'goto: single cleanup exit'],
      ['ec:5.13', 'break inside switch inside loop'],
      ['ec:5.14', 'return codes from a decoder'],
      ['ec:A.4', 'C23 enums with fixed underlying type for tags'],
      ['ec:A.10', 'unreachable() after an exhaustive switch']
    ],
    code: [
      ['https://github.com/redis/hiredis/blob/master/read.c — redisReaderFeed(), redisReaderGetReply(), processItem(), processLineItem()', 'a resumable protocol parser: a task stack plus a buffer position survives partial input'],
      ['https://github.com/intel/tinycbor/blob/main/src/cborparser.c — preparse_value(), cbor_value_advance(), cbor_value_enter_container()', 'switch on major type with an iterator that knows remaining items'],
      ['https://github.com/zserge/jsmn/blob/master/jsmn.h — jsmn_parse(), JSMN_ERROR_PART', 'resumable by design: call again with more bytes, parser keeps pos and toksuper'],
      ['https://github.com/DaveGamble/cJSON/blob/master/cJSON.c — parse_value(), parse_array(), fail labels', 'recursive descent with goto fail cleanup']
    ],
    ex: [
      ['warm', 'TLV encoder', 'Write fmt/tlv with 1-byte tag, varint length (from P05) and value, plus nested containers (EC p.102). Artifact: golden hex vectors for every ser_value kind.'],
      ['warm', 'goto cleanup decoder', 'Write a whole-buffer TLV decoder into ser_value where every error path jumps to one cleanup label that frees the partial tree (EC p.109). Artifact: ASan clean on 30 truncated inputs.'],
      ['deep', 'Incremental decoder', 'Turn it into a state machine with <code>ser_tlv_feed(dec, bytes, n)</code> returning NEED_MORE, VALUE or ERROR, storing state in an explicit stack like hiredis. Artifact: every vector passes when fed whole, byte by byte and in random splits.'],
      ['deep', 'Exhaustive tags', 'Use a C23 enum with <code>: uint8_t</code> for tags, compile with <code>-Wswitch-enum</code>, and end switches with <code>unreachable()</code> only where the tag is already validated (EC p.264). Artifact: adding a new tag breaks the build in every switch that needs it.'],
      ['brutal', 'Depth and chunk fuzzing', 'libFuzzer harness that splits input at fuzzer-chosen points and compares the incremental result with the whole-buffer decoder; cap nesting depth. Artifact: 30 minutes clean under ASan+UBSan, with a corpus checked into test/corpus/tlv.']
    ],
    check: [
      'In hiredis read.c, what does the reader keep so that a bulk string split across two reads resumes correctly?',
      'How does tinycbor know how many items are left in an indefinite-length array?',
      'When jsmn returns JSMN_ERROR_PART, which parser fields must the caller keep for the next call?'
    ],
    further: [
      ['REDDIT', 'Error handling using goto (r/C_Programming)', 'https://www.reddit.com/r/C_Programming/comments/g3juie/error_handling_using_goto/', 'the forward-jump cleanup idiom'],
      ['REDDIT', 'In defence of goto', 'https://www.reddit.com/r/C_Programming/comments/1mw5ebc/in_defence_of_goto_sometimes_using_goto_is_ok/', 'kernel-style cleanup examples'],
      ['REDDIT', 'Error handling in modern C', 'https://www.reddit.com/r/C_Programming/comments/1oexoxe/error_handling_in_modern_c/', 'alternatives and tradeoffs'],
      ['DOCS', 'TinyCBOR API: Parsing CBOR streams', 'https://intel.github.io/tinycbor/current/a00047.html', 'pull-parser iterator design'],
      ['ISSUE', 'msgpack-c: Support SAX-style unpack API (issue 418)', 'https://github.com/msgpack/msgpack-c/issues/418', 'why streaming visitors are hard to retrofit'],
      ['DOCS', 'jsmn usage guide (DeepWiki)', 'https://deepwiki.com/zserge/jsmn/3-usage-guide', 'incremental parse loop with token reallocation'],
      ['DOCS', 'hiredis client docs', 'https://redis.io/docs/latest/develop/clients/hiredis/', 'reader API used standalone']
    ]
  },
  {
    num: '08',
    title: 'Buffers, arenas and allocation counting',
    objective: 'Build ser_buf growth with realloc, ser_arena with bump allocation, flexible array members, and the counting allocator that libser/bench uses to report allocations per message.',
    method: [
      'Write the counting allocator first; every later number depends on it.',
      'Grow buffers geometrically and test the overflow check on the multiply.',
      'Read sdsMakeRoomFor and the nullprogram arena posts side by side.',
      'Run every test under valgrind once, not just ASan.'
    ],
    read: [
      ['ec:6.2', 'the heap and memory managers'],
      ['ec:6.3', 'when dynamic memory is the right call'],
      ['ec:6.5', 'malloc and checking its result'],
      ['ec:6.6', 'aligned_alloc for arena blocks'],
      ['ec:6.8', 'realloc: the lost-pointer bug'],
      ['ec:6.9', 'reallocarray: overflow-checked growth'],
      ['ec:6.11', 'free_sized: arena-friendly frees'],
      ['ec:6.13', 'memory states'],
      ['ec:6.14', 'flexible array members for blobs'],
      ['ec:6.16', 'alloca: why not on attacker lengths'],
      ['ec:6.17', 'VLAs: same danger'],
      ['ec:6.19', 'dmalloc: debugging allocation']
    ],
    code: [
      ['https://github.com/redis/redis/blob/3f8a92e4aadece275fb4457451a42749c5bbd720/src/sds.c — sdsMakeRoomFor(), sdsRemoveFreeSpace(), sdsAllocSize()', 'greedy doubling up to a cap, then linear growth, with a header type upgrade'],
      ['https://github.com/DaveGamble/cJSON/blob/master/cJSON.c — ensure(), printbuffer, cJSON_InitHooks()', 'output buffer growth with an overflow guard and pluggable allocator'],
      ['https://github.com/redis/hiredis/blob/master/read.c — redisReaderFeed() buffer compaction', 'when the consumed prefix is discarded to keep the read buffer small'],
      ['https://github.com/zserge/jsmn/blob/master/jsmn.h — jsmn_alloc_token()', 'zero allocation: the caller owns the token array, the parser only reports when it runs out'],
      ['https://github.com/fluent/fluent-bit/blob/11b1abf9ce8eb925d648fd9f78ab688f18750592/lib/msgpack-c/include/msgpack/object.h — msgpack_object with zone', 'objects carved from a zone (arena) freed all at once']
    ],
    ex: [
      ['warm', 'Counting allocator', 'Write <code>ser_alloc</code> hooks that count calls, live bytes and peak bytes, used by all of core/ (EC p.118). Artifact: test asserts zero live bytes after every test case.'],
      ['warm', 'ser_buf growth', 'Implement append with geometric growth, <code>reallocarray</code>-style overflow checks and no lost pointer on failure (EC p.121, p.123). Artifact: tests with injected realloc failure keep the old buffer valid.'],
      ['deep', 'ser_arena', 'Write a bump arena with aligned blocks, <code>ser_arena_alloc(a, size, align)</code> and reset; decode ser_value trees into it. Artifact: decoding a 1 MB document makes fewer than 10 allocator calls, counted.'],
      ['deep', 'Flexible array blob', 'Store bytes/str payloads as <code>struct { size_t n; uint8_t data[]; }</code> and compare allocation counts with pointer-plus-separate-buffer (EC p.127). Artifact: bench table of allocs and bytes per value.'],
      ['brutal', 'Bench allocation report', 'Wire the counting allocator into libser/bench so every format run prints allocs/msg, peak bytes and frees; verify the numbers against valgrind massif or heaptrack on one run. Artifact: CSV output that matches the external tool within one allocation.']
    ],
    check: [
      'At what size does sdsMakeRoomFor stop doubling, and what happens to the header type when the length crosses 255?',
      'How does cJSON ensure() detect that the requested size would overflow before calling the allocator?',
      'Why does a VLA sized by a decoded length turn a malformed message into a stack overflow?'
    ],
    further: [
      ['BLOG', 'Arena allocator tips and tricks', 'https://nullprogram.com/blog/2023/09/27/', 'the arena design most modern C code copies'],
      ['BLOG', 'An easy-to-implement, arena-friendly hash map', 'https://nullprogram.com/blog/2023/09/30/', 'map storage for ser_value without free'],
      ['BLOG', 'A simple, arena-backed, generic dynamic array for C', 'https://nullprogram.com/blog/2023/10/05/', 'growable arrays on an arena'],
      ['BLOG', 'Speculations on arenas and non-trivial destructors', 'https://nullprogram.com/blog/2025/10/16/', 'cleanup hooks for arenas'],
      ['REDDIT', 'We lost Skeeto (r/C_Programming)', 'https://www.reddit.com/r/C_Programming/comments/1s7mbqw/we_lost_skeeto/', 'community summary of the arena style and its influence'],
      ['DOCS', 'msgpack-c v2 C overview (zones and buffers)', 'https://github.com/msgpack/msgpack-c/wiki/v2_0_c_overview', 'sbuffer, vrefbuffer and zone allocation'],
      ['REPO', 'antirez/sds', 'https://github.com/antirez/sds', 'standalone dynamic string library to compare with ser_buf'],
      ['ISSUE', 'msgpack-c with stack only (issue 789)', 'https://github.com/msgpack/msgpack-c/issues/789', 'embedded users who cannot touch the heap']
    ]
  },
  {
    num: '09',
    title: 'Framing over files and sockets: stdio and POSIX I/O',
    objective: 'Move libser messages through files and sockets with length-prefix framing, handling binary streams, buffering, seeking, temp files and the short reads and writes that every real transport produces.',
    method: [
      'Write read_full and write_full loops before any framing.',
      'Test with a socketpair that delivers one byte per read.',
      'Open every data file in binary mode and check ferror.',
      'Read hiredis reader feeding before designing the frame reader.'
    ],
    read: [
      ['ec:8.2', 'error and EOF indicators: feof vs ferror'],
      ['ec:8.3', 'stream buffering and setvbuf'],
      ['ec:8.6', 'text vs binary streams on Windows'],
      ['ec:8.8', 'fopen modes: rb, wb, x'],
      ['ec:8.9', 'open flags: O_CREAT, O_EXCL, O_CLOEXEC'],
      ['ec:8.11', 'fclose can fail: check it'],
      ['ec:8.12', 'close'],
      ['ec:8.14', 'fflush before handing off a file'],
      ['ec:8.15', 'fseek/ftell for back-patching lengths'],
      ['ec:8.17', 'temporary files for golden output'],
      ['ec:8.19', 'fread/fwrite on binary streams']
    ],
    code: [
      ['https://github.com/redis/hiredis/blob/master/hiredis.c — redisBufferRead(), redisBufferWrite()', 'nonblocking read/write with EAGAIN handling and partial-write bookkeeping'],
      ['https://github.com/redis/hiredis/blob/master/read.c — redisReaderFeed()', 'transport-agnostic feeding: bytes in, replies out, no I/O inside the parser'],
      ['https://github.com/redis/redis/blob/3f8a92e4aadece275fb4457451a42749c5bbd720/deps/hiredis/test.c — reader tests with split input', 'how to test a framer without a network'],
      ['https://github.com/redis/hiredis/blob/master/examples/example.c', 'the client side of a framed request/response loop'],
      ['https://github.com/nanopb/nanopb/blob/0.4.9.1/pb_decode.c — pb_istream_from_buffer(), pb_read(), callback streams', 'a stream abstraction that lets one decoder read from a buffer or a socket']
    ],
    ex: [
      ['warm', 'read_full and write_full', 'Write loops over <code>read/write</code> that retry on EINTR and partial counts and report EOF mid-frame as an error (EC p.174). Artifact: tests over a socketpair forced to 1-byte transfers.'],
      ['warm', 'Binary file round-trip', 'Write ser_value streams to a file with <code>fopen(\"wb\")</code>, fwrite, fclose check, and read back with fread checking ferror vs feof (EC p.168, p.188). Artifact: test passes and a Windows build shows what text mode would corrupt.'],
      ['deep', 'Length-prefix framer', 'Frame each message as u32be length plus payload, with a max frame size; implement a feed-style reader like hiredis that yields complete frames. Artifact: frames survive random chunk splits; an oversized length is rejected without allocating.'],
      ['deep', 'Back-patched length', 'Write a container whose length is unknown until the end: reserve 4 bytes, write the body, <code>fseek</code> back and patch, then do the same in a ser_buf (EC p.180). Artifact: both outputs are byte-identical; a temp file test uses <code>tmpfile()</code> (EC p.184).'],
      ['brutal', 'Framed echo server under fault injection', 'A poll-based server and client exchanging libser frames, with an LD_PRELOAD shim or wrapper that randomly shortens read/write counts and injects EINTR. Artifact: 1M frames echoed with checksums matching and zero leaks under ASan.']
    ],
    check: [
      'In redisBufferWrite, how does hiredis remember how much of the output buffer was already sent?',
      'Why must a frame reader check the declared length against a maximum before allocating?',
      'What does fread return on a short read at EOF, and how do you tell that from an error?'
    ],
    further: [
      ['DOCS', 'Beej\'s Guide to Network Programming', 'https://beej.us/guide/bgnet/html/', 'sockets from scratch in C'],
      ['DOCS', 'Beej: Slightly Advanced Techniques (partial send, serialization)', 'https://beej.us/guide/bgnet/html/split/slightly-advanced-techniques.html', 'sendall and data encapsulation'],
      ['COURSE', 'Columbia 6761 socket helper (Beej handout)', 'http://www.cs.columbia.edu/~danr/courses/6761/Fall00/hw/pa1/6761-sockhelp.pdf', 'course handout used for a socket assignment'],
      ['DOCS', 'Beej: Guide to Network Concepts, select', 'https://beej.us/guide/bgnet0/html/split/select.html', 'blocking send and multiplexing'],
      ['REPO', 'redis/hiredis', 'https://github.com/redis/hiredis', 'compact C client that separates parsing from I/O'],
      ['BLOG', 'MessagePack fuzzing', 'https://blog.gypsyengineer.com/en/security/msgpack-fuzzing.html', 'what breaks when decoders read untrusted framed input'],
    ]
  }
];

export const docsExtra = [];

export const searched = [
  ['official docs', 'protobuf encoding, clang sanitizer docs, tinycbor API, msgpack-c wiki, Beej guide', 9],
  ['GitHub', 'nanopb pb_decode.c, ryu d2s.c, FP16, cJSON, jsmn, sds, msgpack-c object.h, tinycbor cborparser.c, sqlite util.c, greatest, hiredis read.c', 16],
  ['university courses', 'socket programming handout (Columbia 6761)', 1],
  ['YouTube/talks', 'strict aliasing and type punning talks, Ryu PLDI talk', 3],
  ['Hacker News', 'byte order fallacy, structure packing, zigzag, float printing threads', 6],
  ['Reddit', 'byte order fallacy, goto cleanup, UB guide, unit testing, arenas', 8],
  ['X', 'not searched separately; nothing kept', 0],
  ['blogs', 'Regehr UB, nullprogram arenas, byte order fallacy, ESR packing, Memfault padding, varint posts', 14],
  ['papers', 'Ryu PLDI 2018, shortest-decimal review, UB experiment, WG14 N3074', 4],
  ['books', 'Effective C 2e spine only', 0],
  ['forums', 'Stack Overflow, lobste.rs, discuss.python.org', 6]
];

export const capRefs = [
  ['nativejson-benchmark (open-source-parsers fork)', 'https://github.com/open-source-parsers', 'conformance plus speed harness design to copy for libser/bench'],
  ['simdjson paper: Parsing Gigabytes of JSON per Second', 'https://arxiv.org/pdf/1902.08318', 'the bar for a SIMD decoder capstone'],
  ['bytedance/sonic-cpp', 'https://github.com/bytedance/sonic-cpp', 'SIMD JSON serialize/deserialize to benchmark against'],
  ['felixguendling/cista', 'https://github.com/felixguendling/cista', 'zero-copy serialization and reflection prior art'],
  ['Converting Binary Floating-Point Numbers to Shortest Decimal Strings: An Experimental Review', 'https://arxiv.org/html/2603.06581v1', 'datasets and method for a float-printing benchmark capstone'],
  ['MessagePack fuzzing', 'https://blog.gypsyengineer.com/en/security/msgpack-fuzzing.html', 'fuzzing campaign template for a decoder-hardening capstone'],
  ['projg2/portable-endianness', 'https://github.com/projg2/portable-endianness', 'UB-free primitives to cross-check a verified codec capstone']
];
