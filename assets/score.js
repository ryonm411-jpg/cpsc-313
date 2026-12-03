/* score.js — live score for every fixed .quiz on the page (drills excluded).
 * <div id="score"></div> … Score.mount(document.getElementById('score'))
 * Counts per [data-topic] (any element) too, and offers a "Copy results" button.
 * Optional data-review="lesson.html" on a topic element: misses get a Review link,
 * and a "Fix these first" list (weakest topic first) appears above the table.
 */
(function (root) {
  'use strict';
  function tally() {
    var all = { ok: 0, done: 0, total: 0 }, by = {};
    document.querySelectorAll('.quiz:not(.drill)').forEach(function (q) {
      var sec = q.closest('[data-topic]'), t = sec ? sec.dataset.topic : 'Other';
      by[t] = by[t] || { ok: 0, done: 0, total: 0, missed: [], review: sec && sec.dataset.review };
      by[t].total++; all.total++;
      var v = q.querySelector('.verdict');
      if (v) {
        by[t].done++; all.done++;
        if (v.classList.contains('ok')) { by[t].ok++; all.ok++; }
        else by[t].missed.push(q.dataset.id || '?');
      }
    });
    return { all: all, by: by };
  }
  function mount(el) {
    var key = 'score:' + location.pathname, saved = null;
    try { saved = JSON.parse(localStorage.getItem(key)); } catch (e) {}
    function text(s) {
      return 'Score ' + s.all.ok + '/' + s.all.done + '\n' + Object.keys(s.by).map(function (k) { var b = s.by[k]; return k + ': ' + b.ok + '/' + b.total + (b.missed.length ? ' missed ' + b.missed.join(',') : ''); }).join('\n');
    }
    function render() {
      var s = tally();
      if (s.all.done) { saved = { when: new Date().toLocaleString(), txt: text(s) }; try { localStorage.setItem(key, JSON.stringify(saved)); } catch (e) {} }
      var weak = Object.keys(s.by).filter(function (k) { return s.by[k].missed.length && s.by[k].review; })
        .sort(function (a, b) { var x = s.by[a], y = s.by[b]; return x.ok / x.done - y.ok / y.done; });
      el.innerHTML = '<p><strong>Score: ' + s.all.ok + ' / ' + s.all.done + '</strong> answered (' + s.all.total + ' questions)</p>' +
        (weak.length ? '<p><strong>Fix these first:</strong> ' + weak.map(function (k) { return '<a href="' + s.by[k].review + '">' + k + '</a>'; }).join(' · ') + '</p>' : '') +
        '<div class="table-scroll"><table class="data"><tr><th>Topic</th><th>Right</th><th>Missed</th></tr>' +
        Object.keys(s.by).map(function (k) { var b = s.by[k]; return '<tr><td>' + k + '</td><td>' + b.ok + ' / ' + b.total + '</td><td>' + b.missed.join(', ') + (b.missed.length && b.review ? ' · <a href="' + b.review + '">review</a>' : '') + '</td></tr>'; }).join('') +
        '</table></div><button class="btn ghost" type="button">Copy results</button>' +
        (!s.all.done && saved ? '<p class="muted">Your last saved attempt (' + saved.when + '):</p><pre><code>' + saved.txt + '</code></pre>' : '');
      el.querySelector('button').addEventListener('click', function () {
        try { navigator.clipboard.writeText(text(s)); } catch (e) {}
        this.textContent = 'Copied';
      });
    }
    render();
    new MutationObserver(function (m) { if (m.some(function (r) { return r.target.closest && !r.target.closest('#' + el.id); })) render(); })
      .observe(document.body, { subtree: true, childList: true });
  }
  root.Score = { mount: mount };
})(window);
