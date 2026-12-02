/* vm2.js — Quiz 5 drills from slides 5.3–5.5. Needs quiz.js and fs.js (FS.card) first.
 *
 *   VM2.faults(el)   a page's state + an access -> does it fault? does the process keep running?
 *   VM2.count(el)    count page faults for a strided pass over an array
 *   VM2.reach(el)    memory reachable from one PTE / one whole table at level k (as 2^n bytes)
 *   VM2.ppn(el)      PPN / VPN bits from DRAM size and VA width (slide 5.3 style)
 *   VM2.calc         pure calculators (checked in node)
 */
(function (root) {
  'use strict';
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rint(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }
  function lg(n) { return Math.round(Math.log2(n)); }
  function fmt(n) { return Number(n).toLocaleString('en-US'); }
  var UNITS = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB'];
  function human(pow2) { var u = Math.floor(pow2 / 10); if (u > 6) u = 6; return Math.pow(2, pow2 - 10 * u) + ' ' + UNITS[u]; }

  var calc = {
    // slide 5.5 "Page Faults Summary"
    fault: function (state, op, perms) {
      if (state === 'free') return { fault: true, runs: false, why: 'the page is not allocated: a segmentation fault. The OS kills the process' };
      if (state === 'cow') return op === 'write'
        ? { fault: true, runs: true, why: 'copy-on-write: the OS copies the page, maps the copy writable, and resumes the process' }
        : { fault: false, runs: true, why: 'copy-on-write pages are readable; only a write faults' };
      var need = { read: 'R', write: 'W', execute: 'X' }[op];
      if (perms.indexOf(need) < 0) return { fault: true, runs: false, why: 'the access type isn\'t allowed (' + perms + ') and the page isn\'t copy-on-write, so the OS terminates the process' };
      if (state === 'swapped') return { fault: true, runs: true, why: 'a page fault: the page is valid but on disk. The OS copies it into DRAM, updates the PTE, and resumes the process' };
      return { fault: false, runs: true, why: 'the page is mapped and the access is allowed: the hardware translates it, no OS involved' };
    },
    // pages touched by reading start, start+stride, … for count accesses (none in memory, nothing evicted)
    count: function (start, bytes, stride, page) {
      var seen = {}, n = 0;
      for (var a = start; a < start + bytes; a += stride) { var p = Math.floor(a / page); if (!seen[p]) { seen[p] = 1; n++; } }
      return n;
    },
    // log2 of bytes reachable from one PTE at level k (1 = top) and from a whole table at level k
    reach: function (page, pte, levels, k) {
      var e = lg(page / pte), off = lg(page);
      var entry = off + e * (levels - k);
      return { entry: entry, table: entry + e, e: e, off: off };
    }
  };

  var STATES = [
    ['mapped', 'allocated and mapped in DRAM'],
    ['swapped', 'allocated but swapped out to disk'],
    ['free', 'not allocated (nothing is there)'],
    ['cow', 'shared copy-on-write after a fork (write bit 0)']
  ];
  function faults(el) {
    root.FS.card(el, function () {
      var s = pick(STATES), op = pick(['read', 'write', 'execute', 'read', 'write']);
      var perms = s[0] === 'cow' ? 'R' : pick(['R', 'RW', 'RX', 'RW']);
      if (s[0] === 'cow' && op === 'execute') op = 'read';
      var r = calc.fault(s[0], op, perms);
      var desc = s[0] === 'free' || s[0] === 'cow' ? s[1] : s[1] + ', permissions ' + perms + ', user mode';
      return { q: 'A user process does a <strong>' + op + '</strong> on a page that is <strong>' + desc + '</strong>.',
        parts: [
          { label: 'Does it fault? (yes/no)', kind: 1, text: r.fault ? 'yes' : 'no', alts: r.fault ? ['y'] : ['n'], ph: 'yes/no', how: r.why },
          { label: 'Does the process keep running afterwards? (yes/no)', kind: 1, text: r.runs ? 'yes' : 'no', alts: r.runs ? ['y'] : ['n'], ph: 'yes/no', how: r.runs ? 'it continues (after the OS fixes things, if it faulted)' : 'the OS kills it' }
        ] };
    });
  }

  function count(el) {
    root.FS.card(el, function () {
      var page = pick([512, 1024, 2048, 4096]), pages = rint(3, 12), bytes = page * pages;
      var stride = pick([4, 8, 64, page / 2, page, page * 2]);
      var aligned = Math.random() < 0.65, start = aligned ? 0 : pick([page / 2, page / 4, 100]);
      var n = calc.count(start, bytes, stride, page);
      var where = aligned ? 'starts at the beginning of a page' : 'starts ' + fmt(start) + ' bytes into a page';
      var how = stride > page ? 'stride ' + fmt(stride) + ' > page size, so some pages are skipped: ' + n + ' pages touched'
        : aligned ? fmt(bytes) + ' ÷ ' + fmt(page) + ' = ' + pages + ' pages, and the stride (' + fmt(stride) + ') ≤ page size, so every page is touched once: ' + n
        : n === pages + 1 ? 'an unaligned array straddles one extra page: ' + pages + ' + 1 = ' + n + ' pages touched'
        : 'the array spans ' + (pages + 1) + ' pages, but with stride = page size the reads land once per page-width, so only ' + n + ' different pages are touched';
      return { q: 'Pages are <strong>' + fmt(page) + ' bytes</strong>. An array of <strong>' + fmt(bytes) + ' bytes</strong> ' + where + ', and none of it is in memory. You read every <strong>' + fmt(stride) + (stride === 1 ? 'st' : 'th') + '</strong> byte once. Nothing is evicted. How many page faults?',
        parts: [{ label: 'Page faults:', answer: n, how: how + '. Each page faults only on its first touch' }] };
    });
  }

  function reach(el) {
    root.FS.card(el, function () {
      var page = pick([4096, 4096, 1024, 2048, 8192]), pte = pick([8, 8, 4]), levels = pick([4, 4, 3, 2]);
      if (page === 4096 && pte === 8) levels = pick([4, 4, 3]);
      var k = rint(1, levels), what = pick(['entry', 'table']);
      var r = calc.reach(page, pte, levels, k), ans = r[what];
      return { q: 'A machine has <strong>' + fmt(page) + '-byte pages</strong>, <strong>' + pte + '-byte PTEs</strong> and <strong>' + levels + ' levels</strong> of page tables (L1 is the one CR3 points at, L' + levels + ' points at data pages). How much memory can be reached through ' + (what === 'entry' ? '<strong>one PTE</strong> in an L' + k + ' table' : '<strong>one whole L' + k + ' page table</strong>') + '? Answer n in 2<sup>n</sup> bytes.',
        parts: [{ label: '2^', answer: ans, unit: 'bytes', how: 'each table has ' + fmt(page) + ' ÷ ' + pte + ' = 2<sup>' + r.e + '</sup> entries. An L' + levels + ' entry reaches one page (2<sup>' + r.off + '</sup>); each level up multiplies by 2<sup>' + r.e + '</sup>. ' + (what === 'entry' ? 'One L' + k + ' entry: 2<sup>' + r.off + ' + ' + r.e + '×' + (levels - k) + '</sup>' : 'A whole L' + k + ' table = its ' + '2<sup>' + r.e + '</sup> entries × what each reaches: 2<sup>' + ans + '</sup>') + ' = ' + human(ans) }] };
    });
  }

  function ppn(el) {
    root.FS.card(el, function () {
      var gb = pick([4, 8, 16, 32, 64, 128]), mb = Math.random() < 0.25 ? pick([256, 512]) : 0;
      var page = pick([4096, 4096, 8192, 2048]), va = pick([32, 48, 48, 39]);
      var memPow = mb ? lg(mb) + 20 : lg(gb) + 30, off = lg(page);
      return { q: 'A machine has <strong>' + (mb ? mb + ' MB' : gb + ' GB') + '</strong> of DRAM, <strong>' + fmt(page) + '-byte pages</strong>, and uses <strong>' + va + ' bits</strong> of virtual address.',
        parts: [
          { label: 'Physical address bits:', answer: memPow, how: (mb ? mb + ' MB = 2<sup>' + lg(mb) + '</sup> × 2<sup>20</sup>' : gb + ' GB = 2<sup>' + lg(gb) + '</sup> × 2<sup>30</sup>') + ' = 2<sup>' + memPow + '</sup> bytes' },
          { label: 'PPN bits:', answer: memPow - off, how: memPow + ' − ' + off + ' offset bits = ' + (memPow - off) },
          { label: 'VPN bits:', answer: va - off, how: va + ' − ' + off + ' = ' + (va - off) }
        ] };
    });
  }

  root.VM2 = { calc: calc, faults: faults, count: count, reach: reach, ppn: ppn };
})(typeof window !== 'undefined' ? window : globalThis);
