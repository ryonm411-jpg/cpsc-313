# Labs L1–L10 (pasted 2026-12-15)

The student pasted every lab statement and their submitted code. **Instruction from the student: don't assume any lab was done by them.** Every lab topic counts as not yet mastered, even where PrairieLearn shows 100%. Lab partners or past attempts could account for some of those scores.

The answers below are **mine**, checked in node (scratchpad `labs.js`). The exception is the ones marked "PL submission", which come from submissions that PrairieLearn scored 100%. "UNCONFIRMED" means the options or a header file weren't in the paste.

| Lab | PL total | Topics |
|---|---|---|
| L1 | 53/53 | powers of 2, hex↔dec, alignment, struct alignment, little-endian, argc/argv, gdb backtrace, string prefix (C), reading structs from a buffer (C) |
| L2 | 42/42 | y86 decode/encode, condition codes, C → y86 functions, 3-operand ISA extension, inst_to_enum (C) |
| L3-Ind / L3-Partner | 7/7, 28/28 | y86 simulator validator: valid addresses, read_quad/write_quad, which instructions set CCs, step ordering |
| L4 | 59/59 | latency/throughput, PIPE-/stall/forward cycle counts, inlining + nops, forwardA sources |
| **L5** | **0/13** | **heapsort y86 optimization: not submitted** |
| L6 | 66/70 | DM trace with an initial table, AMAT, 2-way LRU table, Amdahl ×3, LRU/MRU/LFU/FIFO, y86 instruction cache, masks/shifts |
| L7 | 17.28/23 | cache lookup order, memcpy line start, cache simulator (LFU-dynamic-aging + randomized marking): **15/21, sumLFU1/4/7 and sumRandom1/3/6 failing** |
| **L8-Ind / L8-Partner** | **0/24, 0/30** | **convolution (by hand, write counts, contiguity), max file size, LBN → index: not submitted** |
| L9 | 40/40 | dirLookup (dirent walk), lbnToPbn (direct + double indirect) |
| L10 | 29/29 | VA → PA with TLB + page table + L1 cache; 2-level page-table walk (C) |

## Answers

