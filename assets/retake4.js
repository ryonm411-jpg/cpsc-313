/* retake4.js — Quiz 4 retake drills, one generator per recalled question type (lesson quiz4/0013).
 *
 * R4.hybrid(el)   Q1: hybrid index "boxes" — largest file, PBN of an LBN, PBN of the indirect block, -1 cases
 * R4.index(el)    Q2: LBN -> (metadata, double, indirect) positions, and the reverse (positions -> LBN)
 * R4.mesi(el)     Q3: 3 cores from I I I, five operations, type the states after each
 * R4.mesiBack(el) Q3: the reverse — given the state changes, name the operation (e.g. 2R, 3W)
 * R4.compare(el)  Q4: XM (multi-level tree) vs hybrid — who reads in fewer IOs, whose thresholds are larger
 * R4.fd(el)       Q5: open/dup/fork/dup2 code — fds, open-file-table entries, vnodes, inodes, final offset
 * R4.disk(el)     Q8: count seeks, rotational delays, transfers, and the total time for a sector list
 *
 * Needs quiz.js and fs.js (for FS.card) first. R4.calc works in node for checking.
 */
(function (root) {
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rint(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }
  function fmt(n) { return n.toLocaleString('en-US'); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rint(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- pure calculators (checked in node) ---------- */
  var calc = {
    // hybrid with d directs, 1 indirect, 1 double (no triple unless t = 1)
    hybridMaxBlocks: function (p, d, t) { return d + p + p * p + (t ? p * p * p : 0); },
    // where does an LBN live? returns {region, meta, dbl, ind}; -1 = level not used
    hybridWhere: function (p, d, lbn) {
      if (lbn < d) return { region: 'direct', meta: lbn, dbl: -1, ind: -1 };
      var r = lbn - d;
      if (r < p) return { region: 'indirect', meta: d, dbl: -1, ind: r };
      r -= p;
      if (r < p * p) return { region: 'double', meta: d + 1, dbl: Math.floor(r / p), ind: r % p };
      return { region: 'beyond', meta: -1, dbl: -1, ind: -1 };
    },
    // reverse: double index j, indirect index k -> LBN
    lbnFromDouble: function (p, d, j, k) { return d + p + j * p + k; },
    // multi-level tree: index levels a file of n blocks needs (1 block -> 0: inode points at the data)
    depth: function (p, n) { var L = 0, cap = 1; while (cap < n) { L++; cap = Math.pow(p, L); } return L; },
    // IOs to read one block, inode not cached (course convention)
    ioXM: function (p, nBlocks) { return 2 + calc.depth(p, nBlocks); },
    ioHybrid: function (p, d, lbn) { var w = calc.hybridWhere(p, d, lbn); return { direct: 2, indirect: 3, double: 4, beyond: 5 }[w.region]; },
    // disk: sectors read in the given order
    disk: function (sectors, spt) {
      var seeks = 0, rots = 0, prev = null;
      sectors.forEach(function (s) {
        var trk = spt ? Math.floor(s / spt) : 0;
        if (prev === null || trk !== prev.trk) { seeks++; rots++; }
        else if (s !== prev.s + 1) rots++;
        prev = { s: s, trk: trk };
      });
      return { seeks: seeks, rots: rots, xfers: sectors.length };
    }
  };

  /* ---------- Q1: hybrid boxes ---------- */
  function boxTable(title, rows) {
    return '<div class="table-scroll" style="display:inline-block;vertical-align:top;margin:0 1rem .6rem 0"><table class="data" style="font-family:var(--mono);font-size:.82rem"><tr><th colspan="2">' + title + '</th></tr><tr><th>index</th><th>PBN</th></tr>' +
      rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</table></div>';
  }
  function hybrid(el) {
    root.FS.card(el, function () {
      var B = pick([32, 64, 64, 128, 1024, 4096]), a = 4, p = B / a, d = pick([7, 7, 8, 10, 12]);
      var used = {};
      function pbn() { var x; do { x = rint(100, 999); } while (used[x]); used[x] = 1; return x; }
      var inode = []; for (var i = 0; i < d; i++) inode.push(pbn());
      var ind = pbn(), dbl = pbn();
      // indirect block: a few listed entries, everything else 0
      var indList = {}; shuffle(Array.from({ length: Math.min(p, 40) }, function (_, i) { return i; })).slice(0, 3).forEach(function (k) { indList[k] = pbn(); });
      // double block: entry j -> leaf indirect block; the leaf lists a few entries
      var j = rint(0, Math.min(p, 6) - 1), leaf = pbn(), dblList = {}; dblList[j] = leaf;
      var leafList = {}; shuffle(Array.from({ length: Math.min(p, 20) }, function (_, i) { return i; })).slice(0, 3).forEach(function (k) { leafList[k] = pbn(); });

      var dx = rint(0, d - 1);
      var indKeys = Object.keys(indList).map(Number), hit1 = Math.random() < 0.65;
      var k1 = hit1 ? pick(indKeys) : (function () { var k; do { k = rint(0, Math.min(p, 40) - 1); } while (indList[k] !== undefined); return k; })();
      var lbnI = d + k1, ansI = indList[k1] !== undefined ? indList[k1] : -1;
      var leafKeys = Object.keys(leafList).map(Number), hit2 = Math.random() < 0.7;
      var k2 = hit2 ? pick(leafKeys) : (function () { var k; do { k = rint(0, Math.min(p, 20) - 1); } while (leafList[k] !== undefined); return k; })();
      var lbnD = calc.lbnFromDouble(p, d, j, k2), ansD = leafList[k2] !== undefined ? leafList[k2] : -1;
      var maxB = calc.hybridMaxBlocks(p, d, 0);

      var inoRows = inode.map(function (v, i) { return [i + ' (direct)', v]; }).concat([[d + ' (indirect)', ind], [(d + 1) + ' (double)', dbl]]);
      function listRows(o) { return Object.keys(o).map(Number).sort(function (x, y) { return x - y; }).map(function (k) { return [k, o[k]]; }); }
      var boxes = boxTable('Inode', inoRows) + boxTable('Block ' + ind, listRows(indList)) + boxTable('Block ' + dbl, listRows(dblList)) + boxTable('Block ' + leaf, listRows(leafList));
      return {
        q: 'Hybrid index: block size <strong>' + fmt(B) + '</strong> bytes, 4-byte block numbers, <strong>' + d + ' direct</strong>, 1 indirect and 1 double indirect pointer. Index positions not listed in a box hold 0 (no block). Answer <strong>−1</strong> if the block doesn\'t exist.<br>' + boxes,
        parts: [
          { label: 'Largest possible file, in bytes:', answer: maxB * B, how: 'p = ' + B + ' ÷ 4 = ' + p + ' pointers per block. (' + d + ' + ' + p + ' + ' + p + '²) blocks × ' + B + ' = ' + fmt(maxB) + ' × ' + B + ' = ' + fmt(maxB * B) },
          { label: 'PBN of LBN ' + dx + ':', answer: inode[dx], how: dx + ' < ' + d + ', so it\'s a direct pointer: read inode position ' + dx + ' → ' + inode[dx] },
          { label: 'PBN of the (single) indirect block:', answer: ind, how: 'the inode position right after the directs, position ' + d + ', holds the indirect block\'s address → ' + ind },
          { label: 'PBN of LBN ' + lbnI + ':', answer: ansI, how: lbnI + ' − ' + d + ' = ' + k1 + ' < ' + p + ', so it\'s under the indirect, at index ' + k1 + ' of block ' + ind + '. ' + (ansI === -1 ? 'Index ' + k1 + ' isn\'t listed, so it holds 0: no block → −1' : 'That entry is ' + ansI) },
          { label: 'PBN of LBN ' + lbnD + ':', answer: ansD, how: lbnD + ' − ' + d + ' − ' + p + ' = ' + (j * p + k2) + ', so it\'s under the double. Double index ⌊' + (j * p + k2) + ' ÷ ' + p + '⌋ = ' + j + ' → block ' + leaf + '; indirect index ' + (j * p + k2) + ' mod ' + p + ' = ' + k2 + ' → ' + (ansD === -1 ? 'not listed (0) → −1' : ansD) }
        ]
      };
    });
  }

  /* ---------- Q2: positions both ways ---------- */
  function index(el) {
    root.FS.card(el, function () {
      var B = pick([1024, 2048, 2048, 4096]), a = 4, p = B / a, d = pick([8, 10, 11, 11, 12]);
      var intro = 'Hybrid index: <strong>' + d + ' direct</strong>, 1 indirect, 1 double indirect. Block size <strong>' + fmt(B) + '</strong> bytes, 4-byte PBNs. Inode positions are 0–' + (d - 1) + ' for the directs, ' + d + ' for the indirect, ' + (d + 1) + ' for the double. ';
      if (Math.random() < 0.55) {
        var region = pick(['direct', 'indirect', 'indirect', 'double', 'double']);
        var lbn = region === 'direct' ? rint(0, d - 1) : region === 'indirect' ? rint(d, d + p - 1) : rint(d + p, d + p + 8 * p);
        var w = calc.hybridWhere(p, d, lbn);
        var r1 = lbn - d, r2 = lbn - d - p;
        var path = region === 'direct' ? lbn + ' < ' + d + ': a direct pointer, no index blocks'
          : region === 'indirect' ? lbn + ' − ' + d + ' = ' + r1 + ', which is < ' + p + ': under the indirect, at index ' + r1
          : lbn + ' − ' + d + ' − ' + p + ' = ' + r2 + ': under the double. ⌊' + r2 + ' ÷ ' + p + '⌋ = ' + w.dbl + ', ' + r2 + ' mod ' + p + ' = ' + w.ind;
        return { q: intro + 'For <strong>LBN ' + fmt(lbn) + '</strong>, give each position. Use −1 for a level the lookup doesn\'t use.',
          parts: [
            { label: 'Inode (metadata) position:', answer: w.meta, how: path },
            { label: 'Double-indirect index:', answer: w.dbl, how: w.dbl === -1 ? 'no double block on this path → −1' : 'position ' + w.dbl + ' of the double block' },
            { label: 'Indirect index:', answer: w.ind, how: w.ind === -1 ? 'no indirect block on this path → −1' : 'position ' + w.ind + ' of the indirect block' }
          ] };
      }
      var j = rint(0, 9), k = rint(0, p - 1), lb = calc.lbnFromDouble(p, d, j, k);
      return { q: intro + 'Position <strong>' + j + '</strong> of the double-indirect block points to an indirect block. Position <strong>' + fmt(k) + '</strong> of that indirect block points to a data block.',
        parts: [
          { label: 'First LBN under double position ' + j + ':', answer: lb - k, how: 'skip the directs (' + d + '), the single indirect (' + p + '), and ' + j + ' full indirect blocks (' + j + ' × ' + p + '): ' + d + ' + ' + p + ' + ' + (j * p) + ' = ' + fmt(lb - k) },
          { label: 'LBN of that data block:', answer: lb, how: fmt(lb - k) + ' + ' + k + ' = ' + fmt(lb) },
          { label: 'Last LBN under double position ' + j + ':', answer: lb - k + p - 1, how: 'one indirect block covers ' + p + ' LBNs: ' + fmt(lb - k) + ' + ' + (p - 1) + ' = ' + fmt(lb - k + p - 1) }
        ] };
    });
  }

  /* ---------- Q3: MESI ---------- */
  function mesiStep(st, core, op) {
    var s = st.slice(), others = [0, 1, 2].filter(function (i) { return i !== core; });
    if (op === 'W') { s[core] = 'M'; others.forEach(function (i) { s[i] = 'I'; }); return s; }
    if (s[core] !== 'I') return s;                                    // read hit: nothing changes
    var anyone = others.some(function (i) { return s[i] !== 'I'; });
    others.forEach(function (i) { if (s[i] === 'M' || s[i] === 'E') s[i] = 'S'; });
    s[core] = anyone ? 'S' : 'E';
    return s;
  }
  function mesiWhy(before, after, core, op) {
    var c = 'Core ' + (core + 1);
    if (before.join('') === after.join('')) return c + (op === 'R' ? ' reads a line it already has: a hit, no change' : ' writes its M line: a hit, no change');
    if (op === 'W') return c + ' writes: it goes to M and every other copy goes to I' + (before[core] === 'E' ? ' (E → M is silent: nobody else had it)' : '');
    var had = before.some(function (x, i) { return i !== core && x !== 'I'; });
    return c + ' reads from I: ' + (had ? 'another core has the line, so ' + c + ' gets S, and any M/E holder drops to S' + (before.indexOf('M') >= 0 ? ' (the M holder writes back)' : '') : 'nobody else has it, so ' + c + ' gets E (exclusive)');
  }
  function mesi(el) {
    root.FS.card(el, function () {
      var st = ['I', 'I', 'I'], ops = [], parts = [];
      for (var n = 0; n < 5; n++) {
        var core = rint(0, 2), op = Math.random() < 0.55 ? 'R' : 'W', nx = mesiStep(st, core, op);
        ops.push('Core ' + (core + 1) + (op === 'R' ? ' reads' : ' writes'));
        parts.push({ label: (n + 1) + '. ' + ops[n] + ' →', kind: 'txt', ph: 'e.g. SSI', w: '5rem', text: nx.join(''), how: mesiWhy(st, nx, core, op) });
        st = nx;
      }
      return { q: 'Three cores share one cache line. All three start in <strong>I I I</strong> (Core 1, Core 2, Core 3). After each operation, type the three states in order, like <code>EII</code>.', parts: parts };
    });
  }
  function mesiBack(el) {
    root.FS.card(el, function () {
      var st = ['I', 'I', 'I'], rows = ['I I I'], parts = [];
      for (var n = 0; n < 5; n++) {
        var core, op, nx, tries = 0;
        do { core = rint(0, 2); op = Math.random() < 0.55 ? 'R' : 'W'; nx = mesiStep(st, core, op); tries++; } while (nx.join('') === st.join('') && tries < 50);
        var ans = (core + 1) + op;
        parts.push({ label: 'Step ' + (n + 1) + ' (' + st.join(' ') + ' → ' + nx.join(' ') + '):', kind: 'txt', ph: 'e.g. 2R', w: '5rem', text: ans,
          alts: [op + (core + 1), 'C' + ans, 'C' + (core + 1) + ' ' + op, (core + 1) + ' ' + op, (core + 1) + (op === 'R' ? 'READ' : 'WRITE'), (core + 1) + ' ' + (op === 'R' ? 'READ' : 'WRITE')],
          how: mesiWhy(st, nx, core, op) });
        rows.push(nx.join(' ')); st = nx;
      }
      return { q: 'Three cores share a line and start in I I I. These are the states after each of five operations:<pre>' + rows.join('\n') + '</pre>Name each operation as core number + R or W (for example <code>2R</code> = Core 2 reads, <code>3W</code> = Core 3 writes).', parts: parts };
    });
  }

  /* ---------- Q4: XM vs hybrid ---------- */
  function who(x, h) { return x < h ? 'XM' : x > h ? 'Hybrid' : 'Same'; }
  function compare(el) {
    root.FS.card(el, function () {
      var B = pick([1024, 2048, 4096]), a = 4, p = B / a, d = pick([8, 10, 12]), t = pick([0, 1]), L = pick([2, 3, 3, 0]);
      var sizeKB = pick([400, 40 * 1024, 60, 2 * 1024, 200 * 1024]), nBlk = Math.ceil(sizeKB * 1024 / B);
      if (nBlk > Math.pow(p, 2) + d + p) { sizeKB = 400; nBlk = Math.ceil(400 * 1024 / B); }
      var xmIO = calc.ioXM(p, nBlk), hyIO = calc.ioHybrid(p, d, nBlk - 1);
      var small = rint(2, d), xmMax = L ? Math.pow(p, L) : null, hyMax = calc.hybridMaxBlocks(p, d, t);
      var bigAns = L ? who(-xmMax, -hyMax).replace('XM', 'XM') : 'Unable';
      // larger max file wins: who() picks the smaller number, so negate
      var sXi = B + 1, sHi = d * B + 1, sXd = p * B + 1, sHd = (d + p) * B + 1;
      var desc = '<strong>XM</strong>: the inode holds one pointer. A 1-block file points straight at its data; bigger files get a tree of index blocks, only as deep as needed' + (L ? ', at most ' + L + ' levels' : ' (the maximum depth isn\'t given)') + '.<br><strong>Hybrid</strong>: ' + d + ' direct, 1 indirect, 1 double' + (t ? ', 1 triple' : ', no triple') + '.<br>Both: block size ' + fmt(B) + ' bytes, 4-byte PBNs, nothing cached (the inode read counts). Answer <strong>XM</strong>, <strong>Hybrid</strong>, <strong>Same</strong> or <strong>Unable</strong>.';
      var opts = { kind: 'txt', ph: 'XM/Hybrid/Same/Unable', w: '9rem' };
      function txt(o) { return Object.assign({}, opts, o, { alts: (o.text === 'Hybrid' ? ['H', 'HYB'] : o.text === 'Unable' ? ['UNABLE TO DETERMINE', 'U', 'CANNOT TELL'] : []) }); }
      return { q: desc,
        parts: [
          txt({ label: 'A ' + small + '-block file: who reads its first block in fewer IOs?', text: 'Hybrid', how: 'Hybrid: inode → direct → data = 2. XM: ' + small + ' blocks need one index block, so inode → index → data = 3' }),
          txt({ label: 'A ' + fmt(sizeKB) + ' KB file (' + fmt(nBlk) + ' blocks): who reads its LAST block in fewer IOs?', text: who(xmIO, hyIO), how: 'XM: ' + fmt(nBlk) + ' blocks need ' + calc.depth(p, nBlk) + ' level(s) → ' + xmIO + ' IOs. Hybrid: LBN ' + fmt(nBlk - 1) + ' is ' + calc.hybridWhere(p, d, nBlk - 1).region + ' → ' + hyIO + ' IOs' }),
          txt({ label: 'Who supports the larger maximum file?', text: bigAns, how: L ? 'XM: ' + p + '^' + L + ' = ' + fmt(xmMax) + ' blocks. Hybrid: ' + d + ' + ' + p + ' + ' + p + '²' + (t ? ' + ' + p + '³' : '') + ' = ' + fmt(hyMax) + ' blocks' : 'XM\'s maximum depth isn\'t given, so its maximum size is unknown → Unable' }),
          txt({ label: 'Smallest file that needs an indirect block: whose is larger?', text: 'Hybrid', how: 'XM: 2 blocks, so ' + fmt(B) + ' + 1 = ' + fmt(sXi) + ' bytes. Hybrid: ' + (d + 1) + ' blocks, so ' + d + ' × ' + fmt(B) + ' + 1 = ' + fmt(sHi) + ' bytes' }),
          { label: 'Hybrid: smallest file size (bytes) that needs the double indirect:', answer: sHd, how: '(' + d + ' + ' + p + ') × ' + fmt(B) + ' + 1 = ' + fmt(sHd) + '. (XM needs its 2nd level at ' + p + ' × ' + fmt(B) + ' + 1 = ' + fmt(sXd) + ', which is smaller.)' }
        ] };
    });
  }

  /* ---------- Q5: fd tables ---------- */
  function fd(el) {
    root.FS.card(el, function () {
      var S = pick([150, 120, 200, 300]), n = pick([79, 60, 90, 100]);
      var ent = [], P = { 0: -1, 1: -2, 2: -3 }, C;
      function low(T) { for (var i = 0; ; i++) if (T[i] === undefined) return i; }
      function open(T, f) { var e = ent.length; ent.push(f); var x = low(T); T[x] = e; return x; }
      var code = ['char buff[100];'], fda = open(P, 'a.txt'), fdb;
      code.push('int fda = open("a.txt", O_RDONLY);    // a.txt is ' + S + ' bytes');
      if (Math.random() < 0.7) { fdb = low(P); P[fdb] = P[fda]; code.push('int fdb = dup(fda);'); }
      else { fdb = open(P, 'a.txt'); code.push('int fdb = open("a.txt", O_RDONLY);'); }
      code.push('int fdc;', 'int child = fork();');
      C = Object.assign({}, P);
      var pool = [
        { s: 'fdc = open("a.txt", O_RDONLY);', f: function (T) { open(T, 'a.txt'); } },
        { s: 'fdc = open("b.txt", O_RDONLY);', f: function (T) { open(T, 'b.txt'); } },
        { s: 'fdc = dup(fda);', f: function (T) { T[low(T)] = T[fda]; } }
      ];
      var extra = [
        { s: 'dup2(fda, fdb);', f: function (T) { T[fdb] = T[fda]; } },
        { s: 'close(fdb);', f: function (T) { delete T[fdb]; } }
      ];
      function side(T) {
        var lines = [], first = pick(pool); first.f(T); lines.push(first.s);
        if (Math.random() < 0.6) { var e = pick(extra); e.f(T); lines.push(e.s); }
        return lines;
      }
      var pl = side(P), cl = side(C);
      code.push('if (child > 0) {      // parent');
      pl.forEach(function (l) { code.push('    ' + l); });
      code.push('} else {              // child');
      cl.forEach(function (l) { code.push('    ' + l); });
      code.push('}', 'read(fda, buff, ' + n + ');   // both processes run this');
      function counts(T) {
        var fds = Object.keys(T).map(Number).filter(function (x) { return x >= 3; }), es = {}, fs = {};
        fds.forEach(function (x) { es[T[x]] = 1; fs[ent[T[x]]] = 1; });
        return { fds: fds.length, oft: Object.keys(es).length, vn: Object.keys(fs).length, list: fds.map(function (x) { return x + '→E' + (T[x] + 1) + '(' + ent[T[x]] + ')'; }).join(', ') };
      }
      var cp = counts(P), cc = counts(C), e1 = P[fda];
      var ref = [P, C].reduce(function (s, T) { return s + Object.keys(T).filter(function (x) { return T[x] === e1; }).length; }, 0);
      var off = Math.min(S, 2 * n);
      return { q: '<pre>' + code.join('\n') + '</pre>fds 0–2 are already open. Count only fds 3 and up. "OFT entries" = distinct open-file-table entries the process\'s fds point to; vnodes and on-disk inodes = one per distinct file.',
        parts: [
          { label: 'Parent: open fds (3+):', answer: cp.fds, how: 'parent table: ' + cp.list },
          { label: 'Parent: OFT entries:', answer: cp.oft, how: 'a new entry only comes from open(); dup, dup2 and fork share' },
          { label: 'Parent: vnodes (= on-disk inodes):', answer: cp.vn, how: 'one per distinct file, however many times it was opened' },
          { label: 'Child: open fds (3+):', answer: cc.fds, how: 'child table: ' + cc.list },
          { label: 'Child: OFT entries:', answer: cc.oft, how: 'the child shares the entries it inherited and adds one per open() it makes' },
          { label: 'Child: vnodes (= on-disk inodes):', answer: cc.vn, how: 'distinct files the child can reach' },
          { label: 'Reference count of fda\'s entry (E1):', answer: ref, how: 'count every fd, in both processes, that points at E1' },
          { label: 'fda\'s offset after both reads:', answer: off, how: 'parent and child share E1, so both reads move one offset: ' + n + ' + ' + n + ' = ' + (2 * n) + (2 * n > S ? ', but the file has only ' + S + ' bytes, so it stops at ' + S : '') }
        ] };
    });
  }

  /* ---------- Q8: disk counting ---------- */
  function disk(el) {
    root.FS.card(el, function () {
      var spt = Math.random() < 0.35 ? pick([80, 100, 50]) : 0, start = spt ? spt - rint(2, 6) : rint(20, 90);
      var secs = [], s = start;
      var runs = rint(2, 3);
      for (var r = 0; r < runs; r++) { var len = rint(2, 5); for (var i = 0; i < len; i++) secs.push(s++); s += rint(2, 9); }
      var seek = pick([4, 5, 6, 8, 10]), rot = pick([2, 3, 4, 4.17]), x = pick([0.1, 0.2, 0.25, 0.5]);
      var c = calc.disk(secs, spt), total = c.seeks * seek + c.rots * rot + c.xfers * x;
      return { q: 'Average seek <strong>' + seek + ' ms</strong>, average rotational delay <strong>' + rot + ' ms</strong>, transfer time <strong>' + x + ' ms per sector</strong>' + (spt ? ', <strong>' + spt + ' sectors per track</strong> (track 0 = sectors 0–' + (spt - 1) + ')' : ', all sectors on the same track') + '. The head starts on another track. Sectors are read in this order: <strong>' + secs.join(', ') + '</strong>.',
        parts: [
          { label: 'Seeks:', answer: c.seeks, how: spt ? 'one seek each time the track changes (the first read counts): ' + c.seeks : 'every sector is on one track, so only the first read seeks: 1' },
          { label: 'Rotational delays:', answer: c.rots, how: 'one at the start of every unbroken run of consecutive sectors on one track: ' + c.rots },
          { label: 'Transfers:', answer: c.xfers, how: 'one per sector: ' + c.xfers },
          { label: 'Total time (ms):', answer: Math.round(total * 1000) / 1000, tol: 0.006, how: c.seeks + '×' + seek + ' + ' + c.rots + '×' + rot + ' + ' + c.xfers + '×' + x + ' = ' + (Math.round(total * 1000) / 1000) }
        ] };
    });
  }

  root.R4 = { calc: calc, hybrid: hybrid, index: index, mesi: mesi, mesiBack: mesiBack, compare: compare, fd: fd, disk: disk, mesiStep: mesiStep };
})(typeof window !== 'undefined' ? window : globalThis);
