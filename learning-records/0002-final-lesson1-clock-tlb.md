# 0002 Final Lesson 1 (clock + odd-size TLBs): 7/8 fixed, TLB drill 1/1, clock drill 0/1

Date: 2026-12-09

## What was learned
- TLB with odd sizes: T1–T3 and the 1 KB-page drill all right (non-hex offset, PA padding, supervisor check first). The two I29 traps look fixed.
- Clock C1–C3 right. Clock drill missed 2 use bits: on the 0xcd miss the hand clears EVERY slot it passes (3, 0, 1) before reaching the victim. The student kept slot 3 and slot 1 at 1 (slot 1 had just been hit, but the hand still clears it).
- Two-handed: C4 right, C5 wrong (the write hand cleaning a page leaves its use bit alone). Two-handed drill not tried.

## Correction to earlier records
- The student says most PrairieLearn in-class assignments were NOT attempted. The "low in-class scores" (I8–I11, I14–I17, I20, I23–I26, I29, I31) in final/MISSION.md came from a gradebook and are NOT evidence of weakness. Weak areas must come from quizzes and lesson results.

## Next
- Re-run the one-hand clock drill and the two-handed drill (2 in a row) before moving on.
- Cumulative diagnostic to find real weak spots.
