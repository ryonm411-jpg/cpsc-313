# In-class sets, Units 2–3 (pasted 2026-12-15)

My answers, computed with a D-cycle simulator (scratchpad `pipe.js`). The rules are taken from the official T4/T11 keys:
- **No forwarding:** consumer D ≥ producer D + 4 (3/2/1 stalls at distance 1/2/3).
- **Forwarding:** valE is ready the next cycle; valM (mrmovq/popq) costs 1 load-use stall.
- **Mispredict:** +2 cycles, 2 instructions squashed. CCs never stall.

Status: the student says to assume nothing was attempted by them. PL scores are not evidence.

| Q | Answer | Note |
|---|---|---|
| I8.1 | **line 6**, **3 nops** | pushq %r13 right after mrmovq → %r13 at distance 1 (PIPE-: 3 nops) |
| I9.2 | **1** | only M_valE forwarded: the producer must be in M when the consumer is in D (distance 2). Distance 1 → it's in E, not forwarded |
| I9.4 | **2** (UNCONFIRMED) | m_valM is latched into the *Decode register*, so the consumer gets it the cycle after the load leaves M: the consumer is in F while the load is in M → distance 3 → 2 in between |
| I10.1 | **2** | −8 / −19 = 0 → jl not taken, mispredict 2. No load-use (popq is last) |
| I10.2 | **3** | −4 ^ −19 = 17 → jle not taken (2) + popq %r8 → xorq %rbp,%r8 load-use (1) |
| I11.1 | stalls **22**, squashed **16** | BTFNT: backward jg predicted not taken, 9 iterations, 8 taken → 8 mispredicts. Stalls: 7:1, 8:1, 9:1 (1st iteration), 9:2 ×8, then mulq → rrmovq %r9 3 |
| I11.2 | stalls **35**, squashed **18** | never taken; rax 1..10 → 10 iterations, 9 taken. Stalls 7:1, 8:1, then 10:3 ×10 (rbp from line 9, distance 1), 15:3 |
| I11.3 | **1.264** | 1 + .14·.55·2 + .11·1. jmp has no penalty (its target valC is known at fetch) |
| I11.4 | squashed **8**, data **15**, control **0**, CPI **69/42 ≈ 1.6** | r8 5 → 0: je mispredicted 4× (predicted taken). Stalls: first addq on rrmovq r8 (3) + subq on rrmovq r10 (3) ×4. 42 instructions incl. halt; +4 fill (UNCONFIRMED peer problem) |
| I13.1 | **w01** (probably) | code not seen: w01 = one write() syscall per byte |
| I13.3 | **much more quickly**; the syscall is **write** | batching writes = a write cache |
| I15.3 | **9** hits (LFU, ties → earliest slot, a re-loaded item restarts at 1) | |
| I15.4 | 00: 01 X / 00 · 01: 11 / 01 X · 10: 11 X / 10 · 11: 10 X / 01 | 0111 → set 11, tag 01 → hit way 1 → LRU = way 0 |
| I15.5 | 00: 11 / 01 X · 01: 11 / 10 X · 10: 00 X / 10 · 11: 00 / 11 X | 1101 miss → set 01 way 0; 1100 miss → set 00 way 0; 0011 hit ×2 (set 11 way 0) |
| I17.1 | `V && ((A >> 9) == T)` | 64-byte lines → 6 offset bits, 8 sets → 3 index bits, tag = A ≫ 9 |
| I17.3 | **0x45** | 0x07: offset 1, index 11, tag 00000 → line 11 is valid with tag 0 → hit, byte 1 |

**Didn't come through** (the "[Pasted text #N +xx lines]" placeholders): I8.2+, I9.1, I9.3, I10.3+, I13.2, I13.4, I15.1–2, I17.2, I17.4. Later sets (I12–I31) are in INCLASS-UNITS-3-5.md (pasted 2026-12-16).
