# 0003 Final Lesson 2 (trust your sheet): 3/14

Date: 2026-12-09

## What was learned
- Right: S2 (pop reads at valA), S4 (load/use = 1 stall + m_valM), S7 (Amdahl).
- Unit 4 0/3: S8 gave only the transfer time (0.083, no seek and no half rotation); S9 said 4 (counted the symlink and more); S10 didn't pick the shared offset after fork (3rd time this has been missed: Quiz 4 L6, L11).
- Unit 5 0/4: S13 = 325, which is the L4 index of that VA, so the bit-splitting works but the levels are numbered backwards. S14 = 16 (counted the unused VA bits, not PTE bits). S11 240 / S12 65536 don't follow any method, so the PTE → max-pages steps aren't known.
- Units 1–3: S1 (locals −0x10), S3 = 13 (forgot the +4), S5 = 12, S6 = 14 (used the DM count for FA-LRU).

## Next
- lessons/final/0003-fix-lesson2-misses.html. Then the cumulative diagnostic.
