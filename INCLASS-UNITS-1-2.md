# In-class sets, Units 1–2 (pasted 2026-12-11)

These are the statements the student pasted, condensed, with **my** answers. My answers are not PL keys unless the line says so.
Status: "submitted" means the paste showed a submission or a per-variant score. "—" means not attempted.

| Set | PL score shown | Status |
|---|---|---|
| I1 Treasure hunt (I1.2) | 1.81/10 | submitted: only 61 and the expired cow |
| I2 Condition codes | 14/15 | submitted (I2.5 3/4) |
| I3 Next PC, register/memory/ALU use | 11/15 | submitted (I3.1 2/3, I3.2 1/3, I3.3 1/2) |
| I4 Buffer overflow | 3/4 | submitted (4.1, 4.3, 4.4) |
| I5 SEQ logic blocks | 4/24 | only I5.2 aluA and I5.3 srcB done; I5.4–I5.13 — |
| I6 SEQ stages spreadsheet | 1/1 | submitted |
| I7 Pipeline latency/throughput | 5/8 | I7.6 right, I7.7 wrong, I7.8 — ; 7.1–7.5 status unknown |
| I8 Nops for hazards (only I8.1 pasted) | 2/10 | partial |
| I12 Flynn / parallelism | 1.5/5 | 12.1 half, 12.2 right, rest — |
| I13 Caching via syscalls (w01/w02/w03) | 0/4 | — |

## My answers

**I1** (representation): 61 = `./treasure 6 1`. Expired cow = `./treasure 0` (DE AD BE EF) or `./treasure 12 7`. Precious stone = `./treasure 21 25` (U+1F48E 💎) or `./treasure 14 128142`. Golden ratio = `./treasure 13 5` (1.618034). English word = `./treasure 1 6` ("true"), or `./treasure 8 3` (ROT13 of "  ENGVB  " = "RATIO"). Infinite loop = `./treasure 7 4` (bytes EB FE = x86 `jmp .`). NaN = `./treasure 11 1`. −0 = `./treasure 20 0 3` (0 × −0.5 = −0.000000). Professor = `./treasure 17 9 3 4 10` → HUTCHINSON. Play = `./treasure 4 2` (needs network). Cat = `./treasure 21 28` gives 😸; the PL key says "hello kitty", which is probably the `./treasure 16 …` star art (not checked).

**I2.1** logical (andq/xorq): ZF, SF (OF is always cleared). Arithmetic: ZF, SF, OF. Moves: None.
**I2.2** No (ZF = 1 means the result is 0, and 0 is not negative). **I2.3** for example 1 and 1. **I2.4** 0x12 & 0x5 = 0 → ZF only.
**I2.5** `xorq %rax, %rax`. True: "irmovq consumes more space" (10 bytes vs 2). UNCONFIRMED: "in all situations you could use irmovq" is probably false, because xorq also sets the CCs (ZF = 1) and irmovq doesn't. "Fewer instructions" is false (it's one for one).
**I2.6** `andq %r12, %r12`.

**I3.1** modq is an OPq, 2 bytes: 0x1b15 + 2 = **0x1b17**. **I3.2** jXX is 9 bytes: 0x28c + 9 = **0x295**.
**I3.3** call, ret (both use %rsp and set the PC non-sequentially). **I3.4** ALU, data memory.
**I3.5** (1) mrmovq/rmmovq, pushq/popq, call/ret. (2) No. (3) R[rB], R[%rsp].
**I3.6** popq, ret.

**I4** return address = the address after `call`; stored at %rsp − 8 at the call. 0x20 buffer → quads 1–4 fill the buffer, quad 5 overwrites the return address (the course solution puts `exploit` 5th).

**I5 logic blocks** (CS:APP SEQ; aluA and srcB were confirmed by PL tests):
- IncrementPC: +1 halt/nop/ret; +2 rrmovq/OPq/pushq/popq; +9 jXX/call; +10 irmovq/rmmovq/mrmovq.
- NextPC: call → valC; jXX → cond ? valC : valP; ret → valM; else valP.
- AluA: rrmovq/OPq → valA; irmovq/rmmovq/mrmovq → valC; call/pushq → −8; ret/popq → +8.
- AluB: OPq/rmmovq/mrmovq/pushq/popq/call/ret → valB; rrmovq/irmovq → 0.
- srcB: OPq/rmmovq/mrmovq → rB; push/pop/call/ret → %rsp; else NONE.
- dstE: rrmovq (cmovXX) → cond ? rB : NONE; irmovq/OPq → rB; push/pop/call/ret → %rsp; else NONE.
- dstM: mrmovq/popq → rA; else NONE.
- Addr: rmmovq/mrmovq/pushq/call → valE; popq/ret → valA.
- Data: rmmovq/pushq → valA; call → valP.
- MemCntrl: read (2) mrmovq/popq/ret; write (4) rmmovq/pushq/call; else 0.
- setCC: OPq only.
- cond: NC 1; LE (SF^OF)|ZF; L SF^OF; E ZF; NE !ZF; GE !(SF^OF); G !(SF^OF) & !ZF.

**I7** (convention matches lessons/0006): 7.1 max stage delay ≫ register delay. 7.2 surely true: more than one in flight; parts used concurrently (UNCONFIRMED whether the key also includes "increases throughput"/"increases latency"; course style says trends ≠ "always"). 7.3 330. 7.4 6 × (75 + 15) = 540. 7.5 T + 215. 7.6 T + 84. 7.7 1000/355 = 2.8169. 7.8 1000/79 = 12.658.

**I8.1** first hazard: line 6 (pushq reads %r13 written by line 5): 3 nops. Rule: nops = 4 − distance.

**I12** 12.1 a pipelined processor only (one single-threaded program); yes, the answer changes for many simulators (multi-core, hyper-threaded, distributed all help). 12.2 SIMD. 12.3 SIMD; then MISD (UNCONFIRMED). 12.4 the first four. 12.5 MIMD; get more machines (UNCONFIRMED).

**I13** (code not seen, so this is my reading of the man page): w01 slowest (it probably opens with O_SYNC, so every 1-byte write waits for the disk); both w01 and w02 use `write`; w01block is much faster; the syscall is `write`; w03 differs by fopen/fwrite/fclose (stdio buffering).
