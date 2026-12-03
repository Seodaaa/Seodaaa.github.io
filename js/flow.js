// One straight path through the whole site, so nobody has to guess where to go next.
//   01 the rain  ->  02 me  ->  03 work  ->  04 Steam  ->  05 streaming  ->  06 say hi
// Adds: a left rail whose line fills as you scroll (wide screens), a thin progress line (narrow screens),
// and a footer with the path and big previous / next links.
(function () {
  var PATH = [
    { n: '01', t: 'the rain', href: 'index.html', file: 'index.html' },
    { n: '02', t: 'me', href: 'about.html', file: 'about.html' },
    { n: '03', t: 'work', href: 'work.html', file: 'work.html' },
    { n: '04', t: 'Steam', href: 'steam.html', file: 'steam.html' },
    { n: '05', t: 'streaming', href: 'streaming.html', file: 'streaming.html' },
    { n: '06', t: 'say hi', href: 'work.html#contact', file: null }
  ];
  var file = (location.pathname.split('/').pop() || 'index.html');
  var cur = -1;
  PATH.forEach(function (p, i) { if (p.file === file) cur = i; });
  if (cur < 1) return;                       // the rain keeps its own flow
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
  PATH.forEach(function (p, i) {
    var a = link(p, 'stop' + (i === cur ? ' here' : ''), '<i class="pt"></i><span>' + p.n + '</span>');
    a.setAttribute('data-t', p.t);
    if (i === cur) a.setAttribute('aria-current', 'page');
    rail.appendChild(a);
    if (i < PATH.length - 1) {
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
  var prev = PATH[cur - 1], next = PATH[cur + 1];
  var foot = document.createElement('footer');
  foot.className = 'flow';
  var strip = document.createElement('div'); strip.className = 'strip';
  PATH.forEach(function (p, i) {
    strip.appendChild(link(p, 'st' + (i === cur ? ' here' : i < cur ? ' past' : ''), '<i></i><span>' + p.n + '</span>'));
  });
  foot.appendChild(strip);
  var pn = document.createElement('div'); pn.className = 'pn';
  pn.appendChild(prev ? link(prev, 'prev', '<small>← ' + prev.n + '</small><b>' + prev.t + '</b>') : document.createElement('span'));
  pn.appendChild(next ? link(next, 'next', '<small>' + next.n + ' →</small><b>' + next.t + '</b>') : document.createElement('span'));
  foot.appendChild(pn);
  document.body.appendChild(foot);
})();
