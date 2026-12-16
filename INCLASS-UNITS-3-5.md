# In-class sets I12–I31 (pasted 2026-12-16)

These are **my** answers, not PL keys. Clock, LRU/LFU and the dirent answers come from scripts (`assets/clock.js`, a scratch simulator). Things that depend on a convention I can't see are marked UNCONFIRMED.
I8–I11 and P9 are in INCLASS-UNITS-2-3.md. I18, I21 and I27 were already 100% (lab-style, no key needed).

## Unit 3: parallelism and caches

| Q | Answer | Why |
|---|---|---|
| I12.1 | **pipelined only**; then **Yes** | One simulator is a single thread, so extra cores or machines don't help it. Pipelining speeds up any program. Many independent simulators can go on multicore, hyper-threaded or distributed machines |
| I12.2 | **SIMD** | |
| I12.3 | **SIMD**; then **MISD** (UNCONFIRMED, MIMD is arguable) | AVX = one instruction on packed data. A stream passed through different transforms = several instruction streams on one data stream |
| I12.4 | network speed, local vs remote files, limiting resource, memory per machine | The number of pipeline stages doesn't matter |
| I12.5 | **MIMD**; **more machines** | Scale out is cheaper and has no ceiling |
| I13.2 | **write**, **write**; the diff is an `open` flag (O_SYNC-style) | The slow one forces every write to reach the disk before returning, so the OS can't cache it |
| I14.1 | **64** KB | 2¹² lines × 16 B |
| I14.2 | **14** | 16K/256 = 64 lines → 6 index, 8 offset → 28 − 14 |
| I14.3 | **1024** | 64K / 64 |
| I14.4 | **3** | 8-byte lines |
| I14.5 | **46** | 64 lines → 6 index + 6 offset + 34 tag |
| I14.6 | **6** | 4K/64 = 64 lines |
| I14.7 | **11.75** ns | .73·5 + .27·30 (30 = the whole miss time) |
| I14.8 | **75** % | 4-byte lines: 1 miss + 3 hits each |
| I15.1 | P1 `A,B,C,D,A,B,C,D,A,B` · P2 `A,B,C,D,E,F,G,H,I,J` · P3 `A,B,C,D,E,A,B,C,D,E` | 5 items cycling through 4 LRU slots: always evicts the next one needed |
| I15.2 | **12** hits | LRU simulation |
| I15.3 | **9** hits | LFU simulation, ties go to the earliest slot |
| I16.1 | **377.36** s | 712 × (.06 + .94/2) |
| I16.2 | **2.2059** | 1 / (.18 + .82/3) |
| I16.3 | **1.4647**× | ALU 76.7 s is fixed → memory must go 690.3 → 471.3 |
| I16.4 | **124**; **4810** | 7914 B fits in 8 KB → only first-pass misses, ⌈7914/64⌉. 30759 B > cache → every block misses every pass: 481 × 10 |
| I16.5 | read: **none of the above**; written: **the cache** (UNCONFIRMED) | A write-back hit touches only the cache |
| I17.2 | `V && D && ((A >> 9) != T)` | Write back only if valid, dirty, and the tag is different |
| I17.4 | **126** ns | Write-through + no-allocate: every write goes to the source. A hit runs in parallel, so max(21,126). The hit rate is a trap |
| I18.1 | predict **ikj / kij** fastest, **jki / kji** slowest | The inner loop over j walks rows of B and C → stride 1 |
| I20.1 | **Yes** | Write-allocate miss → fetch the line from the source |
| I20.2 | **No** | A clean read hit is local |
| I20.3 | **Yes**, both the source and the siblings | Ask for the line. A sibling holding it in M must supply it or write it back |
| I20.4 | **Yes**, the siblings only (invalidate) | S → M |
| I20.5 | **S**, **none** | |
| I20.6 | **256 bytes** (UNCONFIRMED: real Pentium D lines are 64 B, so the graph is showing prefetch) | Strides ≥ 256 reach the full ~95 ns plateau. Stride 128 stops near 40 and 16–64 stay low, so they still hit within a fetched line |
| I20.7 | **90 ns** | The top plateau is about 95 ns; 90 is the nearest choice |
| I20.8 | **between 256 KB and 1 MB** (UNCONFIRMED, could be 1–4 MB) | Latency starts rising at about 512–768 KB and jumps by 1–1.5 MB. The cache size is where the rise starts |
| I20.9 | **impossible to determine** | Latency stays flat to the 8 MB edge of the graph: memory never runs out, so the graph gives no upper bound |

