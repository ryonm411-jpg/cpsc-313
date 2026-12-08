/* tlb2.js — I29-style TLB translation with odd sizes: pages whose offset is not a whole
 * number of hex digits (8-byte pages → 3 offset bits), VA/PA widths like 14/12 or 40/32,
 * and answers that must have exactly ceil(PA bits / 4) hex digits, or the word "fault".
 * Needs quiz.js and fs.js (FS.card) first.
 *
 *   TLB2.calc.translate({vaBits, paBits, page, rows, va, who, op}) -> { vpn, off, row, fault, why, pa, text }
 *   TLB2.drill(el)
 */
(function (root) {
  'use strict';
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rint(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }
  function lg(n) { return Math.round(Math.log2(n)); }
  function hex(n, d) { var s = n.toString(16); while (s.length < d) s = '0' + s; return s; }
  function bin(n, d) { var s = n.toString(2); while (s.length < d) s = '0' + s; return s; }
  var LETTER = { read: 'R', write: 'W', execute: 'X' };

  var calc = {
    translate: function (o) {
      var off = lg(o.page), vpn = Math.floor(o.va / o.page), offset = o.va % o.page, padD = Math.ceil(o.paBits / 4);
      var row = null;
      o.rows.forEach(function (r) { if (r.vpn === vpn) row = r; });
      var fault = false, why;
      if (!row) { fault = true; why = 'VPN 0x' + vpn.toString(16) + ' is not in the TLB: a miss counts as fault here'; }
      else if (row.mode === 'supervisor' && o.who === 'user') { fault = true; why = 'the page is a supervisor page and the request comes from a user process'; }
      else if (row.perms.indexOf(LETTER[o.op]) < 0) { fault = true; why = 'the page is ' + (row.perms || 'none') + ', so ' + o.op + ' is not allowed'; }
      else why = 'the page allows ' + o.op + ' (' + row.perms + ')' + (row.mode === 'user' ? ' and it is a user page' : ' and the OS is asking');
      var pa = row ? row.ppn * o.page + offset : null;
      return { vpn: vpn, off: offset, offBits: off, row: row, fault: fault, why: why, pa: pa, text: fault ? 'fault' : hex(pa, padD) };
    }
  };

  function drill(el) {
    root.FS.card(el, function () {
      var shape = pick([
        { va: 14, pa: 12, pages: [2, 4, 8, 16, 32] },
        { va: 16, pa: 14, pages: [8, 32, 128] },
        { va: 40, pa: 32, pages: [4096] },
        { va: 32, pa: 32, pages: [4096, 2048, 512] },
        { va: 24, pa: 20, pages: [64, 256, 1024] }
      ]);
      var page = pick(shape.pages), off = lg(page), vpnBits = shape.va - off, ppnBits = shape.pa - off;
      var rows = [], used = {};
      while (rows.length < 5) {
        var v = Math.floor(Math.random() * Math.pow(2, vpnBits));
        if (used[v]) continue; used[v] = 1;
        rows.push({ vpn: v, ppn: Math.floor(Math.random() * Math.pow(2, ppnBits)), perms: pick(['R', 'RW', 'RX', 'RWX', 'none', 'R']), mode: pick(['user', 'user', 'supervisor']) });
      }
      var who = pick(['user', 'user', 'user', 'OS']), op = pick(['read', 'read', 'write', 'execute']);
      var target = Math.random() < 0.85 ? pick(rows).vpn : (function () { var x; do { x = Math.floor(Math.random() * Math.pow(2, vpnBits)); } while (used[x]); return x; })();
      var va = target * page + rint(0, page - 1);
      var t = calc.translate({ vaBits: shape.va, paBits: shape.pa, page: page, rows: rows, va: va, who: who === 'OS' ? 'supervisor' : 'user', op: op });
      var vaD = Math.ceil(shape.va / 4), vpnD = Math.ceil(vpnBits / 4), ppnD = Math.ceil(ppnBits / 4), paD = Math.ceil(shape.pa / 4);
      var tbl = '<div class="table-scroll"><table class="data"><tr><th>VPN</th><th>PPN</th><th>Permissions</th><th>Mode</th></tr>' + rows.map(function (r) {
        return '<tr><td><code>0x' + hex(r.vpn, vpnD) + '</code></td><td><code>0x' + hex(r.ppn, ppnD) + '</code></td><td>' + r.perms + '</td><td>' + r.mode + '</td></tr>';
      }).join('') + '</table></div>';
      var split = off % 4 === 0
        ? 'The offset is ' + off + ' bits = exactly ' + off / 4 + ' hex digit(s), so just chop: VPN = 0x' + hex(t.vpn, vpnD) + ', offset = 0x' + hex(t.off, off / 4) + '.'
        : 'The offset is ' + off + ' bits, <strong>not</strong> a whole number of hex digits, so go through binary: 0x' + hex(va, vaD) + ' = <code>' + bin(va, shape.va).slice(0, vpnBits) + ' | ' + bin(va, shape.va).slice(vpnBits) + '</code>. VPN = 0x' + t.vpn.toString(16) + ' (= VA ÷ ' + page + '), offset = ' + t.off + '.';
      var build = t.fault ? '' : ' PA = PPN × ' + page + ' + offset = 0x' + t.row.ppn.toString(16) + ' × ' + page + ' + ' + t.off + ' = 0x' + t.pa.toString(16) + ', written with ' + paD + ' hex digits for a ' + shape.pa + '-bit PA: <strong>0x' + t.text + '</strong>.';
      return {
        q: 'A ' + shape.pa + '-bit physical address space, ' + page + '-byte pages and a ' + shape.va + '-bit virtual address space. The TLB holds:' + tbl +
          'Translate a <strong>' + op + '</strong> request from ' + (who === 'OS' ? '<strong>the operating system</strong>' : '<strong>a user process</strong>') + ' for VA <code>0x' + hex(va, vaD) + '</code>. Type the PA in hex with the right number of digits, or <code>fault</code>.',
        parts: [{ label: 'PA = 0x', kind: 1, text: t.text, alts: t.fault ? [] : ['0x' + t.text], ph: 'hex or fault', w: '9rem',
          how: split + ' ' + (t.fault ? 'Fault: ' + t.why + '.' : 'No fault: ' + t.why + '.' + build) }]
      };
    });
  }

  root.TLB2 = { calc: calc, drill: drill };
})(typeof window !== 'undefined' ? window : globalThis);
