/* Tap the bot: it asks "Hey <name>, what's up?" in a small card beside it and starts listening by itself.
   The card only shows what the bot is saying right now. Talk to it with your voice; the keyboard button is a fallback.
   It reuses the same brain, quiz and voice as the full chat, which is still in the profile menu. */
(function () {
  var robot = $('robot'), wr = $('botwrap');
  if (!robot || !wr) return;
  var quietOpen = false, NICK = 'ova_nick', open = false, awaitName = false, gi = 0, rec = null, listening = false, pollT = 0, SRx = window.SpeechRecognition || window.webkitSpeechRecognition;

  var p = document.createElement('div');
  p.id = 'btalk'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Talk to learnOVA');
  p.innerHTML =
    '<div id="bt-slot" style="display:flex;flex-direction:column;min-height:0;flex:1 1 auto"></div>' +
    '<div class="bt-in" id="bt-in-row"><input id="bt-in" placeholder="Type here..." aria-label="Message to learnOVA" autocomplete="off" enterkeyhint="send"><button type="button" id="bt-go">Send</button></div>' +
    '<div class="bt-bar"><span class="bt-st" id="bt-st" role="status"></span>' +
    '<button type="button" id="bt-mic" aria-label="Talk to learnOVA"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>' +
    '<button type="button" id="bt-kb" aria-label="Type instead"><svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/></svg></button>' +
    '<button type="button" id="bt-x" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
  wr.appendChild(p);
  var inp = p.querySelector('#bt-in'), row = p.querySelector('#bt-in-row'), slot = p.querySelector('#bt-slot'),
    st = p.querySelector('#bt-st'), micB = p.querySelector('#bt-mic');

  function firstName() {
    var n = String(typeof CN !== 'undefined' ? CN || '' : '').trim().split(/\s+/)[0];
    if (n) return n;
    try { return (localStorage.getItem(NICK) || '').split(' ')[0]; } catch (e) { return ''; }
  }
  function greeting() {
    var n = firstName();
    if (!n) { awaitName = true; return 'Hey there! What’s your name?'; }
    awaitName = false;
    var G = ['Hey ' + n + ', what’s up?', 'Hi ' + n + '! What are you up to today?', 'Hey ' + n + '! What’s on your mind?'];
    return G[gi++ % G.length];
  }
  function status(t) { st.textContent = t || ''; }

  function place() {
    if (!open) return;
    var w = wr.clientWidth, h = wr.clientHeight, pw = Math.min(205, w - 16),
      rl = robot.offsetLeft, rt = robot.offsetTop, rw = robot.offsetWidth, rh = robot.offsetHeight, above = rt + rh / 2 > h / 2;
    p.style.width = pw + 'px';
    p.style.left = Math.max(8, Math.min(w - pw - 8, rl + rw / 2 - pw / 2)) + 'px';
    if (above) { p.style.top = 'auto'; p.style.bottom = (h - rt + 8) + 'px'; p.style.maxHeight = Math.max(100, Math.min(230, rt - 16)) + 'px'; }
    else { p.style.bottom = 'auto'; p.style.top = (rt + rh + 8) + 'px'; p.style.maxHeight = Math.max(100, Math.min(230, h - (rt + rh + 16))) + 'px'; }
    fit();
  }
  function fit() { // stay above the on-screen keyboard
    var vv = window.visualViewport; p.style.transform = '';
    if (!open || !vv) return;
    var r = p.getBoundingClientRect(), top = vv.offsetTop + 8, bot = vv.offsetTop + vv.height - 8, dy = 0;
    if (r.bottom > bot) dy = bot - r.bottom;
    if (r.top + dy < top) dy = top - r.top;
    if (dy) p.style.transform = 'translateY(' + dy + 'px)';
  }
  /* The card is glued to the bot: whatever moves the bot (dragging it, it flying or wandering, a song or dance, the window turning or
     resizing) moves the card with it, frame by frame, for as long as the card is open. */
  var trackId = 0, lastKey = '';
  function track() {
    trackId = 0;
    if (!open) return;
    var key = robot.offsetLeft + ',' + robot.offsetTop + ',' + robot.offsetWidth + ',' + robot.offsetHeight + ',' + wr.clientWidth + ',' + wr.clientHeight + ',' + p.offsetHeight;
    if (key !== lastKey) { place(); lastKey = robot.offsetLeft + ',' + robot.offsetTop + ',' + robot.offsetWidth + ',' + robot.offsetHeight + ',' + wr.clientWidth + ',' + wr.clientHeight + ',' + p.offsetHeight; }
    trackId = requestAnimationFrame(track);
  }
  function startTrack() { lastKey = ''; if (!trackId) trackId = requestAnimationFrame(track); }
  function stopTrack() { if (trackId) cancelAnimationFrame(trackId); trackId = 0; }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && open) { place(); startTrack(); } });
  window.addEventListener('orientationchange', function () { setTimeout(place, 120); });
  // the speech bubble ("Welcome to learnOVA, tap me to chat") also stays with the bot while it is showing
  var rb = $('rbub');
  (function followBubble() {
    if (rb && rb.style.display === 'block' && !open) {
      var w = wr.clientWidth, y = robot.offsetTop;
      rb.style.left = Math.max(0, Math.min(w - 190, robot.offsetLeft - 60)) + 'px';
      rb.style.top = (y > 120 ? y - 70 : y + 92) + 'px';
      requestAnimationFrame(followBubble);
    } else setTimeout(followBubble, 200);
  })();
  if (window.visualViewport) { visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); }
  window.addEventListener('resize', place);

  // only the bot's latest message stays in the card
  var box = $('cmsgs');
  new MutationObserver(function (muts) {
    if (!open) return;
    var newBot = muts.some(function (m) { return Array.prototype.some.call(m.addedNodes, function (n) { return n.classList && n.classList.contains('bot'); }); });
    var k = box.children, last = null, i;
    for (i = k.length - 1; i >= 0; i--) if (k[i].classList.contains('bot')) { last = k[i]; break; }
    for (i = k.length - 1; i >= 0; i--) if (k[i] !== last) box.removeChild(k[i]);
    place();
    if (newBot && last && !last.querySelector('.cq') && !quietOpen) listenSoon();
  }).observe(box, { childList: true });

  /* ---- listening ---- */
  function stopListen() {
    clearTimeout(pollT);
    if (rec) { var r = rec; rec = null; r.onend = r.onerror = r.onresult = null; try { r.abort(); } catch (e) { } }
    listening = false; micB.classList.remove('on');
  }
  function listen() {
    if (!open || listening) return;
    if (window.ovaShowBusy && window.ovaShowBusy()) { clearTimeout(pollT); pollT = setTimeout(listenSoon, 800); return; }   // do not hear the bot's own show
    if (!SRx) { status('This browser cannot hear you. Open learnOVA in Chrome, or tap the keyboard.'); return; }
    stopListen();
    var r = new SRx(), got = false; rec = r; r.lang = 'en-US'; r.interimResults = true; var heard = '';
    r.onresult = function (e) {
      var x = e.results[e.results.length - 1]; heard = x[0].transcript;
      if (x.isFinal) { got = true; submit(heard); } else status(heard);
    };
    r.onerror = function (e) {
      var err = e && e.error;
      if (err === 'no-speech' || err === 'aborted') status('Tap the mic to talk');
      else status(window.micWhy ? micWhy(err) : 'Could not hear you. Tap the mic.');   // stay on voice: no keyboard unless asked
    };
    r.onend = function () {
      if (rec !== r) return;
      rec = null; listening = false; micB.classList.remove('on');
      if (got) return;
      if (heard) submit(heard); else if (st.textContent === 'Listening...') status('I did not hear anything. Tap the mic to talk.');
    };
    try { r.start(); listening = true; micB.classList.add('on'); status('Listening...'); } catch (x) { rec = null; status('Tap the mic to talk'); }
  }
  // wait until the bot has finished speaking so it does not hear itself
  function listenSoon() {
    clearTimeout(pollT);
    if (!open || p.querySelector('.bt-in.on') && document.activeElement === inp) return;
    var t0 = Date.now(), len = (box.textContent || '').length;
    status('');
    (function poll() {
      if (!open) return;
      var speaking = false;
      try { speaking = !!(window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)); } catch (e) { }
      var spokenByVisual = (typeof VOICE !== 'undefined' && !VOICE) && Date.now() - t0 < Math.min(5000, Math.max(1200, len * 55));
      if ((speaking || spokenByVisual || Date.now() - t0 < 500) && Date.now() - t0 < Math.min(20000, 2500 + len * 90)) { pollT = setTimeout(poll, 150); return; }
      if (speaking) { try { speechSynthesis.cancel(); } catch (e) { } }
      pollT = setTimeout(listen, 250);
    })();
  }

  function showTyping(on) {
    row.classList.toggle('on', on);
    if (on) { stopListen(); clearTimeout(pollT); inp.focus({ preventScroll: true }); status(''); }
    place();
  }

  /* ---- open / close ---- */
  function openMini(quiet) {
    if (open) return;
    quietOpen = !!quiet;                                   // quiet: the caller speaks first (e.g. the "any questions?" check-in), so no greeting and no microphone
    var l = robot.offsetLeft, t = robot.offsetTop, tr = robot.style.transition;
    robot.classList.remove('go'); robot.style.transition = 'none'; robot.style.left = l + 'px'; robot.style.top = t + 'px'; robot.offsetWidth; robot.style.transition = tr;
    open = true; chatOpen = true;
    document.body.classList.add('bot-talk-open');
    box.innerHTML = ''; slot.appendChild(box);
    row.classList.remove('on'); status('');
    p.classList.add('on'); place(); setTimeout(place, 90); startTrack();
    if (quiet) { try { wake(); } catch (e) { } robo('wave'); return; }
    var g = greeting(), ci = null;
    if (!awaitName && window.ovaCheckin) { ci = window.ovaCheckin(); if (ci) g = 'Hi ' + firstName() + '! ' + ci.text; }
    say('bot', g); speak(g); robo('wave');
    if (ci && window.ovaAttach) window.ovaAttach(ci.chips);
  }
  /* for other scripts: talk in the small card beside the bot instead of the full-screen chat */
  window.ovaOpenMini = function (quiet) { if (!open) openMini(quiet); return open; };
  window.ovaFocusMini = function () { if (open) listenSoon(); return open; };   // wait for a spoken answer, not the keyboard
  function closeMini() {
    if (!open) return;
    open = false; chatOpen = false; stopTrack();
    stopListen();
    p.classList.remove('on'); p.style.transform = ''; row.classList.remove('on');
    document.body.classList.remove('bot-talk-open');
    box.innerHTML = '';
    var chat = $('chat'); if (chat) chat.insertBefore(box, $('cchips'));
    try { stopSpeak(); } catch (e) { }
    try { keepBotOnScreen(); } catch (e) { }
  }

  function cleanName(v) {
    var s = v.trim().replace(/^(hey|hi|hello|yo)[,!\s]+/i, '');
    var m = /^(i am|i'm|im|my name is|my name's|this is|call me|it's|its|name's|they call me)\s+/i, had = m.test(s);
    s = s.replace(m, '').replace(/[^\p{L}\p{M}' -]/gu, ' ').replace(/\s+/g, ' ').trim();
    var w = s.split(' ').filter(Boolean);
    if (!w.length || (!had && /^(what|how|why|who|when|where|can|could|is|are|do|does|tell|teach|help|explain|show|i)\b/i.test(s)) || (!had && w.length > 3) || w.length > 4) return '';
    s = w.slice(0, 2).join(' ').slice(0, 24);
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function submit(v) {
    v = String(v || '').trim(); if (!v) return;
    quietOpen = false;
    inp.value = ''; stopListen(); status('');
    if (awaitName) {
      awaitName = false;
      var n = cleanName(v);
      if (n) {
        try { localStorage.setItem(NICK, n); } catch (e) { }
        setTimeout(function () { var r = 'Nice to meet you, ' + n.split(' ')[0] + '! So, what’s up?'; say('bot', r); speak(r); robo('cheer'); }, 400);
        return;
      }
    }
    ask(v);
  }

  p.querySelector('#bt-go').onclick = function () { submit(inp.value); };
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(inp.value); } });
  p.querySelector('#bt-x').onclick = function () { closeMini(); robot.focus({ preventScroll: true }); };
  p.querySelector('#bt-kb').onclick = function () { showTyping(!row.classList.contains('on')); if (!row.classList.contains('on')) listenSoon(); };
  micB.onclick = function () { if (listening) { stopListen(); status('Tap the mic to talk'); } else { try { stopSpeak(); } catch (e) { } clearTimeout(pollT); listen(); } };

  document.addEventListener('ova:thinking', function () { if (open) { stopListen(); clearTimeout(pollT); status('Thinking...'); } });
  document.addEventListener('ova:thinking-long', function () { if (open) status('Thinking it through...'); });

  var baseToggle = toggleChat;
  toggleChat = function (o) { if (open) closeMini(); baseToggle(o); };

  robot.onclick = function () {
    if (dragged) return;
    wake(); tapN++; clearTimeout(tapT);
    tapT = setTimeout(function () {
      var n = tapN; tapN = 0;
      if (n === 1) { open ? closeMini() : openMini(); }
      else if (n === 2) { if (open) closeMini(); robo('cheer'); bubble('Hehe! Tap me three times for a surprise.', 4000); if (window.ovaShow) window.ovaShow.giggle(); }
      else { if (open) closeMini(); hearts(); robo('cheer'); bubble('Aww, thank you! You are doing great.', 4500); }
    }, 260);
  };
  robot.setAttribute('aria-label', 'Talk to learnOVA, your study buddy');
})();
