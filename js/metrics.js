// Extra anonymous counts for the "what visitors actually do" report. See ANALYTICS.md for the event list.
// Only counts that something happened, bucketed (never exact times, never mouse paths, no names, no ids).
// Sent to GoatCounter as events. Nothing here can break the page.
(function () {
  var page = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
  var T0 = Date.now();

  function ev(path, title) {
    var tries = 0;
    (function go() {
      try {
        if (window.goatcounter && window.goatcounter.count) { window.goatcounter.count({ path: path, title: title || path, event: true }); return; }
      } catch (e) { return; }
      if (tries++ < 40) setTimeout(go, 150);
    })();
  }

  // once per tab for the things that describe the visitor, not the page
  var sent = [];
  try { sent = JSON.parse(sessionStorage.getItem('mx') || '[]'); } catch (e) {}
  function once(key, path, title) {
    if (sent.indexOf(key) >= 0) return;
    sent.push(key);
    try { sessionStorage.setItem('mx', JSON.stringify(sent)); } catch (e) {}
    ev(path, title);
  }

  function timeBucket(s) {
    if (s < 5) return 'under-5s';
    if (s < 15) return '5-15s';
    if (s < 30) return '15-30s';
    if (s < 60) return '30-60s';
    if (s < 180) return '1-3min';
    return 'over-3min';
  }

  window.__mx = { ev: ev, timeBucket: timeBucket, since: function () { return (Date.now() - T0) / 1000; } };

  // ---- who is looking (once per tab) ----
  function describe() {
    var h = new Date().getHours();
    var part = h < 6 ? 'night' : h < 12 ? 'morning' : h < 18 ? 'afternoon' : h < 22 ? 'evening' : 'night';
    once('daypart', 'meta/daypart/' + part, 'visitor local time of day: ' + part);
    var touch = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ? 'touch' : 'mouse';
    once('input', 'meta/input/' + touch, 'main input: ' + touch);
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) once('rm', 'meta/reduced-motion', 'asks for reduced motion');
    // dark or light on arrival (the night default and the saved choice are both visible here)
    var theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    once('theme', 'meta/theme-on-arrival/' + theme, 'saw the site in ' + theme + ' mode first');
    // first visit or coming back (this browser only, a plain counter, no id)
    var n = 0;
    try { n = parseInt(localStorage.getItem('mxVisits') || '0', 10) || 0; } catch (e) {}
    if (sent.indexOf('visit') < 0) {
      try { localStorage.setItem('mxVisits', String(n + 1)); } catch (e) {}
      once('visit', 'meta/visit/' + (n === 0 ? 'first' : n === 1 ? 'second' : 'third-or-more'), 'visit number in this browser');
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(describe, 400); });
  else setTimeout(describe, 400);

  // ---- how long they actually stay (only time the tab is in view) ----
  var shown = document.hidden ? 0 : Date.now(), active = 0, sentDwell = false, away = false;
  function stopClock() { if (shown) { active += Date.now() - shown; shown = 0; } }
  function sendDwell() {
    if (sentDwell) return;
    sentDwell = true;
    stopClock();
    ev('dwell/' + page + '/' + timeBucket(active / 1000), 'time on ' + page + ' (tab in view)');
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      stopClock();
      if (!away) { away = true; }
      // the first time they leave counts as the visit's length on this page
      sendDwell();
    } else {
      shown = Date.now();
      if (away) { away = false; once('back-' + page, 'meta/came-back/' + page, 'switched away and came back to ' + page); }
    }
  });
  window.addEventListener('pagehide', sendDwell);

  // ---- how far down they read (content pages only) ----
  var marks = { 25: false, 50: false, 75: false, 100: false };
  function depth() {
    var doc = document.documentElement;
    var total = Math.max(doc.scrollHeight, document.body ? document.body.scrollHeight : 0) - window.innerHeight;
    if (total < window.innerHeight * 0.4) return;           // page is basically one screen, nothing to measure
    var pct = Math.min(100, Math.round((window.scrollY / total) * 100));
    [25, 50, 75, 100].forEach(function (m) {
      if (!marks[m] && pct >= m - (m === 100 ? 2 : 0)) { marks[m] = true; ev('scroll/' + page + '/' + m, 'scrolled ' + m + '% of ' + page); }
    });
  }
  if (page !== 'index') {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      setTimeout(function () { ticking = false; depth(); }, 250);
    }, { passive: true });
  }

  // ---- reading the written bits: did they select / copy text ----
  document.addEventListener('copy', function () {
    var s = ''; try { s = String(window.getSelection()); } catch (e) {}
    if (s && s.length > 3) once('copy-' + page, 'meta/copied-text/' + page, 'copied some text on ' + page);
  });
})();
