/* clock.js — page replacement with the clock algorithm (I31.1) and the two-handed clock (I31.2).
 * Needs quiz.js and fs.js (FS.card) first.
 *
 *   Clock.calc.one(frames, hand, refs)        one-handed clock; frames = [{vpn, use}], refs = ['5b', …]
 *   Clock.calc.two(frames, rHand, wHand, ops) two-handed clock; frames = [{vpn, use, dirty}], ops = [{op:'r'|'w', vpn}]
 *     both return { frames, hand(s), log: [lines] }
 *   Clock.drill(el)       endless one-handed tables
 *   Clock.drill2(el)      endless two-handed tables (use + dirty)
 *
 * CONVENTION (UNCONFIRMED against the P28 video):
 *   - the hand starts by looking at the slot it points to (it does not move first)
 *   - use bit 1: clear it, move on; use bit 0: evict that page
 *   - the new page gets use = 1, and the hand STAYS on the slot it just filled
 *     (I31.2 says "leave the clock hand in the slot that you just replaced")
 *   - a hit sets use = 1 (and dirty = 1 on a write); the hand does not move on a hit
 *   Set Clock.ADVANCE = true to move the hand one past the filled slot instead.
 */
(function (root) {
  'use strict';
  var api = { ADVANCE: false };
  function copy(fr) { return fr.map(function (f) { return Object.assign({}, f); }); }
  function find(fr, v) { for (var i = 0; i < fr.length; i++) if (fr[i].vpn === v) return i; return -1; }
  function show(fr, marks) {
    return fr.map(function (f, i) {
      return (marks[i] || ' ') + i + ':' + f.vpn + '/' + f.use + (f.dirty === undefined ? '' : '/' + f.dirty);
    }).join('  ');
  }

  var calc = {
    one: function (frames, hand, refs) {
      var fr = copy(frames), n = fr.length, log = [];
      refs.forEach(function (v) {
        var i = find(fr, v);
        if (i >= 0) { fr[i].use = 1; log.push(v + ': hit in slot ' + i + ', use = 1'); return; }
        var steps = [];
        while (fr[hand].use === 1) { steps.push(hand); fr[hand].use = 0; hand = (hand + 1) % n; }
        var out = fr[hand].vpn;
        fr[hand] = { vpn: v, use: 1 };
        log.push(v + ': miss. ' + (steps.length ? 'Clear use in slot' + (steps.length > 1 ? 's ' : ' ') + steps.join(', ') + '; ' : '') +
          'slot ' + hand + ' (' + out + ') has use 0 → evict it, load ' + v + ' with use 1' +
          (api.ADVANCE ? ', hand moves to ' + ((hand + 1) % n) : ', hand stays on slot ' + hand));
        if (api.ADVANCE) hand = (hand + 1) % n;
      });
      return { frames: fr, hand: hand, log: log };
    },

    two: function (frames, r, w, ops) {
      var fr = copy(frames), n = fr.length, log = [];
      ops.forEach(function (o) {
        var v = o.vpn, wr = o.op === 'w', i = find(fr, v), name = (wr ? 'write ' : 'read ') + v;
        if (i >= 0) {
          fr[i].use = 1; if (wr) fr[i].dirty = 1;
          log.push(name + ': hit in slot ' + i + ', use = 1' + (wr ? ', dirty = 1' : '')); return;
        }
        var line = name + ': miss. ';
        // 1. the write hand cleans one dirty page, starting where it points
        var found = -1;
        for (var k = 0; k < n; k++) { var j = (w + k) % n; if (fr[j].dirty) { found = j; break; } }
        if (found >= 0) { fr[found].dirty = 0; w = found; line += 'Write hand cleans slot ' + found + ' (' + fr[found].vpn + ') and stays there. '; }
        else line += 'Write hand finds nothing dirty, stays at ' + w + '. ';
        // 2. the replacement hand runs the ordinary clock
        var steps = [];
        while (fr[r].use === 1) { steps.push(r); fr[r].use = 0; r = (r + 1) % n; }
        if (steps.length) line += 'Clear use in slot' + (steps.length > 1 ? 's ' : ' ') + steps.join(', ') + '. ';
        var out = fr[r];
        if (out.dirty) { w = (w + 1) % n; line += 'Slot ' + r + ' (' + out.vpn + ') is dirty: write it, then replace; write hand moves to ' + w + '. '; }
        else line += 'Slot ' + r + ' (' + out.vpn + ') has use 0 → evict. ';
        fr[r] = { vpn: v, use: 1, dirty: wr ? 1 : 0 };
        line += 'Load ' + v + ' (use 1, dirty ' + (wr ? 1 : 0) + ')' + (api.ADVANCE ? ', hand moves on.' : ', hand stays on slot ' + r + '.');
        if (api.ADVANCE) r = (r + 1) % n;
        log.push(line);
      });
      return { frames: fr, hand: r, whand: w, log: log };
    }
  };
  api.calc = calc;

  /* ---------- drills ---------- */
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rint(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }
  function hx() { var s = rint(0x10, 0xff).toString(16); return '0x' + s; }
  function pool(k) { var s = {}, out = []; while (out.length < k) { var v = hx(); if (!s[v]) { s[v] = 1; out.push(v); } } return out; }
  function table(fr, cols) {
    return '<div class="table-scroll"><table class="data" style="width:auto"><tr><th>Slot</th><th>Virtual page</th><th>Use</th>' + (cols > 2 ? '<th>Dirty</th>' : '') + '</tr>' +
      fr.map(function (f, i) { return '<tr><td>' + i + '</td><td><code>' + f.vpn + '</code></td><td>' + f.use + '</td>' + (cols > 2 ? '<td>' + f.dirty + '</td>' : '') + '</tr>'; }).join('') + '</table></div>';
  }
  function parts(fr, dirty) {
    var p = [];
    fr.forEach(function (f, i) {
      p.push({ label: 'Slot ' + i + ' page', kind: 1, text: f.vpn, alts: [f.vpn.slice(2)], ph: '0x..', w: '5rem', how: 'slot ' + i + ' ends as ' + f.vpn });
      p.push({ label: 'use', answer: f.use, how: 'use bit ' + f.use });
      if (dirty) p.push({ label: 'dirty', answer: f.dirty, how: 'dirty bit ' + f.dirty });
    });
    return p;
  }
  function trace(log) { return '<p><strong>Step by step</strong></p><ol>' + log.map(function (l) { return '<li><code>' + l + '</code></li>'; }).join('') + '</ol>'; }

  api.drill = function (el) {
    root.FS.card(el, function () {
      var all = pool(8), fr = all.slice(0, 4).map(function (v) { return { vpn: v, use: rint(0, 1) }; });
      var hand = rint(0, 3), refs = [], k = rint(6, 8), cur = fr;
      for (var i = 0; i < k; i++) {
        var inMem = cur.map(function (f) { return f.vpn; }), out = all.filter(function (v) { return inMem.indexOf(v) < 0; });
        refs.push(Math.random() < 0.5 ? pick(inMem) : pick(out));
        cur = calc.one(fr, hand, refs).frames;
      }
      var out = calc.one(fr, hand, refs);
      return { q: 'Memory holds 4 pages (slots 0–3). The clock hand starts at <strong>slot ' + hand + '</strong>.' + table(fr, 2) +
          'References: <code>' + refs.join(', ') + '</code>. Fill in the table afterwards.',
        parts: parts(out.frames, false), extra: trace(out.log) };
    });
  };

  api.drill2 = function (el) {
    root.FS.card(el, function () {
      var all = pool(7), fr = all.slice(0, 4).map(function (v) { return { vpn: v, use: rint(0, 1), dirty: rint(0, 1) }; });
      var r = rint(0, 3), w = rint(0, 3), ops = [], k = rint(5, 7), cur = fr;
      for (var i = 0; i < k; i++) {
        var inMem = cur.map(function (f) { return f.vpn; }), out = all.filter(function (v) { return inMem.indexOf(v) < 0; });
        ops.push({ op: pick(['r', 'w']), vpn: Math.random() < 0.55 ? pick(inMem) : pick(out) });
        cur = calc.two(fr, r, w, ops).frames;
      }
      var res = calc.two(fr, r, w, ops);
      return { q: 'Memory holds 4 pages. The <strong>replacement hand</strong> starts at slot ' + r + ' and the <strong>write hand</strong> at slot ' + w + '.' + table(fr, 3) +
          'Operations: <code>' + ops.map(function (o) { return (o.op === 'w' ? 'write ' : 'read ') + o.vpn; }).join(', ') + '</code>. Fill in the table afterwards.',
        parts: parts(res.frames, true), extra: trace(res.log) };
    });
  };

  root.Clock = api;
})(typeof window !== 'undefined' ? window : globalThis);
