# 0004 Final Lesson 4 (Units 1–2 in-class sets): 24/39 (counting G1, which was graded wrong by a bug)

Date: 2026-12-11

## What was learned
- Strong: condition codes (4/5), jumps/call/ret next PC, latency/throughput formulas (5/7, timing drill 1/1), Flynn basics.
- Hex addition: B1 0x2a4e + 2 → said 2a51; B6 0xffa + 0xa → said 104 (dropped the carry digit).
- SEQ table: C1 memory reads, C4 register-file sources, C6 call's Data = valP, C9 popq writes rsp and rA, C10 AluB for irmovq = 0.
- Stack: G2 gave the code address (0x14) for where the return address is stored (0x2ff8); G3 said quad 10 for a 0x30 buffer (answer 7).
- Hidden %rsp in nop counting (E2). D6 and D7 missed (pipelining effectiveness / always-true).
- F4 typed 244.14 (didn't round a count up). A4 picked the wrong test-for-zero instruction.

## Fix
- G1 grading bug: "01d" was rejected; lesson 4 now accepts leading zeros.

## Next
- Lesson 5 cumulative diagnostic retests hex carry (1.1), the stack (1.3–1.4), popq writes (1.7), memory reads (1.8) and hidden %rsp (2.3).
