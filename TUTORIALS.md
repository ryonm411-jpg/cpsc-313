# Tutorial solutions (official course repo, pasted 2026-12-15)

Source: the `cpsc313/CPSC313-2026W1` repo, `tutorial/N/soln.md` (Norm Hutchinson, Vivaan Wadhwa). These are **official keys**, so they override my earlier guesses.
Have: T1, T2, T3, T4, T5, T6, T8, T9, the T8 fd diagram, the T9 hybrid example image, and a buffer-overflow stack diagram (probably T2/T3 or the in-class I4 set: start −7, val 200).
**Missing: T7, T10, T11 and later** (including the last tutorial, "the hardest quiz question from every quiz"). Statements are missing for T3 (the stage times) and T9 (the disk image and the symlink path problem).

## Rules worth knowing for the exam (new or confirmed)

**T2 (SEQ for a new instruction):** `jXX *D(rB)`: Fetch icode:ifun, rA:rB, valC = M8[PC+2], valP = PC + 10 · Decode valB = R[rB] · Execute valE = valB + valC, Cnd = Cond(CC, ifun) · Memory valM = M8[valE] · PC = Cnd ? valM : valP. A hardware catch: ifun is the jump condition, but the ALU must *add*, so it needs a logic block that forces the ALU function to 0 (add) for this icode. Q2/Q3: ret pops whatever is on the stack (pushq of rtnp → ret jumps to rtnp). Code after a `ret` doesn't run.

**T3 (timing):** SEQ latency = Σ stages + one register delay. PIPE latency = k × (max stage + r). Retire time in SEQ = latency. Throughput = 1000 / clock. Merging stages: merge the **smallest consecutive pair**; then % slower = 1 − new/old throughput.

**T4 (bubbles):**
- No forwarding: a dependency at distance 1 → **3** bubbles, distance 2 → **2**, distance 3 → **1** (H on F at distance 2 = 2).
- With forwarding: bubbles come only from load-use (1), ret (3), and mispredicts (2). Without any of those → **0**.
- Recursive sum: je mispredicted at the base case (2 squashes, forward branch predicted not-taken), mrmovq → pushq load-use (1), popq → addq load-use (1), ret 3 per call.
- Fixes: keep `*a` in a callee-saved register (pushq/popq %r14 around the body); move the pointer increment between the load and its use.

**T5:** `T a[X][Y][Z]`: the last index changes fastest. `array[i][j+1]` is 8 bytes away (unsigned long), `array[i+1][j]` is Y·8 bytes away. Row-major (inner loop on the last index) is fast. stdio buffering: fgetc reads ~8 KB per read() → ~13–15 syscalls per 100 KB instead of 100,000. Jumping 10,000 bytes past the buffer defeats it.

**T6 (official AMAT forms):**
- Hit rate reading a whole line in units of d bytes = (L/d − 1)/(L/d). 64-byte lines starting at **0xC8** (not aligned): misses at 0xC8 and 0x100 → 62/64.
- AMAT = h·hit + (1 − h)·miss, where "miss time" is the **total** time of a miss.
- Two levels: `h1·t1 + (1−h1)·(h2·t2 + (1−h2)·tmem)` with t2 = "cost to access something in L2" (total, not added to t1): .99·4 + .01·(.99·12 + .01·48) = **4.0836**. With h1 = .9 → **4.836**.
- ⚠ This differs from the Quiz 3 key (Q9: 26 vs 23, where L1 time was added on the miss paths). Read the wording: "the **cost to access** X is t" → total time; "a **penalty** of t" or "an **additional** t" → add it on top.
- Amdahl: speeding up the big fraction ×2 can beat the small fraction ×100 (Red 31.25 s vs Blue 37.625 s, speedups 1.6 vs 1.32).

