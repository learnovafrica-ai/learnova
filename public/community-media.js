/* learnOVA community media: profile pictures and avatars, class voice notes, class board PDFs.
   Loaded after the main script in index.html. It adds helpers that index.html calls while drawing Community and Work
   (avh, vnoteHtml, pdfHtml, cmBoardPost, cmAfterPaint) and listens for the buttons it draws itself. */
(function () {
  var AVP = [['\uD83E\uDD8A', '#ff9f43', '#ee5a24'], ['\uD83D\uDC3C', '#8b9bb1', '#47566b'], ['\uD83E\uDD81', '#f6c244', '#d9822b'], ['\uD83D\uDC2F', '#ffb347', '#e0662f'],
    ['\uD83D\uDC38', '#7bd88f', '#2f9e5b'], ['\uD83D\uDC19', '#c77dff', '#7b2cbf'], ['\uD83E\uDD84', '#ff8fd1', '#9b5de5'], ['\uD83D\uDC27', '#eb7f38', '#9b4d19'],
    ['\uD83E\uDD16', '#e97022', '#ab4e11'], ['\uD83D\uDC7E', '#9d7bff', '#a66934'], ['\uD83D\uDE80', '#ff6b6b', '#c0392b'], ['\uD83C\uDF1F', '#ffd25a', '#f08c00'],
    ['\uD83C\uDFA8', '#ff7eb3', '#e0457b'], ['\uD83C\uDFA7', '#3ddc97', '#0e8f68'], ['\uD83D\uDCDA', '#f2994a', '#b85c00'], ['\u26BD', '#6fcf97', '#27774f'],['','#f4d8b5','#c98f5a','a1-curly'],['','#e5e5e5','#8e9eb4','a2-fade'],['','#ffe08a','#e0a526','a3-afro'],['','#e8d5f2','#a67ac7','a4-long'],['','#ffd0dc','#e5698f','a5-puffs']];
  var MYAV = '';

  function e(s) { return typeof esc2 === 'function' ? esc2(s) : String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tok() { try { return localStorage.getItem('ln_token') || ''; } catch (x) { return ''; } }
  function toastMsg(m) { try { toast(m); } catch (x) { } }
  function api(u, b) { return window.LNAPI ? window.LNAPI(u, b) : Promise.reject(new Error('This needs the deployed backend.')); }

  /* ---------- avatars ---------- */
  // markup for one person's picture: uploaded photo, preset avatar, or their first letter
  // the blue verified badge sits on the profile picture, like Instagram and TikTok
  var TICK = "<svg viewBox='0 0 24 24' aria-hidden='true'><path fill='#1d9bf0' stroke='#fff' stroke-width='1.4' d='M12 1.5l2.5 2 3.2-.2 1 3 2.700 1.8-1 3.1 1 3.100-2.700 1.800-1 3-3.200-.2-2.500 2-2.500-2-3.200.2-1-3-2.700-1.800 1-3.100-1-3.100 2.700-1.800 1-3 3.200.2z'/><path fill='none' stroke='#fff' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round' d='M7.8 12.3l2.8 2.8 5.6-5.8'/></svg>";
  var st0 = document.createElement('style');
  st0.textContent = '.vwrap{position:relative;display:inline-flex;flex:none;vertical-align:middle}.vbdg{position:absolute;right:-3px;bottom:-3px;width:42%;height:42%;min-width:13px;min-height:13px;max-width:30px;max-height:30px;pointer-events:none}.vbdg svg{display:block;width:100%;height:100%}';
  document.head.appendChild(st0);
  window.vtick = TICK;
  window.avh = function (av, name, o) {
    if (/\|v$/.test(String(av || ''))) return "<span class='vwrap' role='img' aria-label='Verified account'>" + plain(String(av).slice(0, -2), name, o) + "<span class='vbdg'>" + TICK + "</span></span>";
    return plain(av, name, o);
  };
  function plain(av, name, o) {
    o = o || {}; var sz = o.size, st = sz ? 'width:' + sz + 'px;height:' + sz + 'px;font-size:' + Math.round(sz * .45) + 'px;' : '', c = 'av' + (o.cls ? ' ' + o.cls : '');
    av = String(av || '');
    if (/^p:[a-f0-9]{24}$/.test(av)) return "<div class='" + c + " avp' style='" + st + "flex:none'><img src='/f/" + av.slice(2) + "' alt='' loading='lazy' decoding='async'></div>";
    var m = /^e:(\d{1,2})$/.exec(av);
    if (m && AVP[+m[1]] && AVP[+m[1]][3]) return "<div class='" + c + " avp' style='" + st + "flex:none;background:" + AVP[+m[1]][1] + "'><img src='img/avatars/" + AVP[+m[1]][3] + ".svg' alt='' loading='lazy'></div>";
    if (m && AVP[+m[1]]) { var p = AVP[+m[1]]; return "<div class='" + c + " ave' style='" + st + "flex:none;background:linear-gradient(135deg," + p[1] + "," + p[2] + ")'>" + p[0] + "</div>"; }
    return "<div class='" + c + "' style='" + st + "flex:none'>" + e(String(name || '?').trim().charAt(0).toUpperCase() || '?') + "</div>";
  }
  // the round button at the top of the app shows your own picture
  function paintTop() {
    var b = document.querySelector('.top .av'); if (!b) return;
    if (!MYAV) { b.classList.remove('has-pic'); return; }
    b.classList.remove('has-pic', 'has-img'); b.style.backgroundImage = ''; b.style.backgroundSize = '';
    var m = /^e:(\d{1,2})$/.exec(MYAV), t = b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild : null;
    if (/^p:/.test(MYAV)) { b.style.background = "#445266 url('/f/" + MYAV.slice(2) + "') center/cover no-repeat"; if (t) t.nodeValue = ''; b.classList.add('has-pic'); }
    else if (m && AVP[+m[1]] && AVP[+m[1]][3]) { b.style.background = AVP[+m[1]][1] + " url('img/avatars/" + AVP[+m[1]][3] + ".svg') center/cover no-repeat"; if (t) t.nodeValue = ''; b.classList.add('has-pic'); }
    else if (m && AVP[+m[1]]) { var p = AVP[+m[1]]; b.style.background = 'linear-gradient(135deg,' + p[1] + ',' + p[2] + ')'; if (t) t.nodeValue = p[0]; b.classList.add('has-pic'); }
  }
  var _applyAv = window.applyAv;
  if (typeof _applyAv === 'function') window.applyAv = function () { _applyAv(); paintTop(); };
  function setMine(v) { v = v || ''; window.MYV = /\|v$/.test(v); MYAV = v.replace(/\|v$/, ''); window.MYAV = MYAV;
    var tb = document.querySelector('.top .av');
    if (tb) { var old = tb.parentNode.querySelector('.topv'); if (old) old.remove();
      if (window.MYV) { var s = document.createElement('span'); s.className = 'topv'; s.innerHTML = TICK; s.setAttribute('aria-label', 'Verified account'); s.style.cssText = 'display:inline-block;width:18px;height:18px;margin-left:-14px;align-self:flex-end;position:relative;z-index:1;pointer-events:none'; tb.parentNode.insertBefore(s, tb.nextSibling); } } try { if (typeof applyAv === 'function') applyAv(); } catch (x) { } paintTop(); }
  function loadMine() { api('/api/avatar/me', {}).then(function (d) { setMine(d.av); }).catch(function () { }); }
  document.addEventListener('DOMContentLoaded', function () { setTimeout(loadMine, 900); });
  if (document.readyState !== 'loading') setTimeout(loadMine, 900);

  // profile screen: big picture with a "Change picture" panel
  function profileUi() {
    var box = document.getElementById('profile'); if (!box) return;
    var old = box.querySelector('.center .av'); if (!old) return;
    var wrap = old.parentNode; var op = box.querySelector('.avpick'); if (op) op.remove();
    wrap.innerHTML = window.avh(MYAV + (window.MYV ? '|v' : ''), window.CN, { size: 84, cls: 'avbig' + (window.MYAV ? '' : ' nopic') }) +
      "<div style='margin-top:10px'><button class='chip' data-avopen='1'>Change picture</button></div><div id='avpanel' hidden></div>";
  }
  var _dp = window.drawProfile;
  if (typeof _dp === 'function') window.drawProfile = function () { _dp(); profileUi(); };
  function panel() {
    var h = "<div class='lesson avedit'><b>Your picture</b><p class='mute' style='margin:4px 0 10px;font-size:13px'>Other students see it in Community and Work.</p>" +
      "<button class='btn' data-avup='1'>Upload a photo</button><input id='avfile' type='file' accept='image/*' hidden aria-label='Choose a photo'>" +
      "<p class='mute' style='margin:12px 0 6px;font-size:13px'>Or pick an avatar</p><div class='cm-avgrid'>";
    AVP.forEach(function (p, i) { h += "<button class='cm-avopt" + (MYAV === 'e:' + i ? ' on' : '') + "' data-avset='" + i + "' aria-label='Avatar " + (i + 1) + "' style='background:" + (p[3] ? p[1] : 'linear-gradient(135deg,' + p[1] + ',' + p[2] + ')') + "'>" + (p[3] ? "<img src='img/avatars/" + p[3] + ".svg' alt='' style='width:100%;height:100%;border-radius:50%'>" : p[0]) + "</button>"; });
    return h + "</div>" + (MYAV ? "<div style='height:10px'></div><button class='chip' data-avclear='1'>Remove my picture</button>" : '') + "</div>";
  }
  function afterAv(v) { setMine(v); profileUi(); var p = document.getElementById('avpanel'); if (p) { p.hidden = false; p.innerHTML = panel(); } }
  // crop to a square and shrink so uploads stay small
  function shrink(file, cb, fail) {
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var s = Math.min(img.naturalWidth, img.naturalHeight), c = document.createElement('canvas'); c.width = c.height = 256;
      c.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, 256, 256);
      URL.revokeObjectURL(url); cb(c.toDataURL('image/jpeg', .85).split(',')[1]);
    };
    img.onerror = function () { URL.revokeObjectURL(url); fail(); };
    img.src = url;
  }
  document.addEventListener('change', function (ev) {
    if (!ev.target || ev.target.id !== 'avfile' || !ev.target.files[0]) return;
    var f = ev.target.files[0]; ev.target.value = '';
    if (!/^image\//.test(f.type)) return toastMsg('Please choose a picture file.');
    toastMsg('Uploading...');
    shrink(f, function (b64) { api('/api/avatar/upload', { data: b64 }).then(function (d) { afterAv(d.av); toastMsg('Picture saved'); }).catch(function (x) { toastMsg(x.message); }); }, function () { toastMsg('That picture could not be opened. Try another one.'); });
  });

  /* ---------- voice notes ---------- */
  var REC = null, PL = null, URLS = {};
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  var ICON_PLAY = "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M8 5v14l11-7z'/></svg>", ICON_PAUSE = "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M7 5h4v14H7zM13 5h4v14h-4z'/></svg>";
  window.vnoteHtml = function (v) {
    return "<div class='cm-vnote'><button class='vplay' data-vplay='" + e(v.f) + "' aria-label='Play voice note, " + mmss(v.d) + "'>" + ICON_PLAY + "</button><div class='cm-vbar'><i></i></div><span class='vdur'>" + mmss(v.d) + "</span></div>";
  };
  window.pdfHtml = function (f, canDownload) {
    var kb = f.size / 1024, sz = kb >= 1024 ? (kb / 1024).toFixed(1) + ' MB' : Math.max(1, Math.round(kb)) + ' KB';
    return "<div class='pdfcard'><div class='pdfico' aria-hidden='true'>PDF</div><div class='pdfmeta'><b>" + e(f.name) + "</b><span>" + sz + "</span></div><button class='mini' data-vfile='" + e(f.f) + "' data-fname='" + e(f.name) + "'>Download</button></div>";
  };
  function fetchFile(file) {
    if (URLS[file]) return Promise.resolve(URLS[file]);
    return fetch('/api/class/file', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok() }, body: JSON.stringify({ id: window.CK, file: file }) })
      .then(function (r) {
        if (!r.ok) return r.json().then(function (j) { throw new Error(j.error || 'Could not load that file'); }, function () { throw new Error('Could not load that file'); });
        return r.blob();
      }).then(function (b) { return (URLS[file] = URL.createObjectURL(b)); });
  }
  function bars(id) { return document.querySelectorAll("[data-vplay='" + id + "']"); }
  function drawPlay() {
    document.querySelectorAll('[data-vplay]').forEach(function (b) {
      var on = PL && PL.id === b.dataset.vplay, bar = b.parentNode.querySelector('.cm-vbar i'), a = PL && PL.audio;
      b.classList.toggle('on', !!(on && a && !a.paused)); b.innerHTML = on && a && !a.paused ? ICON_PAUSE : ICON_PLAY;
      if (bar) bar.style.width = on && a && a.duration ? Math.min(100, a.currentTime / a.duration * 100) + '%' : '0%';
    });
  }
  function playNote(id) {
    if (PL && PL.id === id) { var a0 = PL.audio; if (a0.paused) a0.play().catch(function () { }); else a0.pause(); drawPlay(); return; }
    if (PL) { PL.audio.pause(); PL = null; drawPlay(); }
    bars(id).forEach(function (b) { b.classList.add('busy'); });
    fetchFile(id).then(function (url) {
      bars(id).forEach(function (b) { b.classList.remove('busy'); });
      var a = new Audio(url); PL = { id: id, audio: a };
      a.ontimeupdate = drawPlay; a.onpause = drawPlay; a.onplay = drawPlay; a.onended = function () { PL = null; drawPlay(); };
      var p = a.play(); if (p && p.catch) p.catch(function () { PL = null; drawPlay(); toastMsg('Tap play again to listen'); });   // some phones need a second tap
      drawPlay();
    }).catch(function (x) { bars(id).forEach(function (b) { b.classList.remove('busy'); }); toastMsg(x.message); });
  }
  function stopTracks() { if (REC && REC.stream) REC.stream.getTracks().forEach(function (t) { t.stop(); }); }
  function endRec(restore) {
    if (!REC) return; clearInterval(REC.timer); stopTracks();
    try { if (REC.mr && REC.mr.state !== 'inactive') { REC.mr.onstop = null; REC.mr.stop(); } } catch (x) { }
    var bar = document.getElementById('vrecbar'), keep = REC.saved; REC = null;
    if (restore && bar && bar.parentNode && keep) { bar.parentNode.innerHTML = keep.html; var t = document.getElementById('kin'); if (t) t.value = keep.val; }
  }
  function pickMime() {
    if (!window.MediaRecorder) return '';
    var L = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
    for (var i = 0; i < L.length; i++) { try { if (MediaRecorder.isTypeSupported(L[i])) return L[i]; } catch (x) { } }
    return '';
  }
  function startRec() {
    if (REC) return;
    var cin = document.querySelector('#cb2 .cin2'); if (!cin) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return toastMsg('Voice notes are not supported on this browser.');
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var cin2 = document.querySelector('#cb2 .cin2');
      if (!cin2 || REC) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      var mime = pickMime(), mr;
      try { mr = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 24000 } : { audioBitsPerSecond: 24000 }); } catch (x) { try { mr = new MediaRecorder(stream); } catch (y) { stream.getTracks().forEach(function (t) { t.stop(); }); return toastMsg('Voice notes are not supported on this browser.'); } }
      var t0 = Date.now(), chunks = [];
      REC = { mr: mr, stream: stream, chunks: chunks, t0: t0, saved: { html: cin2.innerHTML, val: (document.getElementById('kin') || {}).value || '' }, sending: false };
      mr.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
      cin2.innerHTML = "<div id='vrecbar' class='vrec' role='group' aria-label='Recording a voice note'><span class='vdot' aria-hidden='true'></span><b id='vtime' role='timer'>0:00</b><span class='mute vhint'>Recording</span><button class='chip' data-vcancel='1'>Cancel</button><button class='mini' data-vsend='1'>Send</button></div>";
      mr.start(500);
      REC.timer = setInterval(function () {
        var s = (Date.now() - t0) / 1000, tm = document.getElementById('vtime');
        if (!document.getElementById('vrecbar')) { endRec(false); return; }   // left the chat
        if (tm) tm.textContent = mmss(s);
        if (s >= 60 && REC && REC.mr.state === 'recording') { var h = document.querySelector('#vrecbar .vhint'); if (h) h.textContent = 'One minute is the limit'; REC.mr.stop(); }
      }, 250);
    }).catch(function () { toastMsg('Allow the microphone to record a voice note.'); });
  }
  function sendRec() {
    if (!REC || REC.sending) return; REC.sending = true;
    var r = REC, btn = document.querySelector('#vrecbar [data-vsend]'); if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
    function go() {
      var type = (r.mr.mimeType || 'audio/webm').split(';')[0], blob = new Blob(r.chunks, { type: type }), dur = Math.max(1, (Date.now() - r.t0) / 1000);
      if (blob.size < 800) { toastMsg('That was too short. Hold on a little longer.'); endRec(true); return; }
      var fr = new FileReader();
      fr.onload = function () {
        api('/api/class/msg', { id: window.CK, voice: String(fr.result).split(',')[1], dur: Math.min(r.stopAt ? (r.stopAt - r.t0) / 1000 : dur, 120) }).then(function () { endRec(true); if (typeof pollClassNow === 'function') pollClassNow(); }).catch(function (x) { toastMsg(x.message); endRec(true); });
      };
      fr.readAsDataURL(blob);
    }
    clearInterval(r.timer); r.stopAt = Date.now();
    if (r.mr.state === 'inactive') go(); else { r.mr.onstop = go; try { r.mr.stop(); } catch (x) { go(); } }
    stopTracks();
  }

  /* ---------- class board: PDFs ---------- */
  window.cmBoardPost = function (send) {
    var text = (document.getElementById('kpost') || {}).value || '', kind = (document.getElementById('kkind') || {}).value, due = (document.getElementById('kdue') || {}).value;
    var fin = document.getElementById('kpdf'), f = fin && fin.files && fin.files[0], btn = document.querySelector('[data-kpost]');
    if (!f) { send({ id: window.CK, text: text, kind: kind, due: due }, 'Posted'); return; }
    if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') return toastMsg('Please choose a PDF file.');
    if (f.size > 4000000) return toastMsg('That PDF is over 4 MB. Please choose a smaller one.');
    if (btn) { btn.disabled = true; btn.textContent = 'Uploading...'; }
    var fr = new FileReader();
    fr.onload = function () { send({ id: window.CK, text: text, kind: kind, due: due, pdf: { name: f.name, data: String(fr.result).split(',')[1] } }, 'Posted with your PDF'); };
    fr.onerror = function () { if (btn) { btn.disabled = false; btn.textContent = 'Post'; } toastMsg('That file could not be read.'); };
    fr.readAsDataURL(f);
  };
  function download(file, name, btn) {
    if (btn) { btn.disabled = true; btn.textContent = 'Getting it...'; }
    fetchFile(file).then(function (url) {
      var a = document.createElement('a'); a.href = url; a.download = name || 'notes.pdf'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    }).catch(function (x) { toastMsg(x.message); }).then(function () { if (btn) { btn.disabled = false; btn.textContent = 'Download'; } });
  }
  document.addEventListener('change', function (ev) {
    if (!ev.target || ev.target.id !== 'kpdf') return;
    var f = ev.target.files[0], n = document.getElementById('kpdfname');
    if (f && f.size > 4000000) { ev.target.value = ''; if (n) n.textContent = ''; return toastMsg('That PDF is over 4 MB. Please choose a smaller one.'); }
    if (n) n.textContent = f ? f.name : '';
  });

  /* ---------- clicks on the buttons drawn above ---------- */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('button'); if (!b) return; var d = b.dataset;
    if (d.vplay) return playNote(d.vplay);
    if (d.vfile) return download(d.vfile, d.fname, b);
    if (d.vmic !== undefined) return startRec();
    if (d.vcancel !== undefined) return endRec(true);
    if (d.vsend !== undefined) return sendRec();
    if (d.avopen !== undefined) { var p = document.getElementById('avpanel'); if (p) { p.hidden = !p.hidden; if (!p.hidden) p.innerHTML = panel(); } return; }
    if (d.avup !== undefined) { var fi = document.getElementById('avfile'); if (fi) fi.click(); return; }
    if (d.avset !== undefined) return void api('/api/avatar/set', { preset: +d.avset }).then(function (r) { afterAv(r.av); toastMsg('Avatar saved'); }).catch(function (x) { toastMsg(x.message); });
    if (d.avclear !== undefined) return void api('/api/avatar/clear', {}).then(function (r) { afterAv(r.av); toastMsg('Picture removed'); }).catch(function (x) { toastMsg(x.message); });
  });
  // after a chat box is redrawn, show which note is playing
  window.cmAfterPaint = function () { drawPlay(); };
  // leaving the class (or switching tabs) stops recording and playback
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (REC) endRec(true); if (PL) { PL.audio.pause(); drawPlay(); } } });
})();
