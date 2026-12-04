// What this visit has done so far, kept in sessionStorage only (it dies with the tab).
// Feeds the receipt on the contact page, and counts which application link ?for=<name> a visit came from.
(function () {
  var K = 'visit', d = null;
  try { d = JSON.parse(sessionStorage.getItem(K)); } catch (e) {}
  if (!d || !d.t0) d = { t0: Date.now(), pages: [], found: [], total: 0, bulbs: 0, forName: null, sent: [] };
  var q = new URLSearchParams(location.search), f = q.get('for');
  if (f) d.forName = f.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40) || null;
  var page = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
  if (d.pages.indexOf(page) < 0) d.pages.push(page);
  function save() { try { sessionStorage.setItem(K, JSON.stringify(d)); } catch (e) {} }

  function ev(path, title) {
    var tries = 0;
    (function go() {
      if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: path, title: title, event: true });
      else if (tries++ < 40) setTimeout(go, 150);
    })();
  }
  if (d.forName) {
    // once per application link per tab, then once per page they go on to
    var first = 'for/' + d.forName, pg = 'for/' + d.forName + '/' + page;
    if (d.sent.indexOf(first) < 0) { d.sent.push(first); ev(first, 'visit from application link: ' + d.forName); }
    if (d.sent.indexOf(pg) < 0) { d.sent.push(pg); ev(pg, d.forName + ' opened ' + page); }
  }
  save();

  window.__visit = {
    data: function () { return d; },
    setTotal: function (n) { d.total = n; save(); },
    found: function (k) { if (d.found.indexOf(k) < 0) { d.found.push(k); save(); } },
    bulb: function () { d.bulbs += 1; save(); }
  };
})();
