/* learnOVA incoming group call. When someone starts a voice call in a group (or class) you belong to, a ringing banner with
   Join and Decline appears on whatever screen you are on, with a ring tone and vibration. When the app is closed the server
   sends a push notification that rings the phone and opens this banner. Audio still goes phone to phone, this only rings. */
(function () {
  'use strict';
  var NOW = null, dismissed = {}, tone = 0, ctx = null, iv = 0, fails = 0, quiet = 0;
  var PHONE = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.3.2 2.5.57 3.6a1 1 0 0 1-.25 1z"/></svg>';
  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var st = document.createElement('style');
  st.textContent = '#lnring{position:fixed;z-index:3000;top:max(10px,env(safe-area-inset-top));left:10px;right:10px;margin:0 auto;max-width:520px;display:flex;align-items:center;gap:12px;padding:12px 12px 12px 14px;border-radius:22px;background:#152643;color:#f8f8f8;box-shadow:0 14px 40px #000a;border:1px solid #ffffff22;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}' +
    '#lnring .lr-ic{flex:none;width:46px;height:46px;border-radius:50%;background:#2fb26b;color:#fff;display:grid;place-items:center;animation:lrp 1s infinite}@keyframes lrp{0%{box-shadow:0 0 0 0 #2fb26baa}100%{box-shadow:0 0 0 16px #2fb26b00}}' +
    '#lnring .lr-tx{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.25}#lnring .lr-tx b{font-size:15.5px}#lnring .lr-tx span{font-size:13px;color:#a5b2c3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#lnring .lr-tx a{font-size:12.5px;color:#f5b186;text-decoration:underline;cursor:pointer;margin-top:2px}' +
    '#lnring button{border:0;font:inherit;cursor:pointer;border-radius:999px}#lnring .lr-ok{background:#2fb26b;color:#fff;font-weight:800;padding:11px 18px;font-size:15px}#lnring .lr-no{background:#e5484d;color:#fff;width:42px;height:42px;font-size:18px;line-height:1}' +
    '#lnring button:focus-visible{outline:3px solid #fff}@media(prefers-reduced-motion:reduce){#lnring .lr-ic{animation:none}}';
  document.head.appendChild(st);

  /* ring tone: a classic double ring, repeated for up to 30 seconds. Some browsers keep sound blocked until you tap the page; the banner and vibration still work. */
  function beep() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = ctx || new AC(); if (ctx.state === 'suspended') ctx.resume();
      [0, 0.5].forEach(function (d) {
        [440, 480].forEach(function (f) {
          var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + d;
          o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.03); g.gain.setValueAtTime(0.18, t + 0.38); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
          o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.45);
        });
      });
    } catch (e) { }
    try { if (navigator.vibrate) navigator.vibrate([400, 200, 400]); } catch (e) { }
  }
  function startTone() { stopTone(); var n = 0; beep(); tone = setInterval(function () { if (++n > 9) { stopTone(); return; } beep(); }, 3000); }
  function stopTone() { if (tone) { clearInterval(tone); tone = 0; } try { if (navigator.vibrate) navigator.vibrate(0); } catch (e) { } }

  function hide() { stopTone(); var b = document.getElementById('lnring'); if (b) b.remove(); NOW = null; }
  function show(c) {
    var b = document.getElementById('lnring');
    var who = esc(c.from) + (c.count > 1 ? ' and ' + (c.count - 1) + (c.count === 2 ? ' other are' : ' others are') + ' in the call' : ' is calling');
    var ask = window.Notification && Notification.permission !== 'granted' && !(window.ST && window.ST.nOn);
    if (NOW && NOW.id === c.id && NOW.room === c.room && b) { b.querySelector('.lr-tx b').innerHTML = who; return; }
    if (b) b.remove();
    NOW = c; b = document.createElement('div'); b.id = 'lnring'; b.setAttribute('role', 'alertdialog'); b.setAttribute('aria-live', 'assertive'); b.setAttribute('aria-label', 'Incoming group call');
    b.innerHTML = '<div class="lr-ic">' + PHONE + '</div><div class="lr-tx"><b>' + who + '</b><span>' + esc(c.name) + '</span>' + (ask ? '<a role="button" tabindex="0" id="lr-n">Turn on alerts to get calls when the app is closed</a>' : '') + '</div><button class="lr-ok" type="button">Join</button><button class="lr-no" type="button" aria-label="Decline">\u00d7</button>';
    document.body.appendChild(b);
    b.querySelector('.lr-ok').onclick = function () { var r = /^\d+$/.test(String(c.room)) ? +c.room : c.room; dismissed[c.room + ':' + c.id] = 1; hide(); if (window.LNCall) window.LNCall.join(r); };
    b.querySelector('.lr-no').onclick = function () { dismissed[c.room + ':' + c.id] = 1; hide(); };
    var n = b.querySelector('#lr-n');
    if (n) n.onclick = function () { if (typeof window.askNotif === 'function') window.askNotif(function (ok) { if (ok && window.ST) { window.ST.nOn = true; try { window.saveSettings(); window.pushSync(); } catch (e) { } n.remove(); } }); };
    if (c.age < 60000) startTone();
  }

  function poll() {
    if (!window.wapi || document.visibilityState === 'hidden') return;
    window.wapi('/api/c/ringing', {}).then(function (r) {
      fails = 0;
      var c = (r.calls || []).filter(function (x) { return !dismissed[x.room + ':' + x.id]; })[0];
      if (c) show(c); else if (NOW) hide();
    }).catch(function () { if (++fails > 5) { clearInterval(iv); iv = 0; setTimeout(start, 120000); fails = 0; } });
  }
  function start() { if (!iv) iv = setInterval(poll, 5000); poll(); }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') poll(); });
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.ln === 'ring') { poll(); } });
  /* opened from the phone notification */
  if (/[?&]incall=1/.test(location.search)) {
    try { history.replaceState(null, '', location.pathname); } catch (e) { }
    setTimeout(function () { window.wapi && window.wapi('/api/c/ringing', {}).then(function (r) { if (!(r.calls || []).length && window.toast) window.toast('That call has already ended'); }).catch(function () { }); }, 2500);
  }
  /* the first time someone starts or joins a call, offer to turn on alerts so friends can ring them back */
  var _join = null;
  function wrapJoin() {
    if (!window.LNCall || _join) return;
    _join = window.LNCall.join;
    window.LNCall.join = function (g) {
      var r = _join.apply(this, arguments);
      try {
        if (window.Notification && Notification.permission === 'default' && !localStorage.getItem('ln_call_alerts_asked') && typeof window.askNotif === 'function') {
          localStorage.setItem('ln_call_alerts_asked', '1');
          setTimeout(function () { window.askNotif(function (ok) { if (ok && window.ST) { window.ST.nOn = true; try { window.saveSettings(); window.pushSync(); } catch (e) { } } }); }, 1500);
        }
      } catch (e) { }
      return r;
    };
  }
  wrapJoin(); setTimeout(wrapJoin, 1500);
  setTimeout(start, 3000);
  window.LNRing = { poll: poll };
})();
