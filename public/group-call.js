/* learnOVA group voice call: audio goes phone to phone (WebRTC); the server only passes the set-up messages. */
(function () {
  var C = null; // the call I am in
  var CAN = !!(window.RTCPeerConnection && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  function say(m) { if (window.toast) toast(m); }
  function api(b) { // a room is a group number, or 'k:<id>' for a class
    if (String(b.group).indexOf('k:') === 0) { b.cls = b.group.slice(2); delete b.group; }
    return wapi('/api/c/call', b);
  }
  function el(id) { return document.getElementById(id); }
  function bar() {
    var b = el('gcall');
    if (!C) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement('div'); b.id = 'gcall';
      b.style.cssText = 'position:fixed;left:10px;right:10px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:9999;background:#0b3a5c;color:#fff;border-radius:14px;padding:10px 12px;display:flex;gap:8px;align-items:center;font-size:13px';
      b.innerHTML = '<div style="flex:1;min-width:0" id="gcwho"></div><button class="mini" data-gc="play" hidden>Hear</button><button class="mini" data-gc="mute"></button><button class="mini" data-gc="leave">Leave</button>';
      document.body.appendChild(b);
      b.onclick = function (e) {
        var t = e.target.closest('button'); if (!t || !C) return;
        if (t.dataset.gc === 'leave') return leave();
        if (t.dataset.gc === 'play') { b.querySelectorAll('audio').forEach(function (a) { a.play(); }); t.hidden = true; return; }
        C.muted = !C.muted; C.stream.getAudioTracks().forEach(function (k) { k.enabled = !C.muted; }); bar();
      };
    }
    b.querySelector('[data-gc=mute]').textContent = C.muted ? 'Unmute' : 'Mute';
    el('gcwho').textContent = 'Voice call: ' + (C.names.length ? 'you, ' + C.names.join(', ') : 'waiting for others to join');
  }
  function drop(id) { var p = C.peers[id]; if (!p) return; p.pc.close(); if (p.audio) p.audio.remove(); delete C.peers[id]; }
  function send(to, data) { if (C) api({ group: C.group, action: 'signal', sid: C.sid, to: to, data: data }).catch(function () { }); }
  function peer(id) {
    var pc = new RTCPeerConnection({ iceServers: C.ice }), p = C.peers[id] = { pc: pc, wait: [] };
    C.stream.getTracks().forEach(function (k) { pc.addTrack(k, C.stream); });
    pc.onicecandidate = function (e) { if (e.candidate) send(id, { c: e.candidate }); };
    pc.ontrack = function (e) {
      if (!p.audio) { p.audio = document.createElement('audio'); p.audio.autoplay = true; p.audio.setAttribute('playsinline', ''); bar(); el('gcall').appendChild(p.audio); }
      p.audio.srcObject = e.streams[0];
      var r = p.audio.play(); if (r) r.catch(function () { var h = el('gcall'); if (h) h.querySelector('[data-gc=play]').hidden = false; });
    };
    pc.onconnectionstatechange = function () { if (pc.connectionState === 'failed') say('Could not connect to one person. Try Wi-Fi or mobile data.'); };
    return p;
  }
  function offer(id) {
    var p = peer(id);
    p.pc.createOffer().then(function (o) { return p.pc.setLocalDescription(o); }).then(function () { send(id, { d: p.pc.localDescription }); }).catch(function () { });
  }
  function signal(from, data) {
    var p = C.peers[from];
    if (data.d && data.d.type === 'offer') { if (p) drop(from); p = peer(from); }
    if (!p) return;
    p.chain = (p.chain || Promise.resolve()).then(function () {
      if (data.c) { if (!p.pc.remoteDescription) { p.wait.push(data.c); return; } return p.pc.addIceCandidate(data.c); }
      return p.pc.setRemoteDescription(data.d).then(function () {
        p.wait.splice(0).forEach(function (c) { p.pc.addIceCandidate(c).catch(function () { }); });
        if (data.d.type === 'offer') return p.pc.createAnswer().then(function (a) { return p.pc.setLocalDescription(a); }).then(function () { send(from, { d: p.pc.localDescription }); });
      });
    }).catch(function () { });
  }
  function poll() {
    var me = C; if (!me) return;
    api({ group: me.group, action: 'poll', sid: me.sid }).then(function (r) {
      if (C !== me) return;
      me.fails = 0;
      me.names = r.peers.map(function (x) { return x.name; });
      var live = r.peers.map(function (x) { return x.id; });
      Object.keys(me.peers).forEach(function (id) { if (live.indexOf(id) < 0) drop(id); });
      r.inbox.forEach(function (m) { signal(m.from, m.data); });
      bar(); me.t = setTimeout(poll, 1500);
    }).catch(function (e) {
      if (C !== me) return;
      if (++me.fails > 5) { say(e.message || 'The call ended'); return leave(); }
      me.t = setTimeout(poll, 3000);
    });
  }
  function leave() {
    var me = C; if (!me) return;
    clearTimeout(me.t); Object.keys(me.peers).forEach(drop);
    me.stream.getTracks().forEach(function (k) { k.stop(); });
    api({ group: me.group, action: 'leave', sid: me.sid }).catch(function () { });
    C = null; bar();
  }
  var busy = false;
  window.LNCall = {
    leave: leave,
    join: function (group) {
      if (!CAN) return say('This browser cannot make voice calls');
      if (C && C.group === group) return say('You are already in this call');
      if (busy) return; busy = true; leave();
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (stream) {
        var sid = Math.random().toString(36).slice(2, 10);
        return api({ group: group, action: 'join', sid: sid }).then(function (r) {
          busy = false;
          C = { group: group, sid: sid, stream: stream, ice: r.ice, peers: {}, names: r.peers.map(function (x) { return x.name; }), fails: 0, muted: false };
          bar(); r.peers.forEach(function (x) { offer(x.id); }); poll();
        }, function (e) { stream.getTracks().forEach(function (k) { k.stop(); }); throw e; });
      }).catch(function (e) { busy = false; say(e && e.name === 'NotAllowedError' ? 'Allow the microphone to join the call' : (e.message || 'Could not start the call')); });
    }
  };
  window.addEventListener('pagehide', leave);
})();
