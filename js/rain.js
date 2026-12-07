// Numbers made of you.
// Everything here stays in this tab: nothing is stored or sent anywhere.
// Two modes: a mouse (desktop) and touch (phones and tablets). Same stories, different numbers.
(function () {
  var TOUCH = !!(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);

  // link is optional
  // `touch` holds the phone version of a label when it differs
  var STATS = [
    { key: 'dist', label: 'pixels your mouse has traveled',
      touch: { label: 'pixels your thumb has traveled' },
      storyTitle: 'The script that types for me',
      storyBody: 'Moving a mouse all day is what I’d rather automate. My scripts type in hundreds of invoices, checked by an AI agent.' },
    { key: 'almost', label: 'times you hovered over one number without clicking it',
      touch: { label: 'times you tapped and missed a number' },
      storyTitle: 'Why people do what they do',
      storyBody: 'Hesitating tells me something. I studied psychology at UC San Diego, so I notice it :D' },
    { key: 'away', label: 'times you left this tab and came back',
      touch: { label: 'times you left and came back' },
      storyTitle: 'Where I’ve been',
      storyBody: 'I’ve left plenty of places: 40+ countries, and Boston, San Diego, Chicago and Houston.',
      storyBodyBack: ' Maybe you can bring me back to one!' },
    { key: 'noise', label: 'numbers you clicked that weren’t about you',
      touch: { label: 'numbers you tapped that weren’t about you' },
      storyTitle: 'Bad reviews, big money',
      storyBody: '“There should be a disease named after this game,” said someone with 734 hours in it. It still made a fortune. I dug through the noise to see why.',
      link: { href: 'steam.html', text: 'see the project →' } },
    { key: 'still', label: 'seconds since your mouse last moved',
      touch: { label: 'seconds since you last touched the screen' },
      storyTitle: 'Always on the move',
      storyBody: 'That’s time spent here. I learn fast and focus well, and I designed every screen of this, my first website :D' }
  ];
  // on phones a missed tap is the same thing as tapping a number that isn't about you, so one card covers it
  if (TOUCH) STATS = STATS.filter(function (st) { return st.key !== 'almost'; });
  function pick(st, field) { return (TOUCH && st.touch && st.touch[field]) || st[field]; }

  var rain = document.getElementById('rain');
  var card = document.getElementById('card');
  var report = document.getElementById('report');
  var statsBox = document.getElementById('stats');

  // ---------- what we notice (in memory only) ----------
  var t0 = Date.now();
  var dist = 0, last = null, firstMove = null, lastMove = null, mx = null;
  var leftTicks = 0, sideTicks = 0, away = 0, wasHidden = false;
  var hovers = {}, clicked = {}, misses = 0, noiseClicks = 0, touching = false, gesture = null;
  var openIndex = null, reportOpen = false, piled = false;

  function touched() {
    var now = Date.now();
    if (!firstMove) firstMove = now;
    lastMove = now;
  }

  if (!TOUCH) {
    document.addEventListener('mousemove', function (e) {
      if (last) dist += Math.hypot(e.clientX - last.x, e.clientY - last.y);
      last = { x: e.clientX, y: e.clientY };
      touched();
      mx = e.clientX;
    });
  } else {
    document.addEventListener('touchstart', function (e) {
      var t = e.touches[0];
      if (!t) return;
      touching = true;
      last = { x: t.clientX, y: t.clientY };
      touched();
      sideTicks += 1;
      if (t.clientX < window.innerWidth / 2) leftTicks += 1;
      // remember where this touch began so a quick tap on empty rain can count as a miss (a drag doesn't)
      var overlayOpen = openIndex !== null || reportOpen;
      gesture = { onRain: !overlayOpen && rain.contains(e.target) && !e.target.closest('.live'), moved: 0 };
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      var t = e.touches[0];
      if (!t) return;
      var step = last ? Math.hypot(t.clientX - last.x, t.clientY - last.y) : 0;
      dist += step;
      if (gesture) gesture.moved += step;
      last = { x: t.clientX, y: t.clientY };
      touched();
    }, { passive: true });
    document.addEventListener('touchend', function () {
      if (gesture && gesture.onRain && gesture.moved < 12) misses += 1;
      gesture = null; touching = false; touched();
    }, { passive: true });
    document.addEventListener('touchcancel', function () { touching = false; }, { passive: true });
  }
  if (!TOUCH) {
    rain.addEventListener('click', function (e) {
      if (piled || openIndex !== null || reportOpen || e.target.closest('.live')) return;
      noiseClicks += 1;
    });
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) wasHidden = true;
    else if (wasHidden) { wasHidden = false; away += 1; }
  });

  // "Liking what you see? 5 more are waiting." / "One more is waiting." / all found
  function moreLine() {
    var left = STATS.length - Object.keys(opened || {}).length;
    if (left <= 0) return ' You’ve seen all ' + STATS.length + '.';
    return ' ' + (left === 1 ? 'One more is hiding in the rain.' : left + ' more are hiding in the rain.');
  }

  function noiseLine(n) {
    if (n === 0) return 'None yet. You only go for the real ones.';
    if (n === 1) return 'Just one. That one was rain.';
    return 'Those were just rain.';
  }

  function readings() {
    var now = Date.now();
    var px = Math.round(dist);
    // a CSS pixel is about 0.26 mm on a desktop monitor and about 0.16 mm on a phone
    var meters = px * (TOUCH ? 0.00016 : 0.0002646);
    var distance = meters >= 1 ? 'about ' + meters.toFixed(1) + ' meters' : (function (cm) { return 'about ' + cm + (cm === 1 ? ' centimeter' : ' centimeters'); })(Math.max(1, Math.round(meters * 100)));
    var stillSecs = (lastMove ? now - lastMove : now - t0) / 1000;
    var sidePct = sideTicks ? Math.round(leftTicks / sideTicks * 100) : 50;
    var awayLine = away > 0 ? 'You came back. Glad you did.' : 'You haven’t left once.';

    if (TOUCH) {
      var missLine = misses >= 2 ? 'They’re slippery, I know.'
        : misses === 1 ? 'Happens to everyone.' : 'Steady thumbs.';
      return {
        dist: { value: px.toLocaleString('en-US'), px: px, line: px > 0 ? 'That’s ' + distance + ' of looking around.' : 'Try dragging your thumb around.' },
        almost: { value: String(misses), line: missLine },
        away: { value: String(away), line: awayLine },
        noise: { value: String(misses), line: noiseLine(misses) },
        still: { value: stillSecs.toFixed(1), line: touching || stillSecs < 1 ? 'Busy thumbs.' : 'Probably reading this.' }
      };
    }

    var almost = 0;
    Object.keys(hovers).forEach(function (k) { if (!clicked[k] && hovers[k] > almost) almost = hovers[k]; });
    return {
      dist: { value: px.toLocaleString('en-US'), px: px, line: 'That’s ' + distance + ' of looking around.' },
      almost: { value: String(almost), line: almost >= 2 ? 'I won’t say which one.' : 'No hesitating yet.' },
      away: { value: String(away), line: awayLine },
      noise: { value: String(noiseClicks), line: noiseLine(noiseClicks) },
      still: { value: stillSecs.toFixed(1), line: stillSecs < 1 ? 'Busy hands.' : 'Probably reading this.' }
    };
  }

  // ---------- the rain ----------
  var formats = [
    function () { return String(Math.floor(Math.random() * 10)); },
    function () { return String(Math.floor(Math.random() * 1000)); },
    function () { return (Math.random() * 10).toFixed(2); },
    function () { return String(Math.floor(Math.random() * 90000) + 10000); },
    function () { return '0.' + Math.floor(Math.random() * 1000); },
    function () { return Math.floor(Math.random() * 100) + '%'; }
  ];
  var small = window.innerWidth < 640;
  var noiseCount = small ? 22 : 40;
  for (var i = 0; i < noiseCount; i++) {
    var n = document.createElement('span');
    var dur = 9 + Math.random() * 10;
    n.className = 'drop noise';
    n.setAttribute('aria-hidden', 'true');
    n.textContent = formats[i % formats.length]();
    n.style.left = (2 + Math.random() * 94).toFixed(1) + '%';
    n.style.top = (Math.random() * 100).toFixed(1) + '%';
    n.style.fontSize = Math.round(13 + Math.random() * 14) + 'px';
    n.style.animationDuration = dur.toFixed(1) + 's';
    n.style.animationDelay = (-Math.random() * dur).toFixed(1) + 's';
    rain.appendChild(n);
  }

  // live numbers: on narrow screens anchor half of them to the right edge so long numbers never run off-screen
  var slots = small
    ? [{ left: 2 }, { left: 20 }, { left: 38 }, { right: 2 }, { right: 20 }, { right: 38 }]
    : [{ left: 9 }, { left: 25 }, { left: 41 }, { left: 57 }, { left: 73 }, { left: 88 }];
  slots.sort(function () { return Math.random() - 0.5; });
  var liveButtons = STATS.map(function (st, idx) {
    var b = document.createElement('button');
    var dur = (TOUCH ? 24 : 20) + Math.random() * 8;
    var s = slots[idx];
    b.type = 'button';
    b.className = 'drop live';
    b.setAttribute('aria-label', 'A number about you');
    if (s.right != null) b.style.right = s.right + '%'; else b.style.left = s.left + '%';
    b.style.top = (Math.random() * 90).toFixed(1) + '%';
    b.style.animationDuration = dur.toFixed(1) + 's';
    b.style.animationDelay = (-Math.random() * dur).toFixed(1) + 's';
    if (!TOUCH) b.addEventListener('mouseenter', function () { hovers[idx] = (hovers[idx] || 0) + 1; });
    b.addEventListener('click', function () { if (piled) return; clicked[idx] = true; openCard(idx); });
    rain.appendChild(b);
    return b;
  });

  // ---------- anonymous event counts (GoatCounter) ----------
  // Only counts *that* something happened (e.g. "opened: dist"). No mouse paths, no personal data.
  var MODE = TOUCH ? 'touch' : 'mouse';
  var opened = {}, firstOpened = false, sentLeave = false;
  // anonymous timing counts (see ANALYTICS.md): bucketed, never exact
  function mxEv(p, t) { try { if (window.__mx) window.__mx.ev(p, t); } catch (e) {} }
  function mxBucket(s) { try { return window.__mx.timeBucket(s == null ? window.__mx.since() : s); } catch (e) { return 'unknown'; } }
  var cardOpenedAt = 0;
  function track(path, title) {
    try {
      if (window.goatcounter && window.goatcounter.count) {
        window.goatcounter.count({ path: path, title: title || path, event: true });
      }
    } catch (e) { /* never let stats break the page */ }
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && !sentLeave) {
      sentLeave = true;
      track('found-before-leaving/' + Object.keys(opened).length + '-of-' + STATS.length,
            'numbers opened before leaving (' + MODE + ')');
      mxEv('rain/left/' + Object.keys(opened).length + '-opened/' + mxBucket(), 'left the rain after ' + mxBucket() + ' with ' + Object.keys(opened).length + ' opened');
    }
  });
  document.getElementById('boringLink').addEventListener('click', function () {
    if (openIndex !== null) track('boring-link/' + STATS[openIndex].key, 'skipped to the boring stuff from a card');
  });
  document.getElementById('storyLink').addEventListener('click', function () {
    if (openIndex !== null) track('story-link/' + STATS[openIndex].key, 'clicked through from a card');
  });

  // ---------- overlays ----------
  function setDim() { var d = openIndex !== null || reportOpen; rain.classList.toggle('dim', d); document.documentElement.classList.toggle('card-open', d); }
  // [ 0 / 5 ]: how many of the numbers this visitor has opened
  var engaged = false;
  function updateTally() {
    var el = document.getElementById('tally');
    if (!el) return;
    var total = STATS.length;
    if (window.__visit) window.__visit.setTotal(total);
    el.textContent = '[ ' + Object.keys(opened).length + ' / ' + total + ' ]';
  }
  updateTally();
  function openCard(idx) {
    var key = STATS[idx].key;
    if (!firstOpened) { firstOpened = true; track('first-number/' + key, 'first number opened (' + MODE + ')'); mxEv('rain/first-click-after/' + mxBucket(), 'first number opened after ' + mxBucket()); }
    if (!opened[key]) {
      opened[key] = true; track('opened/' + key, 'opened a number (' + MODE + ')'); if (window.__visit) window.__visit.found(key); updateTally();
      mxEv('rain/order/' + Object.keys(opened).length + '/' + key, 'number ' + key + ' was opened ' + Object.keys(opened).length + 'th');
      if (!TOUCH) { var hv = hovers[idx] || 0; mxEv('rain/approaches/' + key + '/' + (hv <= 1 ? '1' : hv === 2 ? '2' : '3-plus'), 'mouse went to ' + key + ' ' + hv + ' times before the click'); }
    }
    cardOpenedAt = Date.now();
    if (!engaged) { engaged = true; document.dispatchEvent(new Event('rain:engaged')); }
    openIndex = idx; reportOpen = false;
    report.classList.remove('open'); card.classList.add('open');
    setDim(); render();
    card.scrollTop = 0;
    card.querySelector('[data-close]').focus({ preventScroll: true });
  }
  function openReport() {
    track('opened/what-i-noticed', 'opened the results page (' + MODE + ')');
    openIndex = null; reportOpen = true;
    card.classList.remove('open'); report.classList.add('open');
    setDim(); render();
    report.scrollTop = 0;
    report.querySelector('[data-close]').focus({ preventScroll: true });
  }
  function closeAll() {
    if (openIndex !== null && cardOpenedAt) { mxEv('rain/read/' + STATS[openIndex].key + '/' + mxBucket((Date.now() - cardOpenedAt) / 1000), 'card ' + STATS[openIndex].key + ' stayed open ' + mxBucket((Date.now() - cardOpenedAt) / 1000)); }
    cardOpenedAt = 0;
    openIndex = null; reportOpen = false;
    card.classList.remove('open'); report.classList.remove('open');
    setDim();
    if (!piled && Object.keys(opened).length === STATS.length && window.startPileup) pileUp();
  }

  // ---------- the pile-up (after every number is found) ----------
  function pileUp() {
    piled = true;
    track('pile/started', 'all numbers found, pile-up started (' + MODE + ')');
    mxEv('rain/all-found-after/' + mxBucket(), 'found all numbers after ' + mxBucket());
    document.getElementById('stage').classList.add('piled');
    window.startPileup({
      stage: document.getElementById('stage'),
      rain: rain,
      makeNoise: function (size) {
        var n = document.createElement('span');
        n.className = 'drop noise';
        n.setAttribute('aria-hidden', 'true');
        n.textContent = formats[Math.floor(Math.random() * formats.length)]();
        n.style.fontSize = size + 'px';
        rain.appendChild(n);
        return n;
      },
      onSettled: function () {
        var el = document.getElementById('found');
        var words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
        el.querySelector('h1').textContent = 'You found all ' + (words[STATS.length] || STATS.length) + '.';
        el.classList.add('show');
        var first = el.querySelector('a');
        if (first) first.focus({ preventScroll: true });
      },
      // silent: never prompted or shown, only counted
      onTouched: function () { track('pile/touched', 'played with the pile (' + MODE + ')'); }
    });
  }
  document.getElementById('noticeBtn').addEventListener('click', openReport);
  document.querySelectorAll('[data-close]').forEach(function (el) { el.addEventListener('click', closeAll); });
  document.querySelectorAll('[data-report]').forEach(function (el) { el.addEventListener('click', openReport); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });

  // report rows
  var rows = STATS.map(function (st) {
    var row = document.createElement('div');
    row.className = 'stat';
    row.innerHTML = '<div class="head"><span class="label"></span><span class="value"></span></div><span class="says"></span>';
    row.querySelector('.label').textContent = pick(st, 'label');
    statsBox.appendChild(row);
    return row;
  });

  function render() {
    var r = readings();
    STATS.forEach(function (st, idx) {
      liveButtons[idx].textContent = r[st.key].value;
      rows[idx].querySelector('.value').textContent = r[st.key].value;
      rows[idx].querySelector('.says').textContent = r[st.key].line;
    });
    if (openIndex !== null) {
      var st = STATS[openIndex];
      document.getElementById('cardLabel').textContent = pick(st, 'label');
      document.getElementById('cardValue').textContent = r[st.key].value;
      document.getElementById('cardLine').textContent = r[st.key].line + (st.key === 'dist' && r.dist.px > 0 ? moreLine() : '');
      document.getElementById('storyTitle').textContent = st.storyTitle;
      document.getElementById('storyBody').textContent = st.storyBody + (st.storyBodyBack && away > 0 ? st.storyBodyBack : '');
      var a = document.getElementById('storyLink');
      if (st.link) { a.href = st.link.href; a.textContent = st.link.text; a.hidden = false; }
      else { a.hidden = true; }
    }
  }

  setInterval(function () {
    if (!TOUCH && mx !== null) {
      sideTicks += 1;
      if (mx < window.innerWidth / 2) leftTicks += 1;
    }
    render();
  }, 200);
  render();

  if (TOUCH) {
    document.getElementById('hint').innerHTML = 'these numbers are <span class="hl"><span>learning about you</span></span>!<br>tap one to see what it noticed.';
    document.documentElement.classList.add('touch');
  }
})();
