# Mission: CPSC 313 Final Exam

> Separate from the top-level MISSION.md (Quiz 2) and lessons/quiz1, quiz3, quiz4, quiz5.

## Why
Bring the course grade back up to around the class average. The final is worth 36%. Its Unit 5 part can also replace the Quiz 5 grade (53%). The exam is on **2026-12-18** in the CBTF: 130 minutes, cumulative, and "we do not expect to especially emphasize any one part of the course" (QI6.1). Started 2026-12-08.

## Starting point (2026-12-08)
- Quizzes: Q0 77, Q1 64 (retake 63), Q2 81, Q3 22 (retake 60), Q4 53, Q5 53. Effective quiz average is about 63%.
- In-class PrairieLearn scores are NOT evidence: the student says most were never attempted (2026-12-09). Known weak spots come only from quizzes and lesson results. A cumulative diagnostic will find the rest.

## Success looks like
Every course learning outcome, at quiz speed:
- y86: encoding, SEQ stages, pipelining hazards, forwarding, stall counting, CPI, reordering code (Units 1–2).
- Caches: address bits, tracing, replacement, write policies, Amdahl, strides, MSI/MESI (Unit 3).
- File systems: disks, fds and dup/fork sharing, indexes, directories and hexdumps, V6 vs ext2 (Unit 4).
- Processes and VM: fork/exec/wait/pipe, traps, TLB translation, page-table levels, PTE contents, faults, and clock / two-handed clock (Unit 5).

## Constraints
- Exam references (QI6.1): y86 reference and calling conventions; SEQ and PIPE diagrams; cache-parameter summary; Amdahl; MSI and MESI diagrams; man pages for open, close, read, write, lseek, dup, fork, execve, pipe, **mmap**, **wait**; and a crowd-sourced sheet. Calculator: a base-conversion calculator is provided (Piazza, confirmed). The crowd-sourced sheet is provided too. No C-programming questions, but you may read C or write a line or two; Quiz 0 C material is fair game. The final mixes several concepts in one question and needs more thinking than the quizzes (instructor via r/UBC; Piazza).
- 1 KB = 1024 B.
- Course slides override outside sources. Slide 5.6 ("Two-handed clocks and wrapup") and the P28 clock video are not in the workspace, so the clock convention is UNCONFIRMED (see assets/clock.js).
