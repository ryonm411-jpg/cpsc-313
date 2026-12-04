/* fork2.js — fork-tracing drill with the twists: one-sided forks, break, exit, nested ifs.
 * Needs quiz.js and fs.js (FS.card) first.
 *
 *   Fork2.drill(el)   random fork program -> lines printed, processes in total
 *   Fork2.calc.run(prog, n)  simulate any program written as prog(fork, print, exit, n)
 *
 * The simulator really explores both sides of every fork (it replays the program with
 * every sequence of fork results), so answers are computed, not hand-derived.
 */
(function (root) {
  'use strict';
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var EXIT = {}, NEED = {};

  // A trace = the fork results one process line saw (0 = was the child, 1 = was the parent).
  // Each finished trace is exactly one process. A print belongs to that process only if
  // every fork after the print returned "parent" in this trace; that way no line is counted twice.
  function run(prog, n) {
    var procs = 0, lines = 0;
    (function go(prefix) {
      var k = 0, prints = [];
      try {
        prog(function () { if (k >= prefix.length) throw NEED; return prefix[k++] ? 4242 : 0; },
             function () { prints.push(k); },
             function () { throw EXIT; }, n);
      } catch (e) {
        if (e === NEED) { go(prefix.concat([0])); go(prefix.concat([1])); return; }
        if (e !== EXIT) throw e;
      }
      procs++;
      prints.forEach(function (at) { if (prefix.slice(at).every(function (c) { return c === 1; })) lines++; });
    })([]);
    return { procs: procs, lines: lines };
  }

  // code(n) is what the student sees; prog is the same program in JS; hint explains the trick.
  var T = [
    { code: function (n) { return 'int i;\nfor (i = 0; i &lt; ' + n + '; i++)\n    if (fork() == 0) break;\nprintf("%d\\n", i);'; },
      prog: function (f, p, x, n) { var i; for (i = 0; i < n; i++) if (f() == 0) break; p(); },
      hint: 'each child <code>break</code>s out at once, so only the original keeps forking: ' },
    { code: function (n) { return 'int i;\nfor (i = 0; i &lt; ' + n + '; i++)\n    if (fork() != 0) break;\nprintf("%d\\n", i);'; },
      prog: function (f, p, x, n) { var i; for (i = 0; i < n; i++) if (f() != 0) break; p(); },
      hint: 'this time the <em>parent</em> breaks out and the new child carries on the loop, so it\'s a chain, one fork per round: ' },
    { code: function (n) { return 'for (int i = 0; i &lt; ' + n + '; i++) {\n    fork();\n    printf("x\\n");\n}'; },
      prog: function (f, p, x, n) { for (var i = 0; i < n; i++) { f(); p(); } },
      hint: 'everyone forks every round and everyone prints every round, so count the processes alive after each fork (2, 4, 8 …) and add them up: ' },
    { code: function (n) { return 'for (int i = 0; i &lt; ' + n + '; i++)\n    fork();\nprintf("x\\n");'; },
      prog: function (f, p, x, n) { for (var i = 0; i < n; i++) f(); p(); },
      hint: 'no ifs, so the count doubles every round, and each process prints once at the end: ' },
    { code: function (n) { return 'for (int i = 0; i &lt; ' + n + '; i++) {\n    if (fork() == 0) printf("child\\n");\n    else             printf("parent\\n");\n}'; },
      prog: function (f, p, x, n) { for (var i = 0; i < n; i++) { if (f() == 0) p(); else p(); } },
      hint: 'every fork prints twice (one line from each side). Fork calls = 1 + 2 + 4 …, so lines = 2 × fork calls: ' },
    { code: function (n) { return 'for (int i = 0; i &lt; ' + n + '; i++)\n    if (fork() == 0)\n        exit(0);\nprintf("x\\n");'; },
      prog: function (f, p, x, n) { for (var i = 0; i < n; i++) if (f() == 0) x(); p(); },
      hint: 'every child exits before it reaches the printf, so only the original prints. The children still count as processes: ' },
    { code: function () { return 'pid_t pid = fork();\nif (pid != 0)\n    fork();\nprintf("x\\n");'; },
      prog: function (f, p) { var pid = f(); if (pid != 0) f(); p(); },
      hint: 'only the parent (pid ≠ 0) forks the second time; the child skips it: ' },
    { code: function () { return 'if (fork() == 0)\n    fork();\nprintf("x\\n");'; },
      prog: function (f, p) { if (f() == 0) f(); p(); },
      hint: 'only the <em>child</em> forks the second time; the original skips it: ' },
    { code: function () { return 'fork();\nif (fork() == 0)\n    fork();\nprintf("x\\n");'; },
      prog: function (f, p) { f(); if (f() == 0) f(); p(); },
      hint: 'after the first line there are 2 processes. Both run the second fork, making 2 children, and only those 2 children fork again: ' },
    { code: function (n) { return 'for (int i = 0; i &lt; ' + n + '; i++) {\n    pid_t pid = fork();\n    if (pid == 0)\n        printf("x\\n");\n}'; },
      prog: function (f, p, x, n) { for (var i = 0; i < n; i++) { if (f() == 0) p(); } },
      hint: 'only the child side prints, once per fork call, and children keep looping. Fork calls = 1 + 2 + 4 …: ' }
  ];

  function drill(el) {
    root.FS.card(el, function () {
      var t = pick(T), n = pick([2, 3, 3]), r = run(t.prog, n);
      return { q: 'Trace it. Draw the tree: one dot per process, one line per fork.<pre><code>' + t.code(n) + '</code></pre>',
        parts: [
          { label: 'Lines printed:', answer: r.lines, how: t.hint + r.lines + ' lines' },
          { label: 'Processes in total (including the original):', answer: r.procs, how: 'every fork call adds exactly one process, so processes = 1 + fork calls = ' + r.procs }
        ] };
    });
  }

  root.Fork2 = { calc: { run: run, templates: T }, drill: drill };
})(typeof window !== 'undefined' ? window : globalThis);
