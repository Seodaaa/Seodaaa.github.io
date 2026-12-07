// The pull chain at the top of every page.
// First pull: the light flickers. Second pull: lights out and the bulb falls and breaks.
// Click the broken bulb and a maintenance guy comes to take it away, and the lights come back on.
(function () {
    var root = document.documentElement;
    var stage = document.createElement('div');
    stage.className = 'lamp-layer';
    stage.innerHTML = '<div class="chain" id="chain" role="button" tabindex="0" aria-label="pull to switch dark mode"><div class="sway">' +
      new Array(45).join('<i></i>') + '<b></b></div></div><div class="flash" id="flash"></div>';
    document.body.appendChild(stage);
    var chain = stage.querySelector('#chain'), flashEl = stage.querySelector('#flash');
    try { if (localStorage.getItem('theme') === 'dark') { root.dataset.theme = 'dark'; } } catch (e) {}
    function setTheme(dark) {
      if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme;
      try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
    }
    // first pull: the light flickers but stays on. second pull: lights out, and the bulb drops.
    var flickered = false, bulb = null;
    function sfx(n) { try { window.__sfx && window.__sfx.play(n); } catch (e) {} }
    function mx(p, t) { try { window.__mx && window.__mx.ev(p, t); } catch (e) {} }
    function toggle() {
      sfx('tick');
      if (root.dataset.theme === 'dark') {
        sfx('thunk');
        mx('chain/lights-back-on', 'pulled the chain to turn the lights back on');
        setTheme(false);
        if (bulb) { var old = bulb; bulb = null; old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).onfinish = function () { old.remove(); }; }
        return;
      }
      if (!flickered) {
        flickered = true;
        mx('chain/1-flicker', 'first pull: the light flickered');
        sfx('buzz');
        flashEl.animate(
          [{ opacity: 0 }, { opacity: .85, offset: .12 }, { opacity: 0, offset: .3 }, { opacity: .6, offset: .5 }, { opacity: 0 }],
          { duration: 650, easing: 'linear' });
        return;
      }
      setTheme(true);
      mx('chain/2-lights-out', 'second pull: lights out and the bulb dropped');
      dropBulb();
    }
    var GLASS = 'M17 3a13 13 0 0 0-8 23c2 2 3 4 3 7v3h10v-3c0-3 1-5 3-7A13 13 0 0 0 17 3z';
    // same bulb with a chunk knocked out of the upper right: jagged edge, open shape
    var BROKEN = 'M20.5 3.4A13 13 0 0 0 9 26c2 2 3 4 3 7v3h10v-3c0-3 1-5 3-7a13 13 0 0 0 4.8-8.6L26 16.5l1.2-4.2-3.6 1.4-.4-4.6-2.6 2.2z';
    var BULB = '<path class="glass" d="' + GLASS + '"/><line x1="12" y1="40" x2="22" y2="40"/><line x1="13" y1="44" x2="21" y2="44"/><path d="M14 20l3 4 3-4"/>';

    function shards(x, y, vx) {
      for (var i = 0; i < 4; i++) {
        var sh = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        sh.setAttribute('class', 'bulb'); sh.setAttribute('viewBox', '0 0 10 10');
        sh.style.width = '10px'; sh.style.height = '10px';
        sh.innerHTML = '<path d="M1 8L5 1l3 6z"/>';
        stage.appendChild(sh);
        var dx = (Math.random() * 60 + 20) * (vx >= 0 ? 1 : -1) * (Math.random() < .3 ? -1 : 1);
        var up = 30 + Math.random() * 40, ox = x + 24, oy = y + 8;
        sh.animate([
          { transform: 'translate(' + ox + 'px,' + oy + 'px) rotate(0deg)', opacity: 1 },
          { transform: 'translate(' + (ox + dx * .5) + 'px,' + (oy - up) + 'px) rotate(' + (Math.random() * 300) + 'deg)', opacity: 1, offset: .4 },
          { transform: 'translate(' + (ox + dx) + 'px,' + (oy + 40) + 'px) rotate(' + (Math.random() * 600) + 'deg)', opacity: 0 }
        ], { duration: 900, easing: 'ease-out', fill: 'forwards' }).onfinish = (function (el) { return function () { el.remove(); }; })(sh);
      }
    }

    // the bulb falls with real-ish physics: bounces lose energy, it drifts sideways and rolls to a stop
    function dropBulb() {
      var cr = chain.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      var W = stage.clientWidth, floor = stage.clientHeight - 110, R = 17;
      var x = cr.left - sr.left - 5, y = -60, vx = (Math.random() < .5 ? -1 : 1) * (1.5 + Math.random() * 3), vy = 0, a = 0;
      var b = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      b.setAttribute('class', 'bulb'); b.setAttribute('viewBox', '0 0 34 50'); b.innerHTML = BULB;
      stage.appendChild(b); bulb = b;
      var resting = 0;
      (function step() {
        if (bulb !== b) return;
        vy += 0.55; x += vx; y += vy;
        if (y >= floor) {
          y = floor;
          if (!b._cracked && vy > 6) { b._cracked = true; b.querySelector('.glass').setAttribute('d', BROKEN); shards(x, y, vx); sfx('shatter'); mx('chain/3-bulb-broken', 'the bulb broke'); if (window.__visit) window.__visit.bulb(); }
          if (Math.abs(vy) > 1.2) { vy = -vy * 0.42; vx *= 0.85; } else { vy = 0; vx *= 0.96; }
        }
        if (x < 0) { x = 0; vx = -vx * .6; }
        if (x > W - 34) { x = W - 34; vx = -vx * .6; }
        a += (y >= floor ? vx / R : vx / (R * 3)) * 57.3;   // rolls on the floor, spins a little in the air
        b.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + a + 'deg)';
        if (y >= floor && Math.abs(vx) < 0.05) { if (++resting > 10) { b.classList.add('ready'); b._x = x; b._y = y; return; } }
        requestAnimationFrame(step);
      })();
      b.addEventListener('click', function () { if (b.classList.contains('ready') && !b._taken) { b._taken = true; fetchBulb(b); } });
    }

    // a little person walks in, picks the bulb up, walks off with it, and the lights come back
    var fetches = 0;
    // a little maintenance guy drawn with soft curves; his pose is computed every frame
    function fetchBulb(b) {
      var W = stage.clientWidth, bx = b._x, groundY = b._y + 50 - 84 + 2;
      var fromLeft = bx > W / 2;
      var startX = fromLeft ? -60 : W + 20, stopX = fromLeft ? bx - 26 : bx + 16, endX = fromLeft ? W + 20 : -60;
      var NS = 'http://www.w3.org/2000/svg';
      var w = document.createElementNS(NS, 'svg');
      w.setAttribute('class', 'walker'); w.setAttribute('viewBox', '0 0 44 84');
      w.innerHTML = '<path class="spine"/><path class="leg1"/><path class="leg2"/><path class="arm1"/><path class="arm2"/>' +
        '<g class="head"><circle cx="0" cy="0" r="7"/><path class="hat" d="M-8 -2a8 8 0 0 1 16 0z"/><line x1="-10" y1="-2" x2="11" y2="-2"/>' +
        '<circle class="eye" cx="1" cy="1" r="1.1"/><circle class="eye" cx="4.5" cy="1" r="1.1"/></g>' +
        '<g class="held" style="display:none"><g transform="translate(-8 -6)">' + (b._cracked ? BULB.replace(GLASS, BROKEN) : BULB) + '</g></g>';
      stage.appendChild(w);
      var q = function (sel) { return w.querySelector(sel); };
      var x = startX, phase = 0, crouch = 0, carrying = false, facingRight = fromLeft;

      function pose() {
        var c = crouch, sw = Math.sin(phase) * (1 - c);
        var hip = { x: 22, y: 50 + 12 * c };
        var neck = { x: 22 + 9 * c, y: 21 + 15 * c };
        var bob = Math.abs(Math.sin(phase)) * -1.5 * (1 - c);
        hip.y += bob; neck.y += bob;
        q('.spine').setAttribute('d', 'M' + hip.x + ' ' + hip.y + 'Q' + (21 - 6 * c) + ' ' + ((hip.y + neck.y) / 2) + ' ' + neck.x + ' ' + neck.y);
        q('.head').setAttribute('transform', 'translate(' + (neck.x + 1 + 3 * c) + ' ' + (neck.y - 8) + ')');
        [1, -1].forEach(function (side, i) {
          var a = sw * 0.5 * side;
          var foot = { x: hip.x + Math.sin(a) * 26 + 4 * c * side, y: 80 - Math.max(0, Math.sin(phase * side)) * 3 * (1 - c) };
          var bend = 4 + 10 * c + Math.max(0, Math.cos(phase + i * Math.PI)) * 3 * (1 - c);
          var knee = { x: (hip.x + foot.x) / 2 + bend, y: (hip.y + foot.y) / 2 - 2 * c };
          q('.leg' + (i + 1)).setAttribute('d', 'M' + hip.x + ' ' + hip.y + 'Q' + knee.x + ' ' + knee.y + ' ' + foot.x + ' ' + foot.y);
          var sh = { x: neck.x - 1, y: neck.y + 5 };
          var s = -a * 1.2;
          var hand = { x: sh.x + Math.sin(s) * 16 + 10 * c, y: sh.y + Math.cos(s) * 16 + 8 * c };
          var elbow = { x: (sh.x + hand.x) / 2 - 3 + 2 * c, y: (sh.y + hand.y) / 2 };
          q('.arm' + (i + 1)).setAttribute('d', 'M' + sh.x + ' ' + sh.y + 'Q' + elbow.x + ' ' + elbow.y + ' ' + hand.x + ' ' + hand.y);
          if (i === 0) q('.held').setAttribute('transform', 'translate(' + hand.x + ' ' + hand.y + ')');
        });
        w.style.transform = 'translate(' + x + 'px,' + groundY + 'px) scaleX(' + (facingRight ? 1 : -1) + ')';
      }

      function walkTo(target, done) {
        var last = performance.now();
        (function frame(now) {
          var dt = now - last; last = now;
          var dir = target > x ? 1 : -1;
          x += dir * 0.16 * dt; phase += dt * 0.0125;
          if ((dir > 0 && x >= target) || (dir < 0 && x <= target)) { x = target; phase = 0; pose(); return done(); }
          pose(); requestAnimationFrame(frame);
        })(last);
      }
      function crouchTo(v, ms, done) {
        var from = crouch, t0 = performance.now();
        (function frame(now) {
          var k = Math.min(1, (now - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          crouch = from + (v - from) * e; pose();
          if (k < 1) requestAnimationFrame(frame); else done();
        })(t0);
      }

      pose();
      walkTo(stopX, function () {
        w.classList.add('look');
        fetches++;
        mx('chain/repair/' + Math.min(fetches, 4), 'the maintenance guy came for bulb number ' + fetches);
        var say = document.createElement('div');
        say.className = 'bubble'; say.textContent = fetches === 1 ? 'I got it.' : fetches === 2 ? 'again?' : ['seriously?', 'third bulb this week.', '*sigh*'][Math.floor(Math.random() * 3)];
        stage.appendChild(say);
        say.style.transform = 'translate(' + (stopX + (fromLeft ? 30 : -say.offsetWidth + 10)) + 'px,' + (groundY - 30) + 'px)';
        setTimeout(function () {
          say.remove(); w.classList.remove('look');
          crouchTo(1, 450, function () {
            b.remove(); if (bulb === b) bulb = null;
            q('.held').style.display = '';
            setTimeout(function () {
              crouchTo(0, 450, function () {
                walkTo(endX, function () { w.remove(); sfx('thunk'); setTheme(false); });
              });
            }, 200);
          });
        }, 1300);
      });
    }
    var startY = null, dy = 0, fired = false;
    chain.addEventListener('pointerdown', function (e) {
      startY = e.clientY; dy = 0; fired = false;
      chain.classList.add('held');
      chain.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    chain.addEventListener('pointermove', function (e) {
      if (startY === null) return;
      var raw = Math.max(0, e.clientY - startY);
      dy = raw < 60 ? raw : 60 + (raw - 60) * 0.3;   // gets stiff past the click point
      chain.style.transform = 'translateY(' + dy + 'px)';
      if (!fired && dy >= 55) { fired = true; toggle(); }
    });
    function release() {
      if (startY === null) return;
      startY = null;
      chain.classList.remove('held');
      chain.animate([
        { transform: 'translateY(' + dy + 'px)' },
        { transform: 'translateY(-6px)', offset: .55 },
        { transform: 'translateY(3px)', offset: .8 },
        { transform: 'translateY(0)' }
      ], { duration: 600, easing: 'ease-out' });
      chain.style.transform = '';
    }
    chain.addEventListener('pointerup', release);
    chain.addEventListener('pointercancel', release);
    chain.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  })();
