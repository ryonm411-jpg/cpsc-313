# 0005 Final Lesson 5 (cumulative diagnostic): 18/39

Date: 2026-12-14

## Score by unit
U1 3/8 · U2 4/7 · U3 3/8 · U4 3/7 · U5 5/9

## What was learned
- **Pattern: the student stops one step early or drops a term.** It's a habit, not missing concepts:
  - 1.3 gave 0x49 (the value) for where the return address is stored. 4th miss (Quiz 1, L4 G2, L5).
  - 1.6 gave 9 (the flipped bits of 0xF6), with no +1 and no sign.
  - 2.6 gave 220 (the SEQ cycle in ps), not 1000/220. 2.7 gave 14.2 = 1000/70, with no register delay.
  - 5.3 gave 10 (bits per level), not the number of levels (2).
  - 1.4 said quad 4 (the saved %rbp), not 5. 3.6 = c + 3d. 4.7 = 1 + 2 (a directory starts at 2).
- Other misses: 1.5 read the bytes big-endian (22). 2.5 CPI 3.57 = 50/14 (the fraction upside down). 3.2 missed the direct-mapped conflict (0x00 and 0x40 share line 0). 3.3 = 30 misses for 15 accesses. 3.5 = 180 (no method). 3.7 course MSI M → I. 4.4 = 8288 (never multiplied blocks by the block size). 4.5 = 4 disk reads, not 3. 4.6 link count 0 after rm, although names g and h remain. 5.2 chopped hex digits with a 6-bit offset. 5.4 L1 index 386, not 36. 5.8 clock victim.
- Now right: hex carry (1.1, missed in L4), memory reads (1.8), forwarding and load/use, hidden %rsp nops, ret = 3, tag bits, Amdahl, E → M silently, disk time (4.1, missed in L2), dup lowest fd, **fork shared offset (4.3, missed 3 times before)**, the aligned PTE → pages case, fork count, CoW, execve.

## Next
- L6 = U1 + U3 (final/0006). L7 = U4 + the pipeline formulas (final/0007). L8 = U5. Mock on Dec 16.
- Teach the habits: write down what kind of thing the answer is before calculating, and write the full formula first. Add sanity checks (misses ≤ accesses, CPI ≥ 1, a count can't be 0 while a name still exists).
