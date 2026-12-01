# Mission: Quiz 5 (CPSC 313, Unit 5: Processes and Virtual Memory)

> Separate from the top-level MISSION.md (Quiz 2) and lessons/quiz1, quiz3, quiz4.

## Why
Do well on Quiz 5: 50 minutes in ORCA (PrairieTest). Started 2026-11-30; the student asked to be taught as a complete beginner ("assume I know nothing"). Schedule puts Quiz 5 at the end of week 13 / the week of 12/7 (exact date not yet given).

## Success looks like (QI5.1 learning goals)
- Read binary dumps of directories; compare V6 and ext2 (carried over from Unit 4).
- Define process, address space, process isolation, virtual memory; explain how VM gives isolation.
- Explain why the OS is special: supervisor mode, privilege, and how/when the OS runs (system calls, exceptions, interrupts).
- Trace fork loops; fork vs exec.
- Explain why memory is organized in pages; define the TLB; translate VA -> PA through a TLB with permissions and modes.
- Count VPN/PPN/offset bits; PTEs per table; levels of page tables; max virtual pages for fixed levels.
- Compare multi-level file indexes with multi-level page tables; describe x86-64 VM (48-bit VA, 4 levels, CR3) and generalize.
- Prior goals still count (I17.1-style cache hit/miss expressions).

## Constraints
- Quiz references: y86 sheets, cache summary, Amdahl, MESI diagram, man pages (open, close, fopen, fclose, read, write, lseek, dup, fork, execve, pipe, ascii).
- Course slides override outside sources. Unit 5 slides (11/23 Process Isolation, 11/25 Protected Control Transfer, 11/27 TLBs, 11/30 x86 VM, 12/2 VM Faults, 12/4 Clock) not yet supplied.
