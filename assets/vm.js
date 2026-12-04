/* vm.js — Quiz 5 drills: processes, fork, address bits, TLB translation, page-table levels.
 * Needs quiz.js and fs.js (uses FS.card) loaded first.
 *
 *   VM.fork(el)       trace a fork() loop: lines printed, processes that print, child's i
 *   VM.bits(el)       offset / VPN / PPN bit counts from VA bits, PA bits, page size
 *   VM.translate(el)  TLB table + virtual address -> offset, PPN, PA, does it fault?
 *   VM.levels(el)     PTEs per table and number of levels (or max virtual pages for fixed levels)
 *   VM.calc           the pure calculators, so answers can be checked in node
 */
(function (root) {
  'use strict';
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rint(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }
  function lg(n) { return Math.round(Math.log2(n)); }
  function fmt(n) { return Number(n).toLocaleString('en-US'); }
  function hex(n, digits) { var s = n.toString(16); while (s.length < digits) s = '0' + s; return s; }
  // all the spellings we accept for a hex answer: 1f8, 01f8, 0x1f8, 0x01f8 …
  function hexAlts(n, digits) {
    var a = [], s = n.toString(16);
    for (var d = s.length; d <= Math.max(digits, s.length) + 1; d++) { var t = hex(n, d); a.push(t, '0x' + t); }
    return a;
  }

  var calc = {
    bits: function (vaBits, paBits, page) {
      var off = lg(page);
      return { off: off, vpn: vaBits - off, ppn: paBits - off, vpages: Math.pow(2, vaBits - off), ppages: Math.pow(2, paBits - off) };
    },
    // levels needed when every page table fills exactly one page
    levels: function (vaBits, unused, page, pte) {
      var per = page / pte, perBits = lg(per), vpn = vaBits - unused - lg(page);
      return { per: per, perBits: perBits, vpn: vpn, levels: Math.ceil(vpn / perBits) };
    },
    // max virtual pages when the number of levels is fixed
    maxPages: function (vaBits, page, pte, levels) {
      var perBits = lg(page / pte), vpn = vaBits - lg(page);
      return Math.pow(2, Math.min(vpn, perBits * levels));
    },
    // fault rule used in the course-style TLB questions:
    // a missing permission faults for everyone; a supervisor page faults for user-mode access;
    // the OS (supervisor mode) may use user pages.
    faults: function (perms, pageMode, who, op) {
      var need = { read: 'R', write: 'W', execute: 'X' }[op];
      if (perms.indexOf(need) < 0) return true;
      return pageMode === 'supervisor' && who === 'user';
    },
    // simulate: for (i = start; i < n; i++) { pid = fork(); if (cond) printf }
    fork: function (n, cond) {
      var lines = 0, printers = {}, nextId = 1, firstChildI = null;
      function run(id, start, isChildJustForked) {
        for (var i = start; i < n; i++) {
          var child = nextId++;
          if (firstChildI === null) firstChildI = i;
          // parent side
          if (cond === 'parent' || cond === 'always') { lines++; printers[id] = 1; }
          // child side: resumes right after fork with the same i
          if (cond === 'child' || cond === 'always') { lines++; printers[child] = 1; }
          pending.push([child, i + 1]);
        }
      }
      var pending = [[0, 0]];
      while (pending.length) { var p = pending.shift(); run(p[0], p[1]); }
      return { lines: lines, printers: Object.keys(printers).length, procs: nextId, firstChildI: firstChildI };
    }
  };

  /* ---------- fork loop ---------- */
  function fork(el) {
    root.FS.card(el, function () {
      var n = pick([2, 2, 3, 3]), cond = pick(['parent', 'child', 'always']);
      var test = { parent: 'if (pid != 0)', child: 'if (pid == 0)', always: '' }[cond];
      var r = calc.fork(n, cond);
      var code = 'for (int i = 0; i &lt; ' + n + '; i++) {\n    pid = fork();\n' + (test ? '    ' + test + '\n        printf("I am %d\\n", i);\n' : '    printf("I am %d\\n", i);\n') + '}';
      return { q: 'Trace this loop:<pre>' + code + '</pre>',
        parts: [
          { label: 'How many processes exist at the end (including the original)?', answer: r.procs, how: 'every process alive at an iteration forks once, so the count doubles each pass: 2<sup>' + n + '</sup> = ' + r.procs },
          { label: 'How many lines are printed?', answer: r.lines, how: cond === 'always' ? 'each fork returns twice (once in the parent, once in the child) and both print. Forks happen ' + (r.procs - 1) + ' times in all, so ' + 2 * (r.procs - 1) + ' lines' : 'only the ' + (cond === 'parent' ? 'parent' : 'child') + ' side of each fork prints, and fork is called ' + (r.procs - 1) + ' times in total (1 + 2 + 4 …), so ' + r.lines + ' lines' },
          { label: 'How many different processes print?', answer: r.printers, how: cond === 'parent' ? 'a process prints only when it is the one that just called fork and it still has iterations left. The last-created processes never get to fork, so they never print: ' + r.printers + ' of ' + r.procs : cond === 'child' ? 'every process except the original was created by a fork and prints once, right after it is born: ' + r.printers : 'every process prints at least once: ' + r.printers }
        ] };
    });
  }

  /* ---------- bit counts ---------- */
  function bits(el) {
    root.FS.card(el, function () {
      var va = pick([16, 20, 24, 32, 32, 36, 48]), page = pick([256, 512, 1024, 2048, 4096, 8192, 16384]);
      var pa = pick([16, 20, 24, 28, 32]);
      if (lg(page) >= pa || lg(page) >= va) { pa = 32; va = 32; }
      var r = calc.bits(va, pa, page);
      return { q: 'Virtual addresses are <strong>' + va + ' bits</strong>, physical addresses are <strong>' + pa + ' bits</strong>, pages are <strong>' + fmt(page) + ' bytes</strong>.',
        parts: [
          { label: 'Page offset bits:', answer: r.off, how: 'log₂(' + fmt(page) + ') = ' + r.off + '. The offset picks one byte inside the page' },
          { label: 'VPN bits:', answer: r.vpn, how: 'VA bits − offset bits = ' + va + ' − ' + r.off + ' = ' + r.vpn },
          { label: 'PPN bits:', answer: r.ppn, how: 'PA bits − offset bits = ' + pa + ' − ' + r.off + ' = ' + r.ppn + '. The offset is the same on both sides, so only the page number changes' },
          { label: 'How many virtual pages?', answer: r.vpages, how: '2<sup>' + r.vpn + '</sup> = ' + fmt(r.vpages) }
        ] };
    });
  }

  /* ---------- TLB translation ---------- */
  var PERMS = ['RWX', 'RW', 'R', 'RX', 'none', 'R'];
  function translate(el) {
    root.FS.card(el, function () {
      var page = pick([256, 4096, 4096, 4096, 65536]), off = lg(page);
      var pa = pick([16, 16, 20, 24]); if (pa - off < 2) pa = off + 4;
      var va = 32, vpnBits = va - off, ppnBits = pa - off;
      var vpnDigits = Math.ceil(vpnBits / 4), ppnDigits = Math.ceil(ppnBits / 4), offDigits = Math.ceil(off / 4), paDigits = Math.ceil(pa / 4);
      var rows = [], used = {}, usedP = {};
      while (rows.length < 6) {
        var v = Math.floor(Math.random() * Math.pow(2, vpnBits)), p = rint(0, Math.pow(2, ppnBits) - 1);
        if (used[v] || usedP[p]) continue; used[v] = usedP[p] = 1;
        rows.push({ vpn: v, ppn: p, perms: pick(PERMS), mode: pick(['user', 'user', 'supervisor']) });
      }
      var r = pick(rows.filter(function (x) { return x.perms !== 'none'; }));
      var o = rint(0, page - 1), vaddr = r.vpn * page + o, paddr = r.ppn * page + o;
      var who = pick(['user', 'OS']), op = pick(['read', 'write', 'execute']);
      var f = calc.faults(r.perms === 'none' ? '' : r.perms, r.mode, who === 'OS' ? 'supervisor' : 'user', op);
      var table = '<div class="table-scroll"><table class="data"><tr><th>VPN</th><th>PPN</th><th>Perms</th><th>Mode</th></tr>' + rows.map(function (x) {
        return '<tr><td><code>0x' + hex(x.vpn, vpnDigits) + '</code></td><td><code>0x' + x.ppn.toString(16) + '</code></td><td>' + x.perms + '</td><td>' + x.mode + '</td></tr>';
      }).join('') + '</table></div>';
      var why = f ? (r.perms.indexOf(op[0].toUpperCase()) < 0 ? 'the page is ' + r.perms + ', so ' + (op === 'execute' ? 'an ' : 'a ') + op + ' faults no matter who asks' : 'the page is a supervisor page and the request comes from user mode') : 'the page allows ' + op + ' (' + r.perms + ')' + (r.mode === 'user' && who === 'OS' ? ', and the OS may use user pages' : r.mode === 'user' ? ' and it is a user page' : ' and the OS is in supervisor mode');
      return { q: 'A ' + va + '-bit virtual address space, a <strong>' + pa + '-bit physical</strong> address space and <strong>' + fmt(page) + '-byte pages</strong>. The TLB holds:' + table + 'Translate virtual address <code>0x' + hex(vaddr, 8) + '</code>. Answer in hex.',
        parts: [
          { label: 'Offset = 0x', kind: 1, text: hex(o, offDigits), alts: hexAlts(o, offDigits), ph: 'hex', how: off + ' offset bits = the low ' + (off / 4) + ' hex digit(s) of the address' },
          { label: 'PPN = 0x', kind: 1, text: r.ppn.toString(16), alts: hexAlts(r.ppn, ppnDigits), ph: 'hex', how: 'VPN = the rest of the address = 0x' + hex(r.vpn, vpnDigits) + '. Find that row in the TLB: PPN 0x' + r.ppn.toString(16) + ' (' + ppnBits + ' bits, so ' + ppnDigits + ' hex digit(s))' },
          { label: 'PA = 0x', kind: 1, text: hex(paddr, paDigits), alts: hexAlts(paddr, paDigits), ph: 'hex', how: 'glue the PPN in front of the unchanged offset: 0x' + hex(r.ppn, ppnDigits) + ' then ' + hex(o, offDigits) + ', written as ' + paDigits + ' digits for a ' + pa + '-bit address' },
          { label: 'Does a <strong>' + op + '</strong> request from <strong>' + (who === 'OS' ? 'the operating system' : 'a user process') + '</strong> fault? (yes/no)', kind: 1, text: f ? 'yes' : 'no', ph: 'yes/no', how: why }
        ] };
    });
  }

  /* ---------- page-table levels ---------- */
  function levels(el) {
    root.FS.card(el, function () {
      if (Math.random() < 0.6) {
        var va = pick([32, 39, 48, 57, 64, 64]), page = pick([512, 1024, 4096, 8192]), pte = pick([4, 8, 8, 16]);
        var unused = va === 64 ? pick([0, 5, 16]) : 0;
        var r = calc.levels(va, unused, page, pte);
        return { q: 'Virtual addresses are <strong>' + va + ' bits</strong>' + (unused ? ' (the top <strong>' + unused + '</strong> bits are unused)' : '') + ', pages are <strong>' + fmt(page) + ' bytes</strong> and PTEs are <strong>' + pte + ' bytes</strong>. Every page table fills exactly one page.',
          parts: [
            { label: 'PTEs per page table:', answer: r.per, how: 'page size ÷ PTE size = ' + fmt(page) + ' ÷ ' + pte + ' = ' + r.per + ', so each level uses log₂(' + r.per + ') = ' + r.perBits + ' bits of the VPN' },
            { label: 'Levels of page tables:', answer: r.levels, how: 'VPN bits = ' + va + (unused ? ' − ' + unused : '') + ' − ' + lg(page) + ' = ' + r.vpn + '. Levels = ⌈' + r.vpn + ' ÷ ' + r.perBits + '⌉ = ' + r.levels }
          ] };
      }
      var va2 = pick([24, 28, 32, 36]), page2 = pick([256, 512, 1024, 4096]), pte2 = pick([2, 4, 8]), L = pick([1, 2, 2, 3]);
      var mp = calc.maxPages(va2, page2, pte2, L), pb = lg(page2 / pte2), vb = va2 - lg(page2);
      return { q: 'An architecture allows virtual addresses of at most <strong>' + va2 + ' bits</strong>. This machine uses <strong>' + L + '-level</strong> page tables, <strong>' + fmt(page2) + '-byte pages</strong> and <strong>' + pte2 + '-byte PTEs</strong>, and each page table fits in one page. What is the maximum number of virtual pages in an address space?',
        parts: [{ label: 'Max virtual pages:', answer: mp, how: 'each table holds ' + fmt(page2) + ' ÷ ' + pte2 + ' = ' + (page2 / pte2) + ' PTEs = ' + pb + ' bits per level, so ' + L + ' level(s) can index ' + pb * L + ' VPN bits. The address allows ' + va2 + ' − ' + lg(page2) + ' = ' + vb + ' VPN bits. Take the smaller: 2<sup>' + Math.min(vb, pb * L) + '</sup> = ' + fmt(mp) }] };
    });
  }

  root.VM = { calc: calc, fork: fork, bits: bits, translate: translate, levels: levels };
})(typeof window !== 'undefined' ? window : globalThis);
