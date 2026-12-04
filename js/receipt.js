// The receipt at the end of the contact page: what this visit actually did. Only shows if they looked around.
(function () {
  var box = document.getElementById('receipt');
  if (!box || !window.__visit) return;
  var d = window.__visit.data();
  if (d.pages.length < 2 && !d.found.length) return;
  var secs = Math.max(1, Math.round((Date.now() - d.t0) / 1000));
  var time = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0');
  var now = new Date();
  var stamp = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + '  ' + now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  var rows = [
    ['numbers found', d.total ? d.found.length + ' / ' + d.total : String(d.found.length)],
    ['bulbs broken', String(d.bulbs)],
    ['pages seen', String(d.pages.length)],
    ['time here', time]
  ];
  var html = '<p class="r-top">skyehuang.com</p><p class="r-sub">' + stamp + '</p><hr>';
  rows.forEach(function (r) { html += '<p class="r-row"><span>' + r[0] + '</span><span>' + r[1] + '</span></p>'; });
  html += '<hr><p class="r-row"><span>email</span><span>jyhuang.skye@gmail.com</span></p>';
  box.innerHTML = html;
  box.hidden = false;
  var lines = box.children;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // it prints: lines slide out one after another
  Array.prototype.forEach.call(lines, function (el, i) {
    el.style.opacity = '0';
    el.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }],
      { duration: 280, delay: 500 + i * 140, easing: 'ease-out', fill: 'forwards' });
  });
  try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'receipt/shown', title: 'saw the receipt', event: true }); } catch (e) {}
})();
