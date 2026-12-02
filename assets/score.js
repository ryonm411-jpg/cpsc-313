/* score.js — live score for every fixed .quiz on the page (drills excluded).
 * <div id="score"></div> … Score.mount(document.getElementById('score'))
 * Counts per <section data-topic="…"> too, and offers a "Copy results" button.
 */
(function (root) {
  'use strict';
  function tally() {
    var all = { ok: 0, done: 0, total: 0 }, by = {};
    document.querySelectorAll('.quiz:not(.drill)').forEach(function (q) {
      var sec = q.closest('[data-topic]'), t = sec ? sec.dataset.topic : 'Other';
      by[t] = by[t] || { ok: 0, done: 0, total: 0, missed: [] };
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
    function render() {
      var s = tally();
      el.innerHTML = '<p><strong>Score: ' + s.all.ok + ' / ' + s.all.done + '</strong> answered (' + s.all.total + ' questions)</p>' +
        '<div class="table-scroll"><table class="data"><tr><th>Topic</th><th>Right</th><th>Missed</th></tr>' +
        Object.keys(s.by).map(function (k) { var b = s.by[k]; return '<tr><td>' + k + '</td><td>' + b.ok + ' / ' + b.total + '</td><td>' + b.missed.join(', ') + '</td></tr>'; }).join('') +
        '</table></div><button class="btn ghost" type="button">Copy results</button>';
      el.querySelector('button').addEventListener('click', function () {
        var t = Object.keys(s.by).map(function (k) { var b = s.by[k]; return k + ': ' + b.ok + '/' + b.total + (b.missed.length ? ' missed ' + b.missed.join(',') : ''); }).join('\n');
        var txt = 'Score ' + s.all.ok + '/' + s.all.done + '\n' + t;
        try { navigator.clipboard.writeText(txt); } catch (e) {}
        this.textContent = 'Copied';
      });
    }
    render();
    new MutationObserver(function (m) { if (m.some(function (r) { return r.target.closest && !r.target.closest('#' + el.id); })) render(); })
      .observe(document.body, { subtree: true, childList: true });
  }
  root.Score = { mount: mount };
})(window);
