// Optional sound. Off by default; the tiny "sound: off" label bottom-left turns it on.
// Everything is synthesized with WebAudio, so there are no audio files to load.
// chain.js calls window.__sfx.play('tick' | 'buzz' | 'shatter' | 'thunk').
(function () {
  var ctx = null, on = false;
  try { on = localStorage.getItem('sound') === 'on'; } catch (e) {}

  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function noise(dur) {
    var n = Math.max(1, Math.floor(ctx.sampleRate * dur));
    var buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var src = ctx.createBufferSource(); src.buffer = buf; return src;
  }
  function env(g, t, peak, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }

  var S = {
    // the chain: a dry click
    tick: function () {
      var t = ctx.currentTime;
      var s = noise(0.05), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'highpass'; f.frequency.value = 2500; env(g, t, 0.22, 0.04);
      s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(t); s.stop(t + 0.05);
      var o = ctx.createOscillator(), og = ctx.createGain();
      o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.06);
      env(og, t, 0.25, 0.07); o.connect(og); og.connect(ctx.destination); o.start(t); o.stop(t + 0.08);
    },
    // the light flickering: a short electrical hum that stutters
    buzz: function () {
      var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.value = 100; f.type = 'lowpass'; f.frequency.value = 600;
      g.gain.setValueAtTime(0.0001, t);
      [[0.0, 0.05], [0.07, 0.0], [0.12, 0.06], [0.2, 0.0], [0.3, 0.045], [0.38, 0.0], [0.5, 0.03], [0.62, 0.0]].forEach(function (k) {
        g.gain.setValueAtTime(Math.max(0.0001, k[1]), t + k[0]);
      });
      o.connect(f); f.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.7);
    },
    // the bulb hitting the floor: a burst of glass, then a few small tinks
    shatter: function () {
      var t = ctx.currentTime;
      var s = noise(0.4), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'bandpass'; f.frequency.value = 4200; f.Q.value = 0.7; env(g, t, 0.32, 0.35);
      s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(t); s.stop(t + 0.4);
      for (var i = 0; i < 6; i++) {
        var at = t + 0.03 + Math.random() * 0.5, o = ctx.createOscillator(), og = ctx.createGain();
        o.type = 'sine'; o.frequency.value = 2200 + Math.random() * 3200;
        env(og, at, 0.05 + Math.random() * 0.04, 0.14); o.connect(og); og.connect(ctx.destination); o.start(at); o.stop(at + 0.16);
      }
    },
    // lights back on: a low, soft thunk
    thunk: function () {
      var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.16);
      env(g, t, 0.3, 0.2); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.22);
    }
  };

  window.__sfx = {
    play: function (name) {
      if (!on || !S[name]) return;
      try { if (ensure()) S[name](); } catch (e) {}
    }
  };

  var btn = document.createElement('button');
  btn.className = 'sound-toggle' + (/(^| )flow-/.test(document.documentElement.className) ? ' inline' : '');
  btn.type = 'button';
  function paint() {
    btn.textContent = '[ sound: ' + (on ? 'on' : 'off') + ' ]';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', 'sound effects ' + (on ? 'on' : 'off'));
  }
  paint();
  btn.addEventListener('click', function () {
    on = !on;
    try { localStorage.setItem('sound', on ? 'on' : 'off'); } catch (e) {}
    paint();
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'sound/' + (on ? 'on' : 'off'), title: 'sound ' + (on ? 'on' : 'off'), event: true }); } catch (e) {}
    if (on) { try { if (ensure()) S.tick(); } catch (e) {} }
  });
  document.body.appendChild(btn);
})();
