# Docs by topic (Effective C 2e sections; key → printed page; PDF page = page + 30)

## P10 JSON (RFC 8259): characters, Unicode and strings
- `ec:7.1` §7.1 Characters · p.138
- `ec:7.2` §7.2 ASCII · p.138
- `ec:7.3` §7.3 Unicode · p.138
- `ec:7.4` §7.4 Source and Execution Character Sets · p.140
- `ec:7.5` §7.5 Data Types · p.140
- `ec:7.6` §7.6 Character Constants · p.142
- `ec:7.7` §7.7 Escape Sequences · p.143
- `ec:7.8` §7.8 Linux · p.144
- `ec:7.9` §7.9 Windows · p.145
- `ec:7.10` §7.10 Character Conversion · p.146
- `ec:7.11` §7.11 Strings · p.149
- `ec:7.12` §7.12 String Literals · p.150
- `ec:7.13` §7.13 String-Handling Functions · p.152
- `ec:7.14` §7.14 <string.h> and <wchar.h> · p.152
- `ec:7.15` §7.15 Annex K Bounds-Checking Interfaces · p.161
- `ec:7.16` §7.16 POSIX · p.164
- `ec:7.17` §7.17 Microsoft · p.165

## P11 Preprocessor-driven schemas: X-macros, _Generic, #embed + MessagePack
- `ec:9.1` §9.1 The Compilation Process · p.196
- `ec:9.2` §9.2 File Inclusion · p.197
- `ec:9.3` §9.3 Conditional Inclusion · p.198
- `ec:9.4` §9.4 Generating Diagnostics · p.200
- `ec:9.5` §9.5 Using Header Guards · p.201
- `ec:9.6` §9.6 Macro Definitions · p.202
- `ec:9.7` §9.7 Macro Replacement · p.205
- `ec:9.8` §9.8 Type-Generic Macros · p.207
- `ec:9.9` §9.9 Embedded Binary Resources · p.209
- `ec:9.10` §9.10 Predefined Macros · p.210
- `ec:A.5` §C23.5 Type Inference · p.261
- `ec:A.6` §C23.6 typeof Operators · p.262
- `ec:A.8` §C23.8 Preprocessor · p.262

## P12 CBOR (RFC 8949) and deterministic encoding


## P13 BSON: length-prefixed documents and back-patching


## P14 XDR (RFC 4506) and ONC RPC


## P15 ASN.1 BER/DER (X.690)


## P16 Protocol Buffers wire format and codegen


## P17 Thrift binary and compact protocols


## P18 Avro: binary encoding, container files, schema resolution


## P19 Schema evolution and compatibility rules, across every format


## P20 Cap'n Proto: pointers, segments, packing


## P21 FlatBuffers: vtables, offsets and the verifier


## P22 SBE and fixed-layout zero-copy (flyweights)


## P23 Hardening decoders: fuzzing, CERT C, CVEs in parsers
- `ec:intro.3` §Intro.3 The CERT C Coding Standard · p.xxvi
- `ec:intro.4` §Intro.4 Common Weakness Enumeration · p.xxvi

## P24 Benchmark lab: harness, perf counters and the verdict