**T8 (fd tables):**
- 2× open → 2 fds, 2 OFT entries, 1 vnode.
- dup2(fd3, fd4) → 0 new fds. OFT −1 only if fd4 held the last reference.
- fork then open in both → 2 fds, 2 OFT, 1 vnode. open then fork → 1 shared OFT entry.
- Diagram program: parent fds 3 (hello A), 4 (hello B), 5 = dup(4) → hello B, 6 = dup(4) → hello B, 7 → note.md (parent's own OFT entry). Child: 3, 4, 5 shared with the parent; 6 = flag.txt; dup2(6, 4) → fd 4 → flag; 7 = dup(4) → flag; 8 → note.md (the child's own OFT entry). Totals: **5 OFT entries** (hello ×2, flag, note ×2), **3 vnodes**.
- open with O_CREAT and mode 0111 → error when opened for reading or writing. read(…, 100) may return fewer than 100.
- pipe: fd[1] writes, fd[0] reads. A reader gets EOF only when **every** write end is closed, so close the unused ends.

**T9 (indexes, directories):**
- Hybrid 5/1/1/1 with 8 KB blocks: (5 + 2048 + 2048² + 2048³) × 8192.
- Multi-level with 8 roots of height ≤ 3: 8 × 2048³ × 8192 (all trees have the same height).
- Index overhead: 2049 blocks → multi-level needs more (2 trees of height 1). 6 blocks → hybrid needs more (an indirect block). The smallest LBN where hybrid is faster is 0. Where multi-level is faster: 5.
- Hybrid LBN example (9 direct, 1024 pointers per block): LBN 19103 = 9 + 1024 + 17·1024 + 662 → metadata double-indirect slot (10), double index **17**, indirect index **662**.
- open("/a/b/c"): root inode, root data, a inode, a data, b inode, b data, c inode. **open does not read c's data.** Root = inode 2 (. and .. are the same). An entry with inode 0 = deleted → error. A file used as a directory → error.
- Symlink path (2024W1 quiz problem): every inode and dir block on the path is an I/O. A symlink costs its inode + its data block. Blocks already read (entry's dir data) cost nothing. Total **11** reads.

**Stack-overflow diagram:** array[0] sits above (at a higher address than) evil_helper's RA. Negative indices walk toward lower addresses: −1 RA(evil_helper), −2 saved rbp, −3…−6 scratch[3…0], **−7 RA from arrayinit**.

## Added 2026-12-15 (later): T10 and T11
**T10 (traps, official):** always: syscalls (open/close/stat/getpid/dup2), divide by 0, executing stack data, writing a read-only page, writing to stderr (unbuffered). Sometimes: printf, fwrite (buffered). Never: setting OF, overflow, pipeline stalls. Supervisor only: changing the trap table, device I/O, scheduling/dispatching. User OK: causing a trap, changing %rsp, invalidating a cache entry, reading an FPU register. After fork, only a MAP_SHARED mmap made BEFORE the fork is shared; mapped after the fork → separate. `mypid` in proc.c = the child's pid; kill() is a syscall. Bonus answer: D and F (question not pasted: read-only stays read-only even in supervisor mode).
**T11 ("hardest quiz questions", official):**
- Stack smash: start −7, val 200 (the stack diagram image belongs to T11).
- Branch prediction: 11 stall cycles + 2 squashes. Line 7 `rrmovq %rax,%rdi` 1 stall (%rax); line 9 `subq %rbx,%rdi` 2 stalls ×5; line 10 `jg loop_start` 2 squashes. PROGRAM NOT PASTED.
- Counting hits/misses = **Quiz 3 Q9**: 32×32 doubles, DM 8 KB with 4 lines (2048-byte lines, 8 rows each), triangle j = i → 528 accesses, 4 misses, 524 hits. Stride 2: misses the same, hits drop. (The "122" the student remembered was probably 528.)
- PBN → LBN: the image from earlier is T11's: 9 direct, 1024 per block, double → 17 → 662 = LBN 19103.
Missing now: T7, the T11 statements (branch program, PBN question).
