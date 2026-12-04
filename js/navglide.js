// Clicking another page in the nav slides the highlight over to it, then goes there.
(function () {
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var busy = false;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('header nav a[href], .top nav a[href]');
    if (!a || busy || REDUCED) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|https?:)/i.test(href) || a.target === '_blank') return;
    var here = document.querySelector('header nav .here, .top nav .here');
    var bar = here && here.querySelector('.bar');
    if (!bar || !bar.animate) return;
    var from = here.getBoundingClientRect(), to = a.getBoundingClientRect();
    if (!from.width || !to.width) return;
    e.preventDefault();
    busy = true;
    var dx = (to.left + to.width / 2) - (from.left + from.width / 2);
    var sx = to.width / from.width;
    here.style.color = 'var(--muted)';
    a.style.color = 'var(--ink)';
    var go = function () { window.location.href = href; };
    var anim = bar.animate(
      [{ transform: 'translateX(0) scaleX(1)' }, { transform: 'translateX(' + dx + 'px) scaleX(' + sx + ')' }],
      { duration: 420, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards' });
    anim.onfinish = function () { setTimeout(go, 60); };
    setTimeout(go, 900);
  });
  // coming back with the back button should not show a half-finished slide
  window.addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
})();