## P00 Workbench: toolchain, UB and the libser skeleton
- `ec:intro.1` §Intro.1 A Brief History of C · p.xxiv
- `ec:intro.2` §Intro.2 The C Standard · p.xxv
- `ec:intro.5` §Intro.5 Who This Book Is For · p.xxvi
- `ec:intro.6` §Intro.6 What's in This Book · p.xxvii
- `ec:1.1` §1.1 Developing Your First C Program · p.1
- `ec:1.2` §1.2 Compiling and Running a Program · p.3
- `ec:1.3` §1.3 Function Return Values · p.4
- `ec:1.4` §1.4 Formatted Output · p.5
- `ec:1.5` §1.5 Editors and Integrated Development Environments · p.6
- `ec:1.6` §1.6 Compilers · p.7
- `ec:1.7` §1.7 GNU Compiler Collection · p.8
- `ec:1.8` §1.8 Clang · p.8
- `ec:1.9` §1.9 Microsoft Visual Studio · p.8
- `ec:1.10` §1.10 Portability · p.9
- `ec:1.11` §1.11 Implementation-Defined Behavior · p.9
- `ec:1.12` §1.12 Unspecified Behavior · p.10
- `ec:1.13` §1.13 Undefined Behavior · p.10
- `ec:1.14` §1.14 Locale-Specific Behavior and Common Extensions · p.11
- `ec:10.1` §10.1 Principles of Componentization · p.213
- `ec:10.2` §10.2 Coupling and Cohesion · p.214
- `ec:10.3` §10.3 Code Reuse · p.215
- `ec:10.4` §10.4 Data Abstractions · p.215
- `ec:10.5` §10.5 Opaque Types · p.217
- `ec:10.6` §10.6 Executables · p.218
- `ec:10.7` §10.7 Linkage · p.219
- `ec:10.8` §10.8 Structuring a Simple Program · p.221
- `ec:10.9` §10.9 Building the Code · p.225
- `ec:A.2` §C23.2 Keywords · p.260
- `ec:A.7` §C23.7 K&R C Functions · p.262

## P01 Test bench: assertions, flags, sanitizers, unit tests
- `ec:11.1` §11.1 Assertions · p.230
- `ec:11.2` §11.2 Static Assertions · p.230
- `ec:11.3` §11.3 Runtime Assertions · p.232
- `ec:11.4` §11.4 Compiler Settings and Flags · p.234
- `ec:11.5` §11.5 GCC and Clang Flags · p.235
- `ec:11.6` §11.6 Visual C++ Options · p.240
- `ec:11.7` §11.7 Debugging · p.241
- `ec:11.8` §11.8 Unit Testing · p.245
- `ec:11.9` §11.9 Static Analysis · p.251
- `ec:11.10` §11.10 Dynamic Analysis · p.252
- `ec:11.11` §11.11 AddressSanitizer · p.253
- `ec:11.12` §11.12 Running the Tests · p.254
- `ec:11.13` §11.13 Instrumenting the Code · p.254
- `ec:11.14` §11.14 Running the Instrumented Tests · p.255
- `ec:11.15` §11.15 Future Directions · p.257

## P02 The value model: objects, pointers, structs, unions
- `ec:2.1` §2.1 Entities · p.13
- `ec:2.2` §2.2 Declaring Variables · p.14
- `ec:2.3` §2.3 Swapping Values, First Attempt · p.15
- `ec:2.4` §2.4 Swapping Values, Second Attempt · p.16
- `ec:2.5` §2.5 Object Types · p.18
- `ec:2.6` §2.6 Boolean · p.18
- `ec:2.7` §2.7 Character · p.19
- `ec:2.8` §2.8 Arithmetic · p.19
- `ec:2.9` §2.9 void · p.22
- `ec:2.10` §2.10 Derived Types · p.22
- `ec:2.11` §2.11 Function · p.22
- `ec:2.12` §2.12 Pointer · p.23
- `ec:2.13` §2.13 Array · p.25
- `ec:2.14` §2.14 Structure · p.27
- `ec:2.15` §2.15 Union · p.28
- `ec:2.16` §2.16 Tags · p.29

## P03 Qualifiers, storage and alignment: why memcpy(struct) is not a wire format
- `ec:2.17` §2.17 Type Qualifiers · p.31
- `ec:2.18` §2.18 const · p.32
- `ec:2.19` §2.19 volatile · p.32
- `ec:2.20` §2.20 restrict · p.33
- `ec:2.21` §2.21 Scope · p.34
- `ec:2.22` §2.22 Storage Duration · p.35
- `ec:2.23` §2.23 Storage Class · p.36
- `ec:2.24` §2.24 static · p.36
- `ec:2.25` §2.25 extern · p.37
- `ec:2.26` §2.26 thread_local · p.37
- `ec:2.27` §2.27 constexpr · p.37
- `ec:2.28` §2.28 register · p.38
- `ec:2.29` §2.29 typedef · p.38
- `ec:2.30` §2.30 auto · p.38
- `ec:2.31` §2.31 typeof Operators · p.39
- `ec:2.32` §2.32 Alignment · p.41
- `ec:2.33` §2.33 Variably Modified Types · p.42
- `ec:2.34` §2.34 Attributes · p.44
- `ec:A.1` §C23.1 Attributes · p.259
- `ec:A.3` §C23.3 Integer Constant Expressions · p.260

