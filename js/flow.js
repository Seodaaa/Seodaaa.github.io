// One straight path through the whole site, so nobody has to guess where to go next.
//   01 the rain  ->  02 me  ->  03 work (with its two projects inside)  ->  04 say hi
// Adds: a left rail whose line fills as you scroll (wide screens), a thin progress line (narrow screens),
// and a footer with the path and big previous / next links.
(function () {
  // the four stops; "work" holds the two project pages in a small dropdown
  var STOPS = [
    { n: '01', t: 'the rain', href: 'index.html' },
    { n: '02', t: 'me', href: 'about.html' },
    { n: '03', t: 'work', href: 'work.html', sub: [
      { n: '03', t: 'work', href: 'work.html' },
      { n: '03.1', t: 'Steam', href: 'steam.html' },
      { n: '03.2', t: 'streaming', href: 'streaming.html' }
    ] },
    { n: '04', t: 'say hi', href: 'work.html#contact' }
  ];
  // every page in reading order, each tied to the stop it belongs to (for previous / next)
  var SEQ = [
    { file: 'index.html', stop: 0, n: '01', t: 'the rain', href: 'index.html' },
    { file: 'about.html', stop: 1, n: '02', t: 'me', href: 'about.html' },
    { file: 'work.html', stop: 2, n: '03', t: 'work', href: 'work.html' },
    { file: 'steam.html', stop: 2, n: '03.1', t: 'Steam', href: 'steam.html' },
    { file: 'streaming.html', stop: 2, n: '03.2', t: 'streaming', href: 'streaming.html' },
    { file: null, stop: 3, n: '04', t: 'say hi', href: 'work.html#contact' }
  ];
  var file = (location.pathname.split('/').pop() || 'index.html');
  var at = -1;
  SEQ.forEach(function (p, i) { if (p.file === file) at = i; });
  if (at < 1) return;                        // the rain keeps its own flow
  var cur = SEQ[at].stop;
  document.documentElement.classList.add('flow-' + file.replace('.html', ''));

  function link(p, cls, inner) {
    var a = document.createElement('a');
    a.href = p.href; if (cls) a.className = cls; a.innerHTML = inner;
    return a;
  }

  // ---- left rail (wide screens): dots joined by a line that fills as you scroll ----
  var rail = document.createElement('nav');
  rail.className = 'flow-rail';
  rail.setAttribute('aria-label', 'path through the site');
  var segs = [];
  STOPS.forEach(function (p, i) {
    var a = link(p, 'stop' + (i === cur ? ' here' : ''), '<i class="pt"></i><span>' + p.n + '</span>');
    if (i === cur) a.setAttribute('aria-current', 'page');
    var item = document.createElement('div'); item.className = 'item';
    if (p.sub) {
      var menu = document.createElement('ul'); menu.className = 'menu';
      p.sub.forEach(function (c) {
        var li = document.createElement('li');
        var l = link(c, c.href === file ? 'on' : '', '<em>' + c.n + '</em>' + c.t);
        li.appendChild(l); menu.appendChild(li);
      });
      item.appendChild(a); item.appendChild(menu);
    } else {
      a.setAttribute('data-t', p.t);
      item.appendChild(a);
    }
    rail.appendChild(item);
    if (i < STOPS.length - 1) {
      var s = document.createElement('div'); s.className = 'seg'; s.innerHTML = '<i></i>';
      rail.appendChild(s); segs.push(s.firstChild);
    }
  });
  document.body.appendChild(rail);

  // ---- thin progress line (narrow screens) ----
  var bar = document.createElement('div');
  bar.className = 'flow-bar'; bar.innerHTML = '<i></i>';
  document.body.appendChild(bar);

  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1;
    segs.forEach(function (s, i) { s.style.height = (i < cur ? 100 : i === cur ? p * 100 : 0) + '%'; });
    bar.firstChild.style.transform = 'scaleX(' + p + ')';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // ---- footer: where you are, and straight on to the next one ----
  var prev = SEQ[at - 1], next = SEQ[at + 1];
  var foot = document.createElement('footer');
  foot.className = 'flow';
  var strip = document.createElement('div'); strip.className = 'strip';
  STOPS.forEach(function (p, i) {
    strip.appendChild(link(p, 'st' + (i === cur ? ' here' : i < cur ? ' past' : ''), '<i></i><span>' + p.n + '</span>'));
  });
  foot.appendChild(strip);
  var pn = document.createElement('div'); pn.className = 'pn';
  pn.appendChild(prev ? link(prev, 'prev', '<small>← ' + prev.n + '</small><b>' + prev.t + '</b>') : document.createElement('span'));
  pn.appendChild(next ? link(next, 'next', '<small>' + next.n + ' →</small><b>' + next.t + '</b>') : document.createElement('span'));
  foot.appendChild(pn);
  document.body.appendChild(foot);

  // count how people move along the path: flow/<next|prev|rail|strip>/<from>><to>
  function stub(h) { return (h || '').replace('.html', '').replace('work#contact', 'say-hi'); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('footer.flow a, nav.flow-rail a');
    if (!a) return;
    var kind = a.classList.contains('next') ? 'next' : a.classList.contains('prev') ? 'prev'
      : a.closest('footer.flow') ? 'strip' : 'rail';
    var to = stub((a.getAttribute('href') || ''));
    try {
      if (window.goatcounter && window.goatcounter.count)
        window.goatcounter.count({ path: 'flow/' + kind + '/' + file.replace('.html', '') + '>' + to, title: 'path ' + kind, event: true });
    } catch (err) {}
  });
})();