## Units 4–5: files, processes, VM

| Q | Answer | Why |
|---|---|---|
| I22.2 | **Not enough info** | dup2 shares the offset: write 996 bytes, read 869 → readbyte is at 1865, which we never wrote |
| I22.3 | **874** | Threads share the fd table. fd 6 = dup of fd1 → same offset. T1's `open` has its own offset |
| I23.1 | **8.3333** ms; **31.457** MB/s (or **30** if MB = 2²⁰, UNCONFIRMED) | 262144 B × 120 rev/s |
| I23.2 | **No**; **115.94** ms; **206.54** ms | per block: 0.2604 transfer. Non-contiguous = 5.9 + 4.1667 + 0.2604 = 10.3271. Seq = 11 × 10.3271 + 9 × 0.2604. Random = 20 × 10.3271 |
| I23.3 | same cylinder, same track, nearby tracks (short seeks) | The others make it *worse* or aren't true (same platter still needs a seek) |
| I23.4 | **21.95** ms | 10 blocks: 8.1 × 0.1302 + 1.9 × (6.7 + 4.1667 + 0.1302) |
| I23.5 | **47.7** (UNCONFIRMED: 4 platters = 8 surfaces) | 576 = 9 tracks. Extent = seek + 8 revs + seek + 1 rev = 159.2 ms. Random = 576 × (4.6 + 8.333 + 0.2604) = 7599.6 ms. If 4 tracks/cylinder: 3 seeks → 46.4 |
| I24.1 | **2** | inode + data (104988 < the max extent) |
| I24.2 | **3** | 512 pointers/block → 1 index level: inode + index + data |
| I24.3 | **4** | 512 ptrs: direct 0–7, indirect 8–519, double from 520 → inode + dbl + single + data |
| I24.4 | method only: **root row 34437 → entry [1] = X → row X → entry [0]** | 16 B / 2 B = 8 pointers per block. Block 8 → root slot 8 / 8 = 1, then slot 8 % 8 = 0. The pasted copy runs the numbers together, so I can't read the values: a screenshot is needed |
| I24.5 | method only: **row 26420 → entry [7] = Y → row Y → entry [7]** | direct 0–3, indirect 4–11, double from 12: 75 − 12 = 63 → slot 63 / 8 = 7, then 63 % 8 = 7. Values: same problem, a screenshot is needed |
| I25.1 | **Rodent** | |
| I25.2 | **symbolic link** (type 0x0a) | 0x68 = "Arctic Fox" at 0x8c |
| I25.3 | **0x64** | entry at 0x18 |
| I25.4 | **10** | Follow d_reclen; skip inode 0 ("Red panda" at 0x7c). Counts . and .. |
| I26.1–2 | **ext2**, **ext2** | ext2 has triple indirect |
| I26.3 | **4** | 256 ptrs, 12 direct → triple range (> 65803): triple + double + single + data |
| I26.4 | **V6** | V6 = fixed 16-byte entries; ext2 = 8 + 4 = 12 bytes for names ≤ 4 chars |
| I28.2 / .3 | **clone** / **execve** | |
| I29.1 | **fault** | supervisor page, user request |
| I29.2 | **0x022ca0bb** | VPN 0x34eb49b → 0x022ca, R user, read OK |
| I29.3 | **0x7b1** | 8-byte pages: offset = 3 bits = 1, VPN = 0x3691 ≫ 3 = 0x6d2 → 0x0f6, R user. 0x0f6 ≪ 3 \| 1 |
| I30.1 | **2048** | 8 MB / 4 KB |
| I30.2 | **7** | 15 − 8 (also 256/2 = 128 PTEs) |
| I30.3 | **2048** | PTE 16 − 5 metadata = 11 bits of PPN |
| I30.4 | **33554432** (2²⁵) | 32 − 7 offset bits |
| I30.5 | **4** | 9 offset + 7 VPN (512/4 = 128 PTEs) = 16 bits used |
| I31.1 | 0x9c 1 · 0xbd 1 · 0x5b 0 · 0x5e 1 (UNCONFIRMED hand convention) | 3 hits; c9 → slot 3; 5e clears all four, evicts c9; 9c evicts 3e |
| I31.2 | 0x66 1 0 · 0xd1 0 1 · 0x70 0 0 · 0xae 1 1 | Only the read of 0x66 misses: the write hand cleans 0x70, the replacement hand clears all use bits and evicts dirty 0x58 from slot 0 |
