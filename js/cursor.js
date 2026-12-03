// Dark mode only, mouse only: a faint ring follows the cursor and sheds slow-falling digits,
// like the rain. The real cursor is never hidden, and nothing runs for touch or reduced motion.
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement;
  var layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:fixed;inset:0;z-index:30;pointer-events:none;overflow:hidden';
  document.body.appendChild(layer);

  var ring = document.createElement('div');
  ring.style.cssText = 'position:absolute;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;border:1px solid var(--ink);border-radius:50%;opacity:0;transition:opacity .4s,width .25s,height .25s,margin .25s';
  layer.appendChild(ring);

  var mx = -100, my = -100, rx = -100, ry = -100, lastX = null, lastY = null, dist = 0, alive = 0, seen = false;
  function dark() { return root.dataset.theme === 'dark'; }

  window.addEventListener('mousemove', function (e) {
    mx = e.clientX; my = e.clientY; seen = true;
    if (!dark()) { lastX = null; return; }
    if (lastX !== null) dist += Math.hypot(mx - lastX, my - lastY);
    lastX = mx; lastY = my;
    if (dist > 46 && alive < 36) {
      dist = 0;
      var d = document.createElement('span');
      d.textContent = Math.floor(Math.random() * 10);
      d.style.cssText = 'position:absolute;left:' + (mx + (Math.random() * 10 - 5)) + 'px;top:' + (my + 8) + 'px;font:12px "JetBrains Mono",monospace;color:var(--soft)';
      layer.appendChild(d); alive++;
      d.animate([
        { transform: 'translateY(0)', opacity: 0.75 },
        { transform: 'translateY(34px)', opacity: 0 }
      ], { duration: 1300, easing: 'ease-out' }).onfinish = function () { d.remove(); alive--; };
    }
  }, { passive: true });

  document.addEventListener('mouseover', function (e) {
    var big = e.target.closest && e.target.closest('a, button, [role="button"]');
    ring.style.width = ring.style.height = big ? '40px' : '26px';
    ring.style.margin = big ? '-20px 0 0 -20px' : '-13px 0 0 -13px';
  });
  document.addEventListener('mouseleave', function () { ring.style.opacity = 0; });

  (function frame() {
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
    ring.style.opacity = dark() && seen ? 0.5 : 0;
    requestAnimationFrame(frame);
  })();
})();
