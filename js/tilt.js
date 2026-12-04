// Phones only: tilt and the numbers slide to one side, shake and they scatter.
// iPhones ask for motion permission, so we only ask after the visitor has opened a number.
(function () {
  var rain = document.getElementById('rain');
  if (!rain || !window.matchMedia('(pointer: coarse)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.DeviceOrientationEvent) return;
  var on = false, tx = 0, lastShake = 0;

  function tilt(e) {
    if (e.gamma == null) return;
    var g = Math.max(-30, Math.min(30, e.gamma));
    tx += (g * 4 - tx) * 0.2;
    rain.style.transform = 'translateX(' + tx.toFixed(1) + 'px)';
  }
  function shake(e) {
    var a = e.accelerationIncludingGravity;
    if (!a) return;
    var m = Math.sqrt((a.x || 0) * (a.x || 0) + (a.y || 0) * (a.y || 0) + (a.z || 0) * (a.z || 0));
    var now = Date.now();
    if (m > 28 && now - lastShake > 900) {
      lastShake = now;
      Array.prototype.forEach.call(rain.querySelectorAll('.drop'), function (el) {
        var dx = (Math.random() - .5) * 140, dy = (Math.random() - .5) * 90;
        el.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'translate(0,0)' }],
          { duration: 900, easing: 'cubic-bezier(.3,0,.2,1)' });
      });
      try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'phone/shake', title: 'shook the phone', event: true }); } catch (x) {}
    }
  }
  function start() {
    if (on) return; on = true;
    window.addEventListener('deviceorientation', tilt);
    window.addEventListener('devicemotion', shake);
  }
  document.addEventListener('rain:engaged', function () {
    var asks = [];
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') asks.push(DeviceOrientationEvent.requestPermission());
    if (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function') asks.push(DeviceMotionEvent.requestPermission());
    if (!asks.length) { start(); return; }
    Promise.all(asks).then(function (r) { if (r.every(function (x) { return x === 'granted'; })) start(); }).catch(function () {});
  }, { once: true });
})();
