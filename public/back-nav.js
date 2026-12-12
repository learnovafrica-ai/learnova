/* Phone Back button / browser Back: step back through the app instead of leaving it.
   Every screen change, the video player and the full chat each add a history entry, and Back undoes the latest one. */
(function () {
  if (typeof go !== 'function' || !window.history || !history.pushState) return;
  var _go = go, _close = closeVid, _chat = toggleChat, _open = openVid;
  var curV = (document.querySelector('.view.on') || {}).id || 'home', ov = [], skip = 0, deferred = [], fromPop = false;

  function push(state) { if (skip > 0) deferred.push(state); else try { history.pushState(state, ''); } catch (e) { } }
  function popOv(name) {                       // an overlay was closed with its own button: remove its history entry too
    if (ov[ov.length - 1] !== name) return;
    ov.pop(); skip++; history.back();
  }
  function chatShowing() { var c = $('chat'); return !!c && c.style.display === 'flex'; }
  function vidShowing() { var m = $('vmodal'); return !!m && m.classList.contains('on'); }

  try { history.replaceState({ ln: curV }, ''); } catch (e) { }

  go = function (v) {
    _go(v);
    if (v !== curV) { curV = v; if (!fromPop) push({ ln: v }); }
  };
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
      if (v && $(v)) { curV = v; _go(v); }
      else if (!v) { curV = 'home'; _go('home'); }
    } finally { fromPop = false; }
  });
})();
