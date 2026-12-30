// Every book section the roadmap may cite, copied from the publisher's or author's table of contents (checked 2026-12-29).
// The build rejects a citation that is not listed here, so a wrong chapter or section number cannot reach the page.
import { bookDocs } from './docs-book.mjs';
const list = s => Object.fromEntries(s.trim().split('\n').map(l => { const [, n, t] = l.trim().match(/^(\S+) (.*)$/); return [n, `§${n} ${t}`]; }));

export const BOOKS = {
  // https://nostarch.com/download/EffectiveC2ndEdition_detailedTOC.pdf (section names and printed pages; the book does not number its sections)
  EC: { title: 'Effective C, 2nd ed.', url: 'https://nostarch.com/effective-c-2nd-edition',
    sections: Object.fromEntries(bookDocs.map(([k, t]) => { const id = k.slice(3), c = id.split('.')[0], [, name, page] = t.match(/^§\S+\s+(.*) · p\.(\S+)$/);
      return [id, `${c === 'A' ? 'Appendix' : c === 'intro' ? 'Introduction' : 'ch. ' + c}, “${name}”, p.${page}`]; })) },
  // https://www.pearson.de/media/muster/toc/toc_9781292101774.pdf (Global Edition contents)
  CSAPP: { title: 'Computer Systems: A Programmer’s Perspective, 3rd ed.', url: 'https://csapp.cs.cmu.edu/', sections: list(`
2.1.2 Data Sizes
2.1.3 Addressing and Byte Ordering
2.1.7 Bit-Level Operations in C
2.1.9 Shift Operations in C
2.2.3 Two’s-Complement Encodings
2.2.4 Conversions between Signed and Unsigned
2.2.5 Signed versus Unsigned in C
2.2.6 Expanding the Bit Representation of a Number
2.2.7 Truncating Numbers
2.2.8 Advice on Signed versus Unsigned
2.3.1 Unsigned Addition
2.3.2 Two’s-Complement Addition
2.3.5 Two’s-Complement Multiplication
2.4.2 IEEE Floating-Point Representation
2.4.3 Example Numbers
2.4.4 Rounding
2.4.6 Floating Point in C
3.7.1 The Run-Time Stack
3.7.6 Recursive Procedures
3.8.2 Pointer Arithmetic
3.9.1 Structures
3.9.2 Unions
3.9.3 Data Alignment
3.10.2 Life in the Real World: Using the GDB Debugger
3.10.3 Out-of-Bounds Memory References and Buffer Overflow
5.1 Capabilities and Limitations of Optimizing Compilers
5.2 Expressing Program Performance
5.7 Understanding Modern Processors
5.11.2 Branch Prediction and Misprediction Penalties
6.2 Locality
6.5 Writing Cache-Friendly Code
7.5 Symbols and Symbol Tables
7.6 Symbol Resolution
9.9.1 The malloc and free Functions
9.9.4 Fragmentation
9.11 Common Memory-Related Bugs in C Programs
10.4 Reading and Writing Files
10.5 Robust Reading and Writing with the Rio Package
10.11 Putting It Together: Which I/O Functions Should I Use?`) },
  // https://man7.org/tlpi/toc-detailed.html
  TLPI: { title: 'The Linux Programming Interface', url: 'https://man7.org/tlpi/toc-detailed.html', sections: list(`
4.3 Opening a File: open()
4.4 Reading from a File: read()
4.5 Writing to a File: write()
4.7 Changing the File Offset: lseek()
5.1 Atomicity and Race Conditions
5.6 File I/O at a Specified Offset: pread() and pwrite()
5.7 Scatter-Gather I/O: readv() and writev()
5.9 Nonblocking I/O
5.12 Creating Temporary Files
7.1 Allocating Memory on the Heap
7.2 Allocating Memory on the Stack: alloca()
13.2 Buffering in the stdio Library
13.3 Controlling Kernel Buffering of File I/O
44.10 Semantics of read() and write() on Pipes and FIFOs
57.5 Creating a Connected Socket Pair: socketpair()
59.2 Network Byte Order
59.3 Data Representation
61.1 Partial Reads and Writes on Stream Sockets
63.2 I/O Multiplexing`) },
  // https://www.informit.com/store/systems-performance-9780136820154
  SYSP: { title: 'Systems Performance, 2nd ed.', url: 'https://www.informit.com/store/systems-performance-9780136820154', sections: list(`
2.8 Statistics
2.10 Visualizations
6.3 Concepts (CPUs)
12.1 Background (Benchmarking)
12.2 Benchmarking Types
12.3 Methodology (Benchmarking)
12.4 Benchmark Questions
13.4 Hardware Events
13.8 perf stat`) },
  // 1st ed. headings from a library catalogue record; 2nd ed. from oreilly.com (chapter number) and published reading notes (section names)
  DDIA: { title: 'Designing Data-Intensive Applications', url: 'https://dataintensive.net/', sections: {
    formats: '1st ed. ch. 4 (2nd ed. ch. 5), “Formats for Encoding Data”: read “Language-Specific Formats” and “JSON, XML, and Binary Variants”',
    tagged: '1st ed. ch. 4, “Thrift and Protocol Buffers” (2nd ed. ch. 5, “Protocol Buffers”)',
    avro: '1st ed. ch. 4 (2nd ed. ch. 5), “Avro”',
    merits: '1st ed. ch. 4 (2nd ed. ch. 5), “The Merits of Schemas”',
    dataflow: '1st ed. ch. 4 (2nd ed. ch. 5), “Modes of Dataflow”: read “Dataflow Through Databases”' } },
};