## P04 Integers, bits and endianness: hand-rolled fixed-width binary
- `ec:3.1` §3.1 Integers · p.48
- `ec:3.2` §3.2 Padding, Width, and Precision · p.48
- `ec:3.3` §3.3 Integer Ranges · p.48
- `ec:3.4` §3.4 Integer Declarations · p.49
- `ec:3.5` §3.5 Unsigned Integers · p.49
- `ec:3.6` §3.6 Signed Integers · p.52
- `ec:3.7` §3.7 Bit-Precise Integer Types · p.56
- `ec:3.8` §3.8 Integer Constants · p.57
- `ec:4.15` §4.15 Bitwise Operators · p.85
- `ec:4.16` §4.16 Complement · p.85
- `ec:4.17` §4.17 Shift · p.86
- `ec:4.18` §4.18 Bitwise AND · p.87
- `ec:4.19` §4.19 Bitwise Exclusive OR · p.88
- `ec:4.20` §4.20 Bitwise Inclusive OR · p.88
- `ec:8.20` §8.20 Endian · p.191
- `ec:A.9` §C23.9 Integer Types and Representations · p.263
- `ec:A.11` §C23.11 Bit and Byte Utilities · p.264

## P05 Varints and zigzag: conversions, operators, pointer arithmetic
- `ec:3.15` §3.15 Arithmetic Conversion · p.64
- `ec:3.16` §3.16 Integer Conversion Rank · p.65
- `ec:3.17` §3.17 Integer Promotions · p.66
- `ec:3.18` §3.18 Usual Arithmetic Conversions · p.67
- `ec:3.19` §3.19 An Example of Implicit Conversion · p.69
- `ec:3.20` §3.20 Safe Conversions · p.70
- `ec:4.1` §4.1 Simple Assignment · p.74
- `ec:4.2` §4.2 Evaluations · p.75
- `ec:4.3` §4.3 Function Invocation · p.76
- `ec:4.4` §4.4 Increment and Decrement Operators · p.77
- `ec:4.5` §4.5 Operator Precedence and Associativity · p.78
- `ec:4.6` §4.6 Order of Evaluation · p.80
- `ec:4.7` §4.7 Unsequenced and Indeterminately Sequenced Evaluations · p.81
- `ec:4.8` §4.8 Sequence Points · p.81
- `ec:4.9` §4.9 sizeof Operator · p.82
- `ec:4.10` §4.10 Arithmetic Operators · p.83
- `ec:4.11` §4.11 Unary + and - · p.83
- `ec:4.12` §4.12 Logical Negation · p.83
- `ec:4.13` §4.13 Additive · p.83
- `ec:4.14` §4.14 Multiplicative · p.84
- `ec:4.21` §4.21 Logical Operators · p.89
- `ec:4.22` §4.22 Cast Operators · p.90
- `ec:4.23` §4.23 Conditional Operator · p.91
- `ec:4.24` §4.24 alignof Operator · p.92
- `ec:4.25` §4.25 Relational Operators · p.93
- `ec:4.26` §4.26 Compound Assignment Operators · p.93
- `ec:4.27` §4.27 Comma Operator · p.94
- `ec:4.28` §4.28 Pointer Arithmetic · p.94

