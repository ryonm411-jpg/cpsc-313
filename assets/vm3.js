/* vm3.js — I30-style drills: what fits inside a PTE, and flat (single-level) tables.
 * Needs quiz.js and fs.js (FS.card) first.
 *
 *   VM3.pte(el)   max physical pages from PTE size + metadata (overlap allowed or x86-aligned),
 *                 and unused VA bits / virtual pages for a flat table that fits in one page
 *   VM3.calc      pure calculators (checked in node against I30.3, I30.4, I30.5)
 */
(function (root) {
  'use strict';
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function lg(n) { return Math.round(Math.log2(n)); }
  function fmt(n) { return Number(n).toLocaleString('en-US'); }

  var calc = {
    // I30.3: the PPN may overlap offset positions -> every non-metadata bit is PPN
    ppnBitsOverlap: function (pteBytes, meta) { return 8 * pteBytes - meta; },
    // I30.4: x86-style -> the low (offset-bits) positions are reserved for metadata/unused,
    // so the PPN gets what is left above them (if metadata needs more than that, it wins)
    ppnBitsAligned: function (pteBytes, meta, page) { return 8 * pteBytes - Math.max(meta, lg(page)); },
    // I30.5: a flat table that fits in one page -> page/PTE entries -> that many VPN bits
    flatVpnBits: function (page, pteBytes) { return lg(page / pteBytes); },
    unusedBits: function (va, page, pteBytes) { return va - lg(page) - lg(page / pteBytes); }
  };

  function pte(el) {
    root.FS.card(el, function () {
      var kind = pick(['overlap', 'aligned', 'aligned', 'unused', 'unused']);
      var page = pick([32, 64, 128, 256, 512, 1024]), pteB = pick([2, 2, 4]), meta = pick([4, 5, 6, 7]);
      var off = lg(page);
      if (kind === 'unused') {
        var per = page / pteB, vb = lg(per), va = off + vb + pick([2, 3, 4, 5, 6, 8]);
        var un = calc.unusedBits(va, page, pteB);
        return { q: 'A machine has <strong>' + va + '-bit</strong> virtual addresses, and each address space is one <strong>flat</strong> page table that fits in a single page. Pages are <strong>' + fmt(page) + ' bytes</strong>, PTEs are <strong>' + pteB + ' bytes</strong>, and each PTE needs <strong>' + meta + '</strong> bits of metadata.',
          parts: [
            { label: 'How many virtual pages can one address space have?', answer: per, how: 'the one table holds ' + fmt(page) + ' ÷ ' + pteB + ' = ' + per + ' PTEs, one per virtual page' },
            { label: 'How many bits of the virtual address are unused?', answer: un, how: per + ' PTEs = ' + vb + ' VPN bits; offset = log₂ ' + page + ' = ' + off + '. Used = ' + vb + ' + ' + off + ' = ' + (vb + off) + ', so ' + va + ' − ' + (vb + off) + ' = ' + un + ' unused. The metadata bits don\'t matter here' }
          ] };
      }
      var vaBits = off + lg(page / pteB);
      var aligned = kind === 'aligned';
      var bits = aligned ? calc.ppnBitsAligned(pteB, meta, page) : calc.ppnBitsOverlap(pteB, meta);
      var low = Math.max(meta, off);
      return { q: 'A machine supports a <strong>' + vaBits + '-bit</strong> virtual address space with a single flat page table that fits in one page. Pages are <strong>' + fmt(page) + ' bytes</strong>, PTEs are <strong>' + pteB + ' bytes</strong>, and each PTE needs <strong>' + meta + '</strong> bits of metadata. ' +
          (aligned ? 'The page number must <strong>not</strong> overlap any offset bit positions (like x86).' : 'The page number <strong>may</strong> overlap offset bit positions (no unused bits in the PTE).') + ' What is the maximum number of physical pages?',
        parts: [
          { label: 'PPN bits:', answer: bits, how: aligned ? 'the PTE has ' + 8 * pteB + ' bits. The low ' + off + ' positions line up with the offset, so they are reserved for the ' + meta + ' metadata bits' + (meta < off ? ' (plus ' + (off - meta) + ' unused)' : meta > off ? ' (metadata needs ' + meta + ', more than ' + off + ', so ' + meta + ' are reserved)' : '') + ': ' + 8 * pteB + ' − ' + low + ' = ' + bits : 'the PTE has ' + 8 * pteB + ' bits; take away ' + meta + ' metadata bits: ' + bits },
          { label: 'Max physical pages:', answer: Math.pow(2, bits), how: '2<sup>' + bits + '</sup> = ' + fmt(Math.pow(2, bits)) }
        ] };
    });
  }

  root.VM3 = { calc: calc, pte: pte };
})(typeof window !== 'undefined' ? window : globalThis);
