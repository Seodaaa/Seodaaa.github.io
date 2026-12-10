// The opener: a plain résumé that blurs while its letters lift off and spell
// "let me guess, this is your 213th resume?", which scrambles into "let's make it more fun."
// and falls into the number rain. Plays on the first visit only (add #intro to the URL to see it again).
(function () {
  // typing #intro onto the page you're already on only changes the hash; reload so it plays
  window.addEventListener('hashchange', function () { if (location.hash === '#intro') location.reload(); });
  var intro = document.getElementById('intro');
  if (!intro) return;
  var seen = null;
  try { seen = localStorage.getItem('introSeen'); } catch (e) {}
  if (seen && location.hash !== '#intro') { intro.remove(); return; }
  try { localStorage.setItem('introSeen', '1'); } catch (e) {}

  // the rain page's hint waits hidden until the intro hands it over
  var hideCss = document.createElement('style');
  hideCss.textContent = '.hl.undrawn::before{transform:scaleX(0)}.hl.drawing::before{transform-origin:left center;transition:transform .7s cubic-bezier(.65,0,.35,1)}.intro-lead .lead{visibility:hidden}.intro-lead .sound-toggle{opacity:0}';
  document.head.appendChild(hideCss);
  document.documentElement.classList.add('intro-lead');
  function showLead() { document.documentElement.classList.remove('intro-lead'); }

  var stage = intro;
  var resume = intro.querySelector('.resume');
  var sheet = intro.querySelector('.sheet');
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  intro.querySelector('.skip').addEventListener('click', function () {
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'intro/skipped', title: 'skipped the intro', event: true }); } catch (e) {}
  });

  var LINES = ["let me guess, this is your 213th resume?", "let's make it more fun."];
  var timers = [];
  var over = false;
  function later(fn, ms) { timers.push(setTimeout(function () { if (!over) fn(); }, ms)); }
  function count(path, title) { try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: path, title: title, event: true }); } catch (e) {} }
  // a click or tap anywhere (except the boring link) goes straight to the rain
  intro.addEventListener('click', function (e) {
    if (over || e.target.closest('.skip')) return;
    count('intro/tapped-through', 'clicked past the intro');
    finish(0);
  });

  // wrap every visible character of the résumé in its own span so letters can leave the page
  var chars = [];
  function wrap(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split('').forEach(function (c) {
          var s = document.createElement('span');
          s.textContent = c;
          frag.appendChild(s);
          if (c.trim()) chars.push(s);
        });
        n.parentNode.replaceChild(frag, n);
      } else if (n.nodeType === 1 && !n.classList.contains('tag')) wrap(n);
    });
  }
  wrap(sheet);

  // pick a résumé letter for each sentence letter: same case first, then any case
  function source(c, used) {
    var pools = [function (s) { return s.textContent === c; },
                 function (s) { return s.textContent.toLowerCase() === c.toLowerCase(); }];
    for (var p = 0; p < pools.length; p++) {
      var hits = chars.filter(function (s) { return !used.has(s) && pools[p](s); });
      if (hits.length) return hits[Math.floor(Math.random() * hits.length)];
    }
    return null;
  }

  // where each letter of a centered sentence will land
  function targets(text, size) {
    var probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;left:0;right:0;top:40%;text-align:center;font-weight:600;padding:0 20px;visibility:hidden;font-size:' + size + 'px';
    text.split('').forEach(function (c) { var s = document.createElement('span'); s.textContent = c; probe.appendChild(s); });
    stage.appendChild(probe);
    var sr = stage.getBoundingClientRect();
    var out = Array.prototype.map.call(probe.children, function (s) { var r = s.getBoundingClientRect(); return { c: s.textContent, x: r.left - sr.left, y: r.top - sr.top }; });
    probe.remove();
    return out;
  }

  function sentence(text, delay) {
    var size = window.innerWidth < 560 ? 26 : 44;
    var sr = stage.getBoundingClientRect();
    var used = new Set(), flyers = [];
    targets(text, size).forEach(function (t, i) {
      if (!t.c.trim()) return;
      var src = source(t.c, used);
      var f = document.createElement('span');
      f.className = 'flyer';
      f.textContent = t.c;
      var from, fromSize;
      if (src) {
        used.add(src);
        var r = src.getBoundingClientRect();
        var cs = getComputedStyle(src);
        from = { x: r.left - sr.left, y: r.top - sr.top };
        fromSize = parseFloat(cs.fontSize);
        f.style.fontWeight = cs.fontWeight;
        src.style.visibility = 'hidden';
      } else {
        from = { x: Math.random() * sr.width, y: sr.height + 20 };
        fromSize = 13;
      }
      f.style.fontSize = size + 'px';
      var s0 = fromSize / size;
      // letters leave the page one at a time in random order and move straight into place
      stage.appendChild(f);
      f.animate([
        { transform: 'translate(' + from.x + 'px,' + from.y + 'px) scale(' + s0 + ')', fontWeight: 400 },
        { transform: 'translate(' + t.x + 'px,' + t.y + 'px) scale(1)', fontWeight: 600 }
      ], { duration: 1400, delay: delay + Math.random() * 1600, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'both' });
      flyers.push({ el: f, x: t.x, y: t.y, c: t.c });
    });
    return flyers;
  }

  // letters drift down and become numbers
  function toRain(flyers, delay) {
    flyers.forEach(function (f, i) {
      later(function () { f.el.textContent = String(Math.floor(Math.random() * 10)); f.el.style.color = 'var(--noise)'; }, delay + 200 + i * 20);
      f.el.animate([
        { transform: 'translate(' + f.x + 'px,' + f.y + 'px)' },
        { transform: 'translate(' + (f.x + (Math.random() - .5) * 80) + 'px,' + (stage.clientHeight + 60) + 'px) rotate(' + ((Math.random() - .5) * 90) + 'deg)' }
      ], { duration: 1600 + Math.random() * 1200, delay: delay + i * 20, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' });
    });
  }

  var formats = [
    function () { return String(Math.floor(Math.random() * 10)); },
    function () { return String(Math.floor(Math.random() * 1000)); },
    function () { return (Math.random() * 10).toFixed(2); },
    function () { return String(Math.floor(Math.random() * 90000) + 10000); },
    function () { return Math.floor(Math.random() * 100) + '%'; }
  ];

  // the "213" spins like a counter and settles on a random 3-digit number
  function countUp(flyers) {
    var digits = flyers.filter(function (f) { return /[0-9]/.test(f.c); });
    if (!digits.length) return;
    var end;
    do { end = 120 + Math.floor(Math.random() * 380); } while ([1, 2, 3].indexOf(end % 10) > -1 && Math.floor(end / 10) % 10 !== 1);
    var t0 = performance.now(), dur = 3000;
    (function tick(now) {
      var k = Math.min(1, (now - t0) / dur);
      var v = k < 1 ? Math.floor(end * (1 - Math.pow(1 - k, 3)) + Math.random() * 9) : end;
      var str = String(Math.min(v, 999)).padStart(digits.length, '0');
      digits.forEach(function (f, i) { f.el.textContent = str[i]; });
      if (k < 1) timers.push(requestAnimationFrame(tick));
    })(t0);
  }

  // line 1 turns into line 2: every letter scrambles, the extras fade away,
  // the rest close up into the new sentence and lock in left to right
  var GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789?!%';
  function morph(flyers, text) {
    var size = window.innerWidth < 560 ? 26 : 44;
    var tg = targets(text, size).filter(function (t) { return t.c.trim(); });
    var N = flyers.length, M = tg.length;
    var keep = new Set();
    for (var k = 0; k < M; k++) keep.add(Math.round(k * (N - 1) / Math.max(1, M - 1)));
    var kept = [], SWEEP = 1700;
    // one left-to-right wave: as it passes each letter, extras fade out and kept letters slide in and lock
    flyers.forEach(function (f, i) {
      var t = keep.has(i) ? tg[kept.length] : null;
      if (t) kept.push(f);
      var at = 250 + (i / Math.max(1, N - 1)) * SWEEP;
      var start = performance.now();
      var iv = setInterval(function () {
        if (performance.now() - start >= at) {
          clearInterval(iv);
          if (t) f.el.textContent = t.c;
          return;
        }
        f.el.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }, 55);
      timers.push(iv);
      if (t) {
        f.el.animate([
          { transform: 'translate(' + f.x + 'px,' + f.y + 'px)' },
          { transform: 'translate(' + t.x + 'px,' + t.y + 'px)' }
        ], { duration: 450, delay: at - 450, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'both' });
        f.x = t.x; f.y = t.y; f.c = t.c;
      } else {
        f.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: at - 150, easing: 'ease-out', fill: 'forwards' });
      }
    });
    return kept;
  }


  function play() {
    if (REDUCED) { finish(0); return; }
    count('intro/played', 'intro started');
    later(function () { resume.classList.add('blur'); }, 1800);
    var first;
    later(function () { first = sentence(LINES[0], 0); countUp(first); }, 3200);
    var second;
    later(function () { second = morph(first, LINES[1]); }, 8000);
    later(function () { toRain(second, 0); }, 11400);
    later(handoff, 12300);
  }

  // the résumé fades, the overlay turns see-through so the real rain shows, then it's removed
  function finish(after) {
    over = true;
    showLead();
    intro.classList.add('done');
    setTimeout(function () { intro.remove(); }, after + 1400);
  }

  // the hint ("these numbers are learning about you!" + [ 0 / 5 ]) scrambles in at the
  // center while the rain starts behind it, then shrinks and glides into its corner
  function scramble(el, dur) {
    var nodes = [];
    (function walk(n) { n.childNodes.forEach(function (c) { if (c.nodeType === 3) nodes.push({ n: c, t: c.textContent }); else walk(c); }); })(el);
    var total = nodes.reduce(function (a, o) { return a + o.t.length; }, 0), t0 = performance.now();
    (function tick(now) {
      var shown = Math.floor(Math.min(1, (now - t0) / dur) * total), i = 0;
      nodes.forEach(function (o) {
        o.n.textContent = o.t.split('').map(function (ch) {
          var keep = i++ < shown || !ch.trim();
          return keep ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }).join('');
      });
      if (shown < total) requestAnimationFrame(tick);
    })(t0);
  }

  function handoff() {
    over = true;
    intro.classList.add('done');
    var lead = document.querySelector('.lead');
    if (!lead) { showLead(); setTimeout(function () { intro.remove(); }, 1400); return; }
    var r = lead.getBoundingClientRect();
    var c = lead.cloneNode(true);
    c.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
    c.style.cssText = 'position:fixed;margin:0;z-index:41;pointer-events:none;transform-origin:center;' +
      'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;visibility:visible';
    document.body.appendChild(c);
    var S = window.innerWidth < 560 ? 1.25 : 1.7;
    var dx = window.innerWidth / 2 - (r.left + r.width / 2);
    var dy = window.innerHeight * 0.44 - (r.top + r.height / 2);
    var center = 'translate(' + dx + 'px,' + dy + 'px) scale(' + S + ')';
    c.animate([{ transform: center, opacity: 0 }, { transform: center, opacity: 1 }], { duration: 500, fill: 'forwards' });
    var hl = c.querySelector('.hl');
    if (hl) hl.classList.add('undrawn', 'drawing');
    scramble(c.querySelector('.hint'), 1300);
    // once the words lock in, the highlighter is drawn across
    setTimeout(function () { if (hl) hl.classList.remove('undrawn'); }, 1900);
    setTimeout(function () {
      var a = c.animate([{ transform: center, opacity: 1 }, { transform: 'none', opacity: 1 }],
        { duration: 1100, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' });
      a.onfinish = function () { showLead(); c.remove(); };
    }, 3300);
    setTimeout(function () { intro.remove(); }, 4700);
  }

  function whenSeen(fn) {
    if (document.visibilityState === 'visible') return fn();
    document.addEventListener('visibilitychange', function h() {
      if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', h); fn(); }
    });
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { whenSeen(play); });
})();