## P06 Floats on the wire: IEEE 754, half floats, round-trip text
- `ec:3.9` §3.9 Floating-Point Representation · p.59
- `ec:3.10` §3.10 Floating Types and Encodings · p.59
- `ec:3.11` §3.11 C Floating-Point Model · p.60
- `ec:3.12` §3.12 Floating-Point Arithmetic · p.62
- `ec:3.13` §3.13 Floating-Point Values · p.62
- `ec:3.14` §3.14 Floating Constants · p.64
- `ec:A.12` §C23.12 IEEE Floating-Point Support · p.265

## P07 TLV and parser state machines: control flow
- `ec:5.1` §5.1 Expression Statements · p.97
- `ec:5.2` §5.2 Compound Statements · p.98
- `ec:5.3` §5.3 Selection Statements · p.99
- `ec:5.4` §5.4 if · p.99
- `ec:5.5` §5.5 switch · p.102
- `ec:5.6` §5.6 Iteration Statements · p.105
- `ec:5.7` §5.7 while · p.105
- `ec:5.8` §5.8 do...while · p.106
- `ec:5.9` §5.9 for · p.107
- `ec:5.10` §5.10 Jump Statements · p.109
- `ec:5.11` §5.11 goto · p.109
- `ec:5.12` §5.12 continue · p.111
- `ec:5.13` §5.13 break · p.111
- `ec:5.14` §5.14 return · p.112
- `ec:A.4` §C23.4 Enumeration Types · p.261
- `ec:A.10` §C23.10 unreachable Function-Like Macro · p.264

## P08 Buffers, arenas and allocation counting
- `ec:6.1` §6.1 Storage Duration · p.116
- `ec:6.2` §6.2 The Heap and Memory Managers · p.116
- `ec:6.3` §6.3 When to Use Dynamically Allocated Memory · p.117
- `ec:6.4` §6.4 Memory Management · p.117
- `ec:6.5` §6.5 malloc · p.118
- `ec:6.6` §6.6 aligned_alloc · p.120
- `ec:6.7` §6.7 calloc · p.120
- `ec:6.8` §6.8 realloc · p.121
- `ec:6.9` §6.9 reallocarray · p.123
- `ec:6.10` §6.10 free · p.123
- `ec:6.11` §6.11 free_sized · p.124
- `ec:6.12` §6.12 free_aligned_sized · p.124
- `ec:6.13` §6.13 Memory States · p.126
- `ec:6.14` §6.14 Flexible Array Members · p.127
- `ec:6.15` §6.15 Other Dynamically Allocated Storage · p.128
- `ec:6.16` §6.16 alloca · p.128
- `ec:6.17` §6.17 Variable-Length Arrays · p.129
- `ec:6.18` §6.18 Debugging Allocated Storage Problems · p.132
- `ec:6.19` §6.19 dmalloc · p.132
- `ec:6.20` §6.20 Safety-Critical Systems · p.134

## P09 Framing over files and sockets: stdio and POSIX I/O
- `ec:8.1` §8.1 Standard I/O Streams · p.168
- `ec:8.2` §8.2 Error and End-of-File Indicators · p.168
- `ec:8.3` §8.3 Stream Buffering · p.169
- `ec:8.4` §8.4 Predefined Streams · p.170
- `ec:8.5` §8.5 Stream Orientation · p.171
- `ec:8.6` §8.6 Text and Binary Streams · p.172
- `ec:8.7` §8.7 Opening and Creating Files · p.172
- `ec:8.8` §8.8 fopen · p.172
- `ec:8.9` §8.9 open · p.174
- `ec:8.10` §8.10 Closing Files · p.176
- `ec:8.11` §8.11 fclose · p.176
- `ec:8.12` §8.12 close · p.177
- `ec:8.13` §8.13 Reading and Writing Characters and Lines · p.177
- `ec:8.14` §8.14 Stream Flushing · p.180
- `ec:8.15` §8.15 Setting the Position in a File · p.180
- `ec:8.16` §8.16 Removing and Renaming Files · p.183
- `ec:8.17` §8.17 Using Temporary Files · p.184
- `ec:8.18` §8.18 Reading Formatted Text Streams · p.184
- `ec:8.19` §8.19 Reading from and Writing to Binary Streams · p.188

