// "Guess first" prompts on the project pages.
// Markup: <div class="guess" data-guess="id" data-gate="#figure-id" data-answer="value"
//              data-right="text" data-wrong="text"> ...buttons with data-v, a .skip button, a .res paragraph... </div>
// The chart named by data-gate stays blurred until the visitor picks something or taps "just show me".
// Without JavaScript nothing is gated, so the charts are always readable.
// Fires a "guess:reveal" event on document ({ id }) so the page can animate its chart in.
(function () {
  var blocks = document.querySelectorAll('.guess');
  if (!blocks.length) return;
  window.__guessOn = true;

  function count(path, title) {
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: path, title: title, event: true }); } catch (e) {}
  }

  blocks.forEach(function (g) {
    var id = g.dataset.guess, answer = g.dataset.answer;
    var target = document.querySelector(g.dataset.gate);
    var opts = g.querySelectorAll('.opts button');
    var skip = g.querySelector('.skip');
    var res = g.querySelector('.res');
    var done = false;

    if (target) { target.classList.add('gated'); target.setAttribute('inert', ''); }

    function reveal() {
      if (target) { target.classList.remove('gated'); target.removeAttribute('inert'); }
      document.dispatchEvent(new CustomEvent('guess:reveal', { detail: { id: id } }));
    }

    opts.forEach(function (b) {
      b.addEventListener('click', function () {
        if (done) return;
        done = true;
        var right = b.dataset.v === answer;
        opts.forEach(function (o) {
          o.disabled = true;
          if (o.dataset.v === answer) o.classList.add('is-answer');
        });
        if (!right) b.classList.add('is-pick');
        res.textContent = right ? g.dataset.right : g.dataset.wrong;
        res.hidden = false;
        if (skip) skip.hidden = true;
        try { if (window.__sfx) window.__sfx.play('tick'); } catch (e) {}
        count('guess/' + id + '/' + b.dataset.v + (right ? '/right' : '/wrong'), 'guess ' + id + ': ' + b.dataset.v);
        reveal();
      });
    });

    if (skip) skip.addEventListener('click', function () {
      if (done) return;
      done = true;
      g.hidden = true;
      count('guess/' + id + '/skipped', 'guess ' + id + ': skipped');
      reveal();
    });
  });
})();
