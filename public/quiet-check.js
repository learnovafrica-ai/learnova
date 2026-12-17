/* learnOVA noise check while reading. When the bot is about to read a lesson, or every couple of minutes while it reads,
   it listens to the room for a moment. If the place is too noisy it pauses and says so kindly.
   Privacy: the microphone is only on for those short moments, only the loudness is measured on this device,
   nothing is recorded, saved or sent anywhere. The browser asks permission first. Turn it off in Settings > learnOVA. */
(function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext;
  var NOISY_DB = -45, NOISY_SHARE = 0.6, EVERY = 150000, SKIP = 3;   /* louder than -45 dB for 60% of the time = noisy; ignore the first 0.3 s of mic warm-up */
  var MSG = 'Guess you are busy or the place is too noisy. Learning works best in a quiet place. I will be here anytime.';
  var skipUntil = 0, busy = false, timer = 0, checking = false;

  function flag(k) { try { return localStorage.getItem(k) === '1'; } catch (e) { return false; } }
  function setFlag(k, v) { try { v ? localStorage.setItem(k, '1') : localStorage.removeItem(k); } catch (e) { } }
  function enabled() { return !(window.ST && window.ST.noise === false) && !flag('ln_noise_denied') && !!AC && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }
  /* the decision: frames are loudness values in dB (0 = as loud as it gets) */
  function judge(frames) {
    var f = frames.slice(SKIP);
    if (f.length < 5) return { noisy: false, share: 0 };
    var loud = f.filter(function (v) { return v > NOISY_DB; }).length / f.length;
    return { noisy: loud >= NOISY_SHARE, share: loud };
  }
  /* listen for ms milliseconds. The microphone is released straight afterwards. */
  function listen(ms) {
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (stream) {
      var ctx = new AC(), an = ctx.createAnalyser(), vals = [], buf;
      function release() { try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { } try { ctx.close(); } catch (e) { } }
      try { an.fftSize = 2048; ctx.createMediaStreamSource(stream).connect(an); buf = new Float32Array(an.fftSize); } catch (e) { release(); throw e; }
      return (ctx.state === 'suspended' ? ctx.resume() : Promise.resolve()).then(function () {
        return new Promise(function (done) {
          var t0 = Date.now(), iv = setInterval(function () {
            an.getFloatTimeDomainData(buf);
            var s = 0; for (var i = 0; i < buf.length; i++) s += buf[i] * buf[i];
            vals.push(20 * Math.log10(Math.max(Math.sqrt(s / buf.length), 1e-6)));
            if (Date.now() - t0 >= ms) { clearInterval(iv); release(); done(judge(vals)); }
          }, 100);
        });
      });
    });
  }
  function denied(e) { if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError' || e.name === 'PermissionDeniedError')) setFlag('ln_noise_denied', true); }
  function say(t, ms) { try { if (window.bubble) window.bubble(t, ms || 9000); } catch (e) { } }
  function tooNoisy() {
    skipUntil = Date.now() + 120000;   /* tapping Start reading again within 2 minutes reads anyway */
    try { if (window.robo) window.robo('hmm'); } catch (e) { }
    say(MSG, 11000);
    try { if (window.speak) window.speak(MSG); } catch (e) { }
    try { if (window.toast) window.toast('Tap Start reading again to read anyway'); } catch (e) { }
  }

  /* 1) before reading starts */
  window.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('.ra-box [data-ra="start"],.ra-box [data-ra="restart"]');
    if (!b || e.lnQuiet || !enabled() || busy) return;
    if (/^Stop/.test(b.textContent) || Date.now() < skipUntil) return;   /* already reading, or the learner chose to read anyway */
    e.stopPropagation(); e.preventDefault(); busy = true;
    if (!flag('ln_noise_told')) { setFlag('ln_noise_told', true); say('I will listen to the room for a moment, so I can tell if it is too noisy. Nothing is recorded.', 6000); }
    else say('Listening to the room for a moment...', 3000);
    listen(2200).then(function (r) {
      busy = false;
      if (r.noisy) { tooNoisy(); return; }
      var ev = new MouseEvent('click', { bubbles: true, cancelable: true }); ev.lnQuiet = true; b.dispatchEvent(ev);
    }).catch(function (err) {
      busy = false; denied(err);
      var ev = new MouseEvent('click', { bubbles: true, cancelable: true }); ev.lnQuiet = true; b.dispatchEvent(ev);   /* no microphone: just read */
    });
  }, true);

  /* 2) while reading: every couple of minutes pause for a moment, listen, then carry on if it is quiet */
  function activePause() {
    var p = document.querySelector('.ra-box [data-ra="pause"]');
    return p && p.offsetParent && p.textContent === 'Pause' ? p : null;
  }
  function recheck() {
    if (checking || busy || !enabled()) return;
    var p = activePause(); if (!p) return;
    checking = true; p.click();
    listen(1800).then(function (r) {
      var q = document.querySelector('.ra-box [data-ra="pause"]');
      if (!q || !q.offsetParent || q.textContent !== 'Resume') { checking = false; return; }   /* the learner stopped it meanwhile */
      if (r.noisy) { checking = false; tooNoisy(); } else { q.click(); checking = false; }
    }).catch(function (err) {
      denied(err);
      var q = document.querySelector('.ra-box [data-ra="pause"]'); if (q && q.offsetParent && q.textContent === 'Resume') q.click();
      checking = false;
    });
  }
  function watch() {
    var r = document.getElementById('robot'); if (!r || !window.MutationObserver) return;
    new MutationObserver(function () {
      var on = r.classList.contains('reading');
      if (on && !timer) timer = setInterval(recheck, EVERY);
      else if (!on && timer && !checking) { clearInterval(timer); timer = 0; }
    }).observe(r, { attributes: true, attributeFilter: ['class'] });
  }
  watch();
  window.LNQuiet = { judge: judge, message: MSG };
})();
