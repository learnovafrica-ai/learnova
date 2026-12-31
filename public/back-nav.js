/* Phone Back button / browser Back: step back through the app instead of leaving it.
   Every screen change, the video player and the full chat each add a history entry, and Back undoes the latest one. */
(function () {
  if (typeof go !== 'function' || !window.history || !history.pushState) return;
  var _go = go, _close = closeVid, _chat = toggleChat, _open = openVid;
  var curV = (document.querySelector('.view.on') || {}).id || 'home', ov = [], skip = 0, deferred = [], fromPop = false;
  var depth = (history.state && history.state.n) || 0, spots = {};      // how far in we are, and how far down each screen was
  try { history.scrollRestoration = 'manual'; } catch (e) { }

  function push(state) { if (skip > 0) deferred.push(state); else try { history.pushState(state, ''); } catch (e) { } }
  function popOv(name) {                       // an overlay was closed with its own button: remove its history entry too
    if (ov[ov.length - 1] !== name) return;
    ov.pop(); skip++; history.back();
  }
  function chatShowing() { var c = $('chat'); return !!c && c.style.display === 'flex'; }
  function vidShowing() { var m = $('vmodal'); return !!m && m.classList.contains('on'); }

  try { history.replaceState({ ln: curV, n: depth }, ''); } catch (e) { }

  go = function (v) {
    if (v !== curV) spots[depth] = window.scrollY;
    if (curV === 'work' && v !== 'work') try { history.replaceState({ ln: 'work', wt: window.WT, n: depth, sub: (history.state || {}).sub }, ''); } catch (e) { }
    _go(v);
    if (v === 'work' && curV === 'work' && !window.WT) try { history.replaceState({ ln: 'work', n: depth }, ''); } catch (e) { }
    if (v !== curV) { curV = v; if (!fromPop) push({ ln: v, wt: v === 'work' ? window.WT : '', n: ++depth }); }
  };
  /* a page inside Work gets its own history entry, so Back returns to the Work list */
  window.openWork = function (t) {
    spots[depth] = window.scrollY; window.WT = t; drawWork(); window.scrollTo(0, 0);
    push({ ln: 'work', wt: t, sub: 1, n: ++depth });
  };
  /* the Back button on screen: return to the screen you came from, at the same place; Home only if there is none */
  window.goBack = function () { if (depth > 0) history.back(); else go('home'); };
  function restore() {
    var y = spots[depth] || 0, v = curV, tries = 0;
    (function again() {                        // lists that load from the server may need a moment to be tall enough
      if (curV !== v) return;
      window.scrollTo(0, y);
      if (Math.abs(window.scrollY - y) > 2 && ++tries < 10) setTimeout(again, 100);
    })();
  }
  openVid = function (id, t) {
    var was = vidShowing(); _open(id, t);
    if (!was && vidShowing() && !fromPop) { ov.push('vid'); push({ ov: 'vid' }); }
  };
  closeVid = function () {
    var was = vidShowing(); _close();
    if (was && !vidShowing() && !fromPop) popOv('vid');
  };
  toggleChat = function (o) {
    var was = chatShowing(); _chat(o);
    var now = chatShowing();
    if (fromPop) return;
    if (!was && now) { ov.push('chat'); push({ ov: 'chat' }); }
    else if (was && !now) popOv('chat');
  };

  window.addEventListener('popstate', function (e) {
    if (skip > 0) {                           // this pop was caused by closing an overlay ourselves
      skip--; if (skip === 0 && deferred.length) { deferred.splice(0).forEach(function (s) { try { history.pushState(s, ''); } catch (x) { } }); }
      return;
    }
    fromPop = true;
    try {
      if (ov.length) {                         // Back closes the top overlay first
        var top = ov.pop();
        if (top === 'vid') _close(); else if (top === 'chat') _chat(false);
        return;
      }
      var s = e.state, v = s && s.ln;
      depth = (s && s.n) || 0;
      if (v && $(v)) { if (v === 'work') window.WT = s.wt || ''; curV = v; _go(v); restore(); }
      else if (!v) { curV = 'home'; _go('home'); }
    } finally { fromPop = false; }
  });
})();
