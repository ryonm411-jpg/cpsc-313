/* minidrill.js — tiny endless single-answer drill with a streak counter. Needs quiz.js.
 *
 *   MiniDrill(el, gen)   gen() → { q: html, answer: string|number, hex: bool, tol: number, how: html }
 *   hex answers ignore case, a leading 0x and leading zeros. Numeric answers accept ± tol.
 *   Helpers: MiniDrill.ri(lo, hi), MiniDrill.pk(array), MiniDrill.hx(n)
 */
(function (root) {
  'use strict';
  function norm(s) { return String(s).trim().toLowerCase().replace(/^0x/, '').replace(/^0+(?=.)/, ''); }
  function MiniDrill(el, gen) {
    var streak = 0, best = 0;
    el.innerHTML = '<div class="quiz drill"></div>';
    var box = el.firstChild;
    function go(focus) {
      var p = gen();
      box.classList.remove('done');
      box.innerHTML = '<p class="q">' + p.q + '</p><p><input class="n" type="text" autocomplete="off"> <button class="btn chk" type="button">Check</button></p><div class="why"></div>';
      var inp = box.querySelector('.n');
      function check() {
        if (box.classList.contains('done') || inp.value.trim() === '') return;
        var ok = p.hex ? norm(inp.value) === norm(p.answer)
          : Math.abs(Number(inp.value.replace(/,/g, '')) - Number(p.answer)) <= (p.tol || 0) + 1e-9;
        streak = ok ? streak + 1 : 0; best = Math.max(best, streak);
        box.querySelector('.why').innerHTML = '<p><strong>' + (p.hex ? '0x' : '') + p.answer + '</strong>: ' + p.how + '</p><p class="muted">Streak: ' + streak + ' (best ' + best + ')' + (streak >= 3 ? ' · 3 in a row, you can move on.' : '') + '</p><button class="btn nx" type="button">Next →</button>';
        root.Quiz.verdict(box, ok);
        box.querySelector('.nx').addEventListener('click', function () { go(true); });
      }
      box.querySelector('.chk').addEventListener('click', check);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
      if (focus) inp.focus({ preventScroll: true });
    }
    go(false);
  }
  MiniDrill.ri = function (lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); };
  MiniDrill.pk = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  MiniDrill.hx = function (n) { return n.toString(16); };
  root.MiniDrill = MiniDrill;
})(window);