**L1.1** 2^8 = 256 · 131072 = 2^17 (6 digits, 2^17 = 128 K). **L1.2** 0x2247 = 8775. **L1.3** 6835 = 0x1ab3.
**L1.4** greatest alignment = the lowest set bit of the address: …129 → 1 · …93c → 4 · …7bf → 1 · …9e2 → 2 · …7cd → 1.
**L1.5** all fields are 1 byte → alignment **1** (a struct aligns to its largest field).
**L1.6** bytes at 0xcfb8: fd 17 51 b2 98 fa a3 03 → little-endian, so reverse them: **0x03a3fa98b25117fd**.
**L1.7** `./foo -rw b.rkt -70 c.o`: argc 5, argv[0] "./foo", argv[3] "-70", argv[4] "c.o".
**L1.8** PL submission: "Aborted (core dumped)", fhpmge.c line 31 (frame #2, the first frame in the student's code, below abort/raise).
**L1.9 / L1.10** C code (prefix, get_next). Code wasn't pasted for L1.10.

**L2.1** 0x1830: `40 a8 59 1a 00…` = **rmmovq %r10, 0x1a59(%r8)**. 0x1846: `80 ea 2c 00 00 00 00 00 00` = **call 0x2cea**. 0x1859: `b0 2f` = **popq %rdx**.
**L2.2** (mulq is ifun 4) 0x1226: **6481** · 0x1228: **50197a2d000000000000** · 0x1232: **505d50b9000000000000**.
**L2.3** 6 xor −8 = −2 → SF = 1 → jl **taken**.
**L2.4 / L2.5** PL submission code (correct). Watch out: `subq %rsi, %rax` computes rax − rsi.
**L2.6** opq rA, rB, rC = icode/ifun + rA rB + rC (plus 4 spare bits) = **3 bytes**. The register file already has 2 read ports (rA, rB) and a dstE write port (rC), so: **no new stages, no new ports**. UNCONFIRMED: whether "other changes" (fetch must split out rC) also counts.
**L2.7** PL submission: loop over cmd_map with strcmp == 0, else I_INVALID.

**L3-Ind.2** order: inst_to_enum → check the instruction is valid → check register numbers → compute the address → check the address is valid → read/write memory → write registers → update the PC.
**L3-Ind.3** valid = [0xdb80, 0xdb80 + 0x2d8 = 0xde58). Only **0xddf5**. (For read_quad, all 8 bytes must fit: addr + 8 ≤ 0xde58.)
**L3-Ind.4** read_quad → reads 64 bits; inst_to_enum → string → enum; write_quad → writes 64 bits; is_equal → compares states.
**L3-Ind.5** popq only (cmovXX and irmovq never touch memory). **L3-Ind.6** xorq, andq (OPq sets CCs; rrmovq and halt don't).
**L3-Ind.7** ret: constval 0x0, instruction "ret". rA and rB UNCONFIRMED (0 or 0xF; tester.h doesn't say).
**L3-Ind.8** make a local copy of the state → run your simulator on one copy → run the test simulator on the other (either order) → is_equal. Not needed: clearing CCs, decoding to binary, zeroing memory, write_quad.

**L4.1** 1,000,000,000. **L4.2** 6 × 110 + 9 = 669 ps sequential · 6 × (110 + 9) = 714 ps pipelined. **L4.3** 60 + 9 = 69 ps. **L4.4** 1000/487 = 2.05 · 1000/167 = 5.99 GIPS.
**L4.5** PL submission: SEQ 10 cycles/10 instr · stall 20/10 · forward 17/10. **L4.6** PL submission: %r10 = 0x2030f430 on PIPE- (wrong value, as expected); remove `irmovq stack, %rsp`; 4 nops; PIPE- with nops 15 · stall 15 · forward 11.
**L4.7/L4.8** (options weren't pasted; my reasoning) a program *can* finish faster on SEQ (enough stalls) · it *can* take fewer cycles on SEQ · SEQ cycles *always* = instructions · 5-stage *can* have a longer cycle than 6-stage · PIPE- cycles = instructions retired · stalling with a hazard → *more* cycles than instructions · forwarding stalls ≤ the nops needed.
**L4.9** sources when the last instruction is in Decode: S1 M_valE · S2 W_valM · S3 W_valE · S4 m_valM (the newest producer wins) · S5 e_valE.

**L6.2** offset 4, index 3, tag 5 bits. f1d H · 8bd H · 966 m · f2a H · ec4 m → **3 hits**. **L6.3** 0.86 × 25 + 0.14 × 50 = **28.5 ns**.
**L6.4** final: 00: 10 | 01 X · 01: 00 | 01 X · 10: 11 X | 10 · 11: 00 X | 01.
**L6.5** 585 × (0.17 + 0.83/3) = **261.3 s**. **L6.6** 1/(0.34 + 0.66/1.5) = **1.282**. **L6.7** 829 × (0.52 + 0.12/2.5 + 0.36/3.5) = **556.14 s**, speedup **1.4906**.
**L6.8** LRU **10** hits · **L6.9** MRU **12** · **L6.10** LFU **10** · **L6.11** FIFO **13 misses**.
**L6.12** lines: main 1, double 1, double_item **2** (0x420 + 47 bytes crosses 0x440), minus_one 1, done 1. DM index bits (bits 7–6): main 2, double 0, double_item 0, minus_one 3, done 1. Misses: 4-way **7**, 2-way **7**, DM **43** (double and double_item fight over set 0). With prediction: No/No/No (wrong-path fetches stay inside lines already in use).
**L6.14** `struct _simcache` / `simcache_t` (UNCONFIRMED exact name, cache.h not pasted). **L6.15** 8 sets, 2 offset bits, 3 index bits: index shift 2, tag shift 5. Masks UNCONFIRMED: in place (0x3, 0x1c, 0xffffffffe0) vs shifted.

**L7.2** locate the set (index bits) → check valid bit(s) → compare tag(s) → return byte(s). Not used: dirty bit, "tag bits to index". **L7.3** 0x165ad96 & ~127 = **0x165ad80**, answer (a).
**L7.4** cache.c not pasted. Failing tests are half the LFU and half the random ones, so suspect ties (LRU tie-break / cache age update) and the "all marked → unmark all" step.

**L8-Ind.3** **1122**. **L8-Ind.4** corner: 8·37 + 3·19 + 1·32 + 9·20 = **565**. **L8-Ind.5** interior: clear + 9 = **10** writes · **.6** corner [0][0]: clear + 4 = **5** · **.7** bottom row: clear + 6 = **7**.
**L8-Ind.8** contiguous: `[i][HEIGHT-1][WIDTH-1]` / `[i+1][0][0]` and `[i][j][k]` / `[i][j][k+1]`.
**L8-Ind.9** 380,980 KB · **.10** 45,121,536 KB · **.11** 4,194,304 KB · **.12** 268,961,804 KB · **.13** 1497 / −1 / −1 · **.14** 9 / 969 / 1750 / −1 (from NOTES 2026-11-25).

**L9.1** PL submission code: 6-byte header, entry size = (6 + namelen + 3) & ~3; skip ino 0; keep scanning (a deleted "foo" can come before a live one).
**L9.2** PL submission code: blocks = ceil(i_size / bs); lbn ≥ blocks → BAD_PBN; direct; then double indirect: l1 = idx / p, l2 = idx % p; a HOLE at any level → HOLE_PBN.

**L10.1** ⚠ the bit ranges typed in the paste are **wrong**. 2048-byte pages → **11** offset bits. VPN 15–11, offset 10–0 · PPN 17–11, offset 10–0 · cache (16 lines / 4 ways = 4 sets, 4-byte lines): tag 17–4, index 3–2, offset 1–0.
0x7725 → VPN 0x0e · TLB hit · no fault · PPN 0x64 · PA **0x32725** · offset 01, index 01, tag 0x3272 (11 0010 0111 0010) · set 1 holds 0x3272 but **valid = 0** → **miss**, −1.
**L10.2** PL submission code: 10/10/12 split, read the L1 PTE through PADDR_OFFSET, allocate the L2 table on map, check permissions with `(PERM & perms) == perms` at both levels.

## Still missing (as of 2026-12-15)
- **Lab code:** L1.10 struct.c, L3 tester.c, L4.9 forwardA.c, L7 cache.c + cache.h, L6.13–15 cache.h. Not needed for the exam unless the student wants to fix L7.
- **Lab statements cut off:** L6.1 (the paste broke at "[Pasted te…"), L6.12 parts were pasted whole. L4.7/L4.8 dropdown options. L2.6 option wording is enough.
- **Pre-class (P) sets:** P1–P7, P11–P22, P24 confirmations, P28/P29 (clock video).
- **In-class (I) sets:** I8.2+, I9.2, I14–I16, I18–I21, I23.
- **Slides:** 5.6 (two-handed clock + wrapup). 1.4 probably doesn't exist.
- **Quiz records:** Quiz 1 recall, Quiz 5 per-question results, R1 and R3.1.
- **Tutorials:** only the Tutorial 8/9 solutions were pasted.
