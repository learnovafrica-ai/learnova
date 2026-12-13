/* learnOVA show: the bot sings, dances, laughs and tells jokes with comic timing.
   Say (or type) things like: "sing", "sing happy birthday", "dance", "party", "beatbox", "laugh", "tell me a joke",
   "joke about math", "knock knock", "riddle", "another", "stop".
   Everything is made in the browser: no audio files. The singing voice is a small formant synthesiser (a robot choir),
   the drums, bass and laughs are synthesised too, and the bot's body moves with the music (see bot-show.css).
   Sound follows the bot's voice switch: with voice off, the bot still performs but silently (lyrics are on screen). */
(function () {
  var robot = document.getElementById('robot'), wr = document.getElementById('botwrap');
  if (!robot || !wr || typeof ask !== 'function' || typeof say !== 'function' || typeof speak !== 'function') return;

  var TOK = 0, timers = [], cur = null, busyUntil = 0, lastKind = '', lastAt = 0, lastCombo = false, lastSong = '', ko = null, rid = null, jk = null, keepT = 0;

  function mark(k) { lastKind = k; lastAt = Date.now(); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function words(t) { return t ? t.split(' ').length : 0; }
  function norm(s) { return String(s || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  // timers that are cancelled when a new request comes in or the show is stopped
  function later(ms, fn) { var tk = TOK, id = setTimeout(function () { if (tk === TOK) fn(); }, Math.max(0, ms)); timers.push(id); return id; }
  function firstName() {
    var n = '';
    try { n = String(typeof CN !== 'undefined' ? CN || '' : '').trim().split(/\s+/)[0]; } catch (e) { }
    if (!n) { try { n = (localStorage.getItem('ova_nick') || '').split(' ')[0]; } catch (e) { } }
    return String(n || '').replace(/[^\p{L}'-]/gu, '').slice(0, 14);
  }
  function voiceOn() { try { return typeof VOICE === 'undefined' || !!VOICE; } catch (e) { return true; } }
  function usesSpeech() { return voiceOn() && !!(window.speechSynthesis && window.SpeechSynthesisUtterance); }
  function clearChips() { var c = document.querySelectorAll('#cmsgs .cf'); for (var i = 0; i < c.length; i++) c[i].remove(); }
  function chips(list) {
    try { if (window.ovaAttach) window.ovaAttach(list.map(function (l) { return [l[0], function () { ask(l[1]); }]; })); } catch (e) { }
  }
  function sayBot(t) { say('bot', t); speak(t); }
  // run cb once the bot has finished saying text (speech, or a reading-time estimate when voice is off)
  function afterSpeech(text, cb, extra) {
    var t0 = Date.now(), est = Math.min(5000, Math.max(1200, String(text).length * 55));
    if (!usesSpeech()) { later(est + (extra || 0), cb); return; }
    (function poll() {
      var el = Date.now() - t0, sp = false;
      try { sp = speechSynthesis.speaking || speechSynthesis.pending; } catch (e) { }
      if ((el < 700 || sp) && el < 20000) { later(120, poll); return; }
      later(extra || 0, cb);
    })();
  }

  /* ================= sound engine ================= */
  var AC = null, MASTER = null, NB = null, buses = [];
  function ac() {
    if (AC) return AC;
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try {
      AC = new C();
      var comp = AC.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .18;
      MASTER = AC.createGain(); MASTER.gain.value = .9; MASTER.connect(comp); comp.connect(AC.destination);
    } catch (e) { AC = null; }
    return AC;
  }
  function unlock() { var a = ac(); if (a && a.state !== 'running') { try { var p = a.resume(); if (p && p.catch) p.catch(function () { }); } catch (e) { } } }
  ['pointerdown', 'touchend', 'keydown', 'click'].forEach(function (ev) { document.addEventListener(ev, unlock, { passive: true }); });
  function canSound() { var a = ac(); return !!(a && voiceOn() && a.state === 'running'); }
  function newBus() { var g = AC.createGain(); g.gain.value = 1; g.connect(MASTER); var b = { g: g, dead: false }; buses.push(b); return b; }
  function killBus(b) {
    if (!b || b.dead) return; b.dead = true;
    try { b.g.gain.cancelScheduledValues(AC.currentTime); b.g.gain.setTargetAtTime(0, AC.currentTime, .03); } catch (e) { }
    setTimeout(function () { try { b.g.disconnect(); } catch (e) { } }, 400);
    var i = buses.indexOf(b); if (i > -1) buses.splice(i, 1);
  }
  function killAll() { buses.slice().forEach(killBus); }
  // short sound effect on its own bus; fn(bus, startTime) returns its length in seconds
  function sfx(fn) {
    if (!canSound()) return 0;
    var b = newBus(), d = 1;
    try { d = fn(b, AC.currentTime + .03) || 1; } catch (e) { }
    setTimeout(function () { killBus(b); }, d * 1000 + 700);
    return d;
  }

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  var NN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(n) { var m = /^([A-G])([#b]?)(-?\d)$/.exec(n); return m ? 12 * (+m[3] + 1) + NN[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) : 60; }

  // vowel formants (Hz): a, e, i, o, u
  var FORM = { a: [800, 1150, 2900], e: [560, 1750, 2550], i: [290, 2250, 2950], o: [510, 880, 2450], u: [320, 880, 2250] };
  // the singing voice: two detuned saws with vibrato, shaped by three band-pass "formant" filters
  function voice(bus, t, dur, f, vow, vol, glideTo) {
    var a = AC, F = FORM[vow] || FORM.a, src = a.createGain(), env = a.createGain(), lfo = a.createOscillator(), lg = a.createGain(), o = [];
    for (var k = 0; k < 2; k++) {
      var s = a.createOscillator(); s.type = 'sawtooth'; s.detune.value = k ? 7 : -7;
      s.frequency.setValueAtTime(f, t); if (glideTo) s.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
      lg.connect(s.frequency); s.connect(src); o.push(s);
    }
    lfo.frequency.value = 5.3; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .013, t + Math.min(.3, dur * .7)); lfo.connect(lg);
    [[F[0], 1, 6], [F[1], .55, 9], [F[2], .25, 12]].forEach(function (x) {
      var bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = x[0]; bp.Q.value = x[2];
      var g = a.createGain(); g.gain.value = x[1] * 5; src.connect(bp); bp.connect(g); g.connect(env);
    });
    var A = Math.min(.04, dur * .3), R = Math.min(.09, dur * .35);
    env.gain.setValueAtTime(.0001, t); env.gain.linearRampToValueAtTime(vol, t + A); env.gain.setValueAtTime(vol, Math.max(t + A, t + dur - R)); env.gain.linearRampToValueAtTime(.0001, t + dur);
    env.connect(bus.g);
    o.forEach(function (s) { s.start(t); s.stop(t + dur + .05); }); lfo.start(t); lfo.stop(t + dur + .05);
  }
  function noiseBuf() {
    if (NB && NB.sampleRate === AC.sampleRate) return NB;
    var n = AC.sampleRate, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return (NB = b);
  }
  function noise(bus, t, dur, type, f, q, vol) {
    var a = AC, s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf(); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q || .7;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(bus.g); s.start(t, Math.random() * .5); s.stop(t + dur + .03);
  }
  function tone(bus, t, f, dur, type, vol, f2) {
    var a = AC, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur * .7);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(bus.g); o.start(t); o.stop(t + dur + .03);
  }
  function kick(b, t, v) { tone(b, t, 150, .3, 'sine', v, 42); }
  function snare(b, t, v) { noise(b, t, .17, 'bandpass', 1900, .8, v * .8); tone(b, t, 210, .1, 'triangle', v * .5, 120); }
  function hat(b, t, v, open) { noise(b, t, open ? .2 : .045, 'highpass', 7500, .7, v); }
  function crash(b, t, v) { noise(b, t, .95, 'highpass', 5200, .5, v); }
  function pluck(b, t, f, dur, vol, type) {
    var a = AC, o = a.createOscillator(), lp = a.createBiquadFilter(), g = a.createGain();
    o.type = type || 'square'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.setValueAtTime(3600, t); lp.frequency.exponentialRampToValueAtTime(500, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(lp); lp.connect(g); g.connect(b.g); o.start(t); o.stop(t + dur + .03);
  }
  function bassNote(b, t, f, dur, vol) {
    var a = AC, o = a.createOscillator(), lp = a.createBiquadFilter(), g = a.createGain();
    o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 520;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(lp); lp.connect(g); g.connect(b.g); o.start(t); o.stop(t + dur + .03);
  }
  // "ba-dum-tss"
  function rimshot(b, t) { snare(b, t, .5); kick(b, t + .16, .75); crash(b, t + .34, .3); return 1.4; }
  // sad trombone: wah, wah, wah, waaaah
  function wah(b, t) {
    var a = AC, N = [[233, .36], [220, .36], [208, .36], [196, 1.1]], x = t + .05;
    N.forEach(function (n, i) {
      var o = a.createOscillator(), lp = a.createBiquadFilter(), g = a.createGain(), last = i === 3, d = n[1];
      o.type = 'sawtooth'; o.frequency.setValueAtTime(n[0], x); if (last) o.frequency.exponentialRampToValueAtTime(140, x + d);
      lp.type = 'lowpass'; lp.Q.value = 3; lp.frequency.setValueAtTime(350, x); lp.frequency.linearRampToValueAtTime(1400, x + d * .35); lp.frequency.linearRampToValueAtTime(420, x + d);
      g.gain.setValueAtTime(.0001, x); g.gain.linearRampToValueAtTime(.38, x + .04); g.gain.setValueAtTime(.38, x + d - .06); g.gain.linearRampToValueAtTime(.0001, x + d);
      o.connect(lp); lp.connect(g); g.connect(b.g); o.start(x); o.stop(x + d + .05); x += d + .02;
    });
    return x - t;
  }
  function fanfare(b, t) {
    [72, 76, 79, 84, 79, 84].forEach(function (m, i) { pluck(b, t + i * .09, mtof(m), .5, .22, 'triangle'); });
    crash(b, t + .54, .22); return 1.4;
  }
  // robot laugh. level 1 giggle, 2 chuckle, 3 big laugh. Returns its length in seconds.
  function ha(b, t, f) { noise(b, t, .05, 'bandpass', 1400, 1, .22); voice(b, t + .02, .12, f, 'a', .5, f * .82); }
  function hee(b, t, f) { noise(b, t, .03, 'bandpass', 3000, 1, .1); voice(b, t + .01, .08, f, 'i', .4, f * 1.06); }
  function laughSound(b, t, level) {
    var x = t, i;
    if (level <= 1) { for (i = 0; i < 4; i++) { hee(b, x, 500 + i * 40); x += .1; } return x - t + .1; }
    if (level === 2) { for (i = 0; i < 5; i++) { ha(b, x, 300 - i * 10); x += .17; } hee(b, x, 520); return x - t + .3; }
    for (i = 0; i < 8; i++) { ha(b, x, 330 - i * 12 + Math.random() * 10); x += .2 - i * .008; }
    x += .08;
    for (i = 0; i < 5; i++) { hee(b, x, 500 + i * 30); x += .1; }
    noise(b, x + .05, .14, 'bandpass', 380, 3, .5); tone(b, x + .05, 120, .12, 'square', .1, 70); x += .3;   // snort
    voice(b, x, .5, 300, 'a', .45, 160); x += .6;
    return x - t;
  }

  /* ---------- songs: "syllable/note/beats", a trailing "-" joins a syllable to the next, _/R/n is a rest ---------- */
  var SONGS = {
    learn: {
      title: 'The Learning Song', bpm: 108, lines: [
        'Learn/E4/1 a/G4/.5 lit-/G4/.5 tle/A4/1 ev-/G4/.5 ery/E4/.5 day,/D4/2 _/R/2',
        'Ask/E4/1 a/G4/.5 ques-/G4/.5 tion,/A4/1 find/G4/1 the/E4/1 way!/C4/3',
        'Ev-/A4/.5 ery/A4/.5 les-/C5/1 son/A4/1 makes/G4/1 you/A4/1 strong,/F4/3',
        'Keep/G4/1 on/G4/.5 go-/A4/.5 ing,/B4/1 sing/A4/1 a-/G4/1 long!/C5/3',
        'La/C5/1 la/C5/1 la/B4/1 learn-/A4/1 O-/G4/1 VA!/E4/2 _/R/1',
        'La/C5/1 la/C5/1 la/B4/1 you\'re/A4/1 a/G4/1 star!/C5/3'],
      bass: ['C3', 'G2', 'F2', 'C3', 'A2', 'F2', 'G2', 'C3', 'C3', 'F2', 'C3', 'C3']
    },
    boogie: {
      title: 'Robot Boogie', bpm: 120, lines: [
        'Beep/G4/.5 boop/B4/.5 beep/D5/1 I/B4/.5 am/A4/.5 a/G4/1 bot,/A4/2 _/R/2',
        'Danc-/G4/.5 ing/B4/.5 is/D5/1 the/B4/.5 thing/A4/.5 I\'ve/G4/1 got!/G4/3 _/R/1',
        'Wig-/E5/.5 gle/E5/.5 left/D5/1 and/C5/.5 wig-/C5/.5 gle/B4/.5 right,/A4/2 _/R/2.5',
        'Ro-/D5/.5 bots/D5/.5 boo-/E5/1 gie/D5/.5 all/B4/.5 night/A4/1 long!/G4/3 _/R/1',
        'Beep/G4/.5 boop/B4/.5 beep/D5/1 I/B4/.5 am/A4/.5 a/G4/1 bot,/A4/2 _/R/2',
        'Danc-/G4/.5 ing/B4/.5 is/D5/1 the/B4/.5 thing/A4/.5 I\'ve/G4/1 got!/G4/3 _/R/1',
        'Beep/G4/1 beep/B4/1 hoo-/D5/1 ray!/G5/1'],
      bass: ['G2', 'G2', 'C3', 'G2', 'D3', 'C3', 'G2', 'G2', 'G2', 'G2', 'C3', 'G2', 'G2']
    },
    twinkle: {
      title: 'Twinkle, Twinkle, Little Star', bpm: 100, lines: [
        'Twin-/C4/1 kle,/C4/1 twin-/G4/1 kle,/G4/1 lit-/A4/1 tle/A4/1 star,/G4/2',
        'How/F4/1 I/F4/1 won-/E4/1 der/E4/1 what/D4/1 you/D4/1 are!/C4/2',
        'Up/G4/1 a-/G4/1 bove/F4/1 the/F4/1 world/E4/1 so/E4/1 high,/D4/2',
        'Like/G4/1 a/G4/1 dia-/F4/1 mond/F4/1 in/E4/1 the/E4/1 sky./D4/2',
        'Twin-/C4/1 kle,/C4/1 twin-/G4/1 kle,/G4/1 lit-/A4/1 tle/A4/1 star,/G4/2',
        'How/F4/1 I/F4/1 won-/E4/1 der/E4/1 what/D4/1 you/D4/1 are!/C4/2'],
      bass: ['C3', 'C3', 'C3', 'G2', 'C3', 'G2', 'C3', 'G2', 'C3', 'C3', 'C3', 'C3']
    },
    birthday: {
      title: 'Happy Birthday', bpm: 100, lines: [
        'Hap-/G4/.75 py/G4/.25 birth-/A4/1 day/G4/1 to/C5/1 you,/B4/2 _/R/2',
        'Hap-/G4/.75 py/G4/.25 birth-/A4/1 day/G4/1 to/D5/1 you,/C5/2 _/R/2',
        'Hap-/G4/.75 py/G4/.25 birth-/G5/1 day/E5/1 dear/C5/1 @NAME/B4/1 @CONT/A4/2 _/R/1',
        'Hap-/F5/.75 py/F5/.25 birth-/E5/1 day/C5/1 to/D5/1 you!/C5/3 _/R/1'],
      bass: ['C3', 'C3', 'G2', 'C3', 'C3', 'C3', 'F2', 'C3']
    }
  };
  var OVR = { learn: 'e', birth: 'e', world: 'e', star: 'a', are: 'a', you: 'u', 'you\'re': 'u', day: 'e', way: 'e', ray: 'e', high: 'a', sky: 'a', night: 'a', right: 'a', i: 'a', my: 'a', bot: 'o', got: 'o', long: 'o', strong: 'o', boop: 'u', hoo: 'u', beep: 'i', dear: 'i', dia: 'a', mond: 'a', va: 'a', o: 'o', la: 'a', 'i\'ve': 'a', all: 'o', thing: 'i', ing: 'i', ery: 'e', kle: 'e', tle: 'e', gle: 'e', gie: 'i', ques: 'e', tion: 'e', les: 'e', son: 'o', hap: 'a', py: 'i', twin: 'i', lit: 'i', wig: 'i', left: 'e', danc: 'a', ro: 'o', bots: 'o', boo: 'u', up: 'a', bove: 'o', world: 'e', like: 'a', in: 'i', the: 'e', a: 'a', and: 'a', is: 'i', on: 'o', go: 'o', keep: 'i', sing: 'i', find: 'a', ask: 'a', makes: 'e', ev: 'e', how: 'a', won: 'a', der: 'e', what: 'a', word: 'e' };
  function vowelOf(s, prev) {
    var w = String(s).toLowerCase().replace(/[^a-z']/g, '');
    if (!w) return prev || 'a';
    if (OVR[w]) return OVR[w];
    w = w.replace(/'/g, '');
    if (/ee|ea|ie|ey/.test(w)) return 'i';
    if (/oo|ou|ew|ue|u/.test(w)) return 'u';
    if (/ay|ai/.test(w)) return 'e';
    if (/igh|[^aeiou]y$/.test(w)) return /^(sk|m|wh|fl|tr|cr|dr|fr|pl|sl|sp|st|b|c|d|f|g|h|j|k|l|n|p|r|s|t|v|z)y$/.test(w) && w.length <= 3 ? 'a' : 'i';
    if (/o/.test(w)) return 'o';
    if (/a/.test(w)) return 'a';
    if (/e/.test(w)) return 'e';
    if (/i/.test(w)) return 'i';
    return 'a';
  }
  // turn the song text into lines of syllables with start beats
  function parseSong(song, name) {
    var b = 0, lines = [], evs = [], nm = name || 'friend', nameVow = vowelOf(String(nm).replace(/[^a-z]/gi, '').replace(/^.*?([aeiouy])[^aeiouy]*$/i, '$1'));
    song.lines.forEach(function (ln) {
      var L = { syl: [] };
      ln.split(' ').forEach(function (tok) {
        var p = tok.split('/'), txt = p[0], n = p[1], d = parseFloat(p[2]);
        if (n === 'R') { b += d; return; }
        if (txt === '@NAME') txt = nm; else if (txt === '@CONT') txt = '';
        var join = /-$/.test(txt); txt = txt.replace(/-$/, '');
        var prevV = L.syl.length ? L.syl[L.syl.length - 1].v : null;
        var v = p[0] === '@NAME' || p[0] === '@CONT' ? nameVow : vowelOf(txt, prevV);
        var s = { txt: txt, join: join, b: b, d: d, m: midi(n), v: v, li: lines.length, si: L.syl.length };
        L.syl.push(s); evs.push(s); b += d;
      });
      lines.push(L);
    });
    return { lines: lines, evs: evs, beats: b };
  }

  /* ================= stage (title, lyrics, stop button) ================= */
  var stage = document.createElement('div');
  stage.id = 'ova-stage'; stage.setAttribute('role', 'region'); stage.setAttribute('aria-label', 'learnOVA is performing');
  stage.innerHTML = '<div class="os-top"><span class="os-ico" aria-hidden="true">♪</span><b class="os-title"></b><button type="button" class="os-x">Stop</button></div>' +
    '<div class="os-l os-cur"></div><div class="os-l os-nxt"></div><div class="os-hint"></div>';
  wr.appendChild(stage);
  var sTitle = stage.querySelector('.os-title'), sCur = stage.querySelector('.os-cur'), sNxt = stage.querySelector('.os-nxt'), sHint = stage.querySelector('.os-hint'), sIco = stage.querySelector('.os-ico');
  stage.querySelector('.os-x').onclick = function () { endNow('Okay, okay! Show over.'); };

  function lineEl(L) {
    var f = document.createDocumentFragment();
    L.syl.forEach(function (s) { var sp = document.createElement('span'); sp.textContent = s.txt + (s.join ? '' : ' '); s.el = sp; f.appendChild(sp); });
    return f;
  }
  function showLine(lines, i) {
    sCur.textContent = ''; sNxt.textContent = '';
    if (lines[i]) sCur.appendChild(lineEl(lines[i]));
    if (lines[i + 1]) sNxt.appendChild(lineEl(lines[i + 1]));
  }

  /* ================= bot body: position, floating bits ================= */
  function floatBit(txt, cls) {
    var b = document.createElement('span'); b.className = 'ova-fx ' + (cls || ''); b.textContent = txt;
    b.style.left = (robot.offsetLeft + robot.offsetWidth / 2 - 8 + (Math.random() * 80 - 40)) + 'px'; b.style.top = (robot.offsetTop + 4) + 'px';
    wr.appendChild(b); setTimeout(function () { b.remove(); }, 1900);
  }
  var MOVES = [['m1', 'The Bounce'], ['m2', 'The Wobble'], ['m4', 'The Robot'], ['m3', 'The Spinner'], ['m5', 'Disco Fever'], ['m6', 'The Sprinkler'], ['m1', 'The Bounce'], ['m4', 'The Robot'], ['m5', 'Disco Fever'], ['m3', 'The Spinner'], ['m6', 'The Sprinkler'], ['m2', 'The Wobble']];
  var ALLM = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7'];
  function setMove(c) { ALLM.forEach(function (x) { robot.classList.remove(x); }); if (c) robot.classList.add(c); }
  function ovaEl() { return robot.querySelector('.ova'); }
  function setLean(v, hr) { var o = ovaEl(); if (o) { o.style.setProperty('--lean', v); o.style.setProperty('--hr', hr); } }
  function resetLean() { var o = ovaEl(); if (o) { o.style.removeProperty('--lean'); o.style.removeProperty('--hr'); } }

  // glide to the middle of the screen (unless the chat card is open, then perform where the bot is)
  function toStage(done) {
    var moved = false;
    try {
      if (!window.chatOpen && wr.offsetWidth > 0) {
        var w = wr.clientWidth, h = wr.clientHeight;
        cur.saved = { l: robot.style.left, t: robot.style.top };
        robot.classList.add('stage-move', 'go', 'big');
        robot.style.left = Math.max(0, (w - robot.offsetWidth) / 2) + 'px';
        robot.style.top = Math.max(110, Math.min(h - robot.offsetHeight - 120, h * .5 - robot.offsetHeight / 2)) + 'px';
        moved = true;
      }
    } catch (e) { }
    later(moved ? 1050 : 0, function () { robot.classList.remove('go'); done(); });
  }
  function fromStage(saved) {
    if (!saved) { robot.classList.remove('big', 'stage-move', 'go'); return; }
    if (!window.chatOpen) {
      robot.classList.add('go'); robot.style.left = saved.l; robot.style.top = saved.t;
      setTimeout(function () { robot.classList.remove('go', 'stage-move', 'big'); }, 1150);
    } else robot.classList.remove('go', 'stage-move', 'big');
  }

  /* ================= start / stop a performance ================= */
  function begin(kind, title, icon, go) {
    stopAll();
    cur = { kind: kind, bus: null, saved: null };
    mark(kind === 'combo' ? 'song' : kind);
    try { wake(); } catch (e) { }
    try { stopSpeak(); } catch (e) { }
    sTitle.textContent = title; sIco.textContent = icon || '♪'; sCur.textContent = ''; sNxt.textContent = '';
    sHint.textContent = voiceOn() ? '' : 'Voice is off, so I am performing in silence. Turn voice on in the chat to hear me.';
    stage.classList.add('on'); robot.classList.add('show');
    var me = cur; me.sound = canSound();
    if (voiceOn() && !me.sound) sHint.textContent = 'Sound is blocked. Tap anywhere on the page once, then ask me again.';
    keepT = setInterval(function () { window.hold = Date.now() + 3000; try { wake(); } catch (e) { } }, 2000);
    window.hold = Date.now() + 3000;
    toStage(function () { if (cur === me) go(me); });
  }
  function stopAll() {
    TOK++; timers.forEach(clearTimeout); timers = []; killAll(); clearInterval(keepT); keepT = 0;
    var c = cur; cur = null; jk = null; busyUntil = 0;
    robot.classList.remove('show', 'dance', 'sing', 'mopen', 'laugh', 'beatbox'); setMove(null); resetLean();
    robot.style.removeProperty('--beat');
    stage.classList.remove('on'); sCur.textContent = ''; sNxt.textContent = '';
    if (c) fromStage(c.saved);
  }
  // end the show now, with one line from the bot
  function endNow(line) {
    stopAll();
    if (line) { sayBot(line); chips(CHIPS.stop); }
  }
  // normal ending: pose, line, buttons
  function finish(kind, line, pose) {
    var me = cur; if (!me) return;
    if (pose !== false) { robo('cheer'); sfx(fanfare); }
    later(900, function () {
      stopAll(); sayBot(line); chips(CHIPS[kind] || CHIPS.joke);
    });
  }
  var CHIPS = {
    joke: [['Another one', 'another'], ['Knock knock', 'tell me a knock knock joke'], ['Sing me a song', 'sing me a song']],
    knock: [['Another one', 'another'], ['Tell me a joke', 'tell me a joke'], ['Dance for me', 'dance']],
    riddle: [['Another riddle', 'another'], ['Tell me a joke', 'tell me a joke']],
    song: [['Sing another', 'another'], ['Dance for me', 'dance'], ['Tell me a joke', 'tell me a joke']],
    dance: [['Dance again', 'another'], ['Sing me a song', 'sing me a song'], ['Tell me a joke', 'tell me a joke']],
    beat: [['Again', 'another'], ['Dance for me', 'dance'], ['Sing me a song', 'sing me a song']],
    laugh: [['Tell me a joke', 'tell me a joke'], ['Dance for me', 'dance'], ['Sing me a song', 'sing me a song']],
    stop: [['Tell me a joke', 'tell me a joke'], ['Sing me a song', 'sing me a song']]
  };
  // do-it-yourself laugh with the matching body animation
  function laughNow(level, done) {
    var d = sfx(function (b, t) { return laughSound(b, t, level); }), dur = d || (level <= 1 ? .6 : level === 2 ? 1.7 : 3.5), n = level <= 1 ? 3 : level === 2 ? 5 : 9, i;
    robot.classList.add('laugh');
    for (i = 0; i < n; i++) (function (i) { later(i * dur * 1000 / n, function () { floatBit(pick(['ha', 'HA', 'ha!', 'hee', 'HA!']), 'ha'); }); })(i);
    later(dur * 1000 + 120, function () { robot.classList.remove('laugh'); if (done) done(); });
  }

  /* ================= singing ================= */
  function songShow(key, withDance) {
    var name = firstName() || 'friend', song = SONGS[key];
    var intro = key === 'birthday' ? 'Happy birthday' + (firstName() ? ', ' + firstName() : '') + '! This one is just for you.' :
      withDance ? pick(['It is party time! Song and dance, coming up.', 'You asked for the full show. Here we go!']) :
        pick(['I wrote this one myself. Ready? One, two, three!', 'A song, coming right up. Clear your throat!', 'Okay, microphone check. Here we go!']);
    if (key === 'twinkle' || key === 'boogie' && !withDance) intro = key === 'twinkle' ? 'An old favorite. Sing along if you like!' : 'This one has a beat. Watch my moves!';
    lastSong = key; lastCombo = !!withDance; mark('song');
    sayBot(intro);
    afterSpeech(intro, function () { startSong(song, key, name, withDance); }, 150);
  }
  function startSong(song, key, name, withDance) {
    var P = parseSong(song, name), spb = 60 / song.bpm;
    begin(withDance ? 'combo' : 'song', song.title, '♪', function (me) {
      var a = canSound() ? AC : null, T0 = .3, t0 = a ? a.currentTime + T0 : 0, total = P.beats * spb, bars = Math.ceil(P.beats / 4), i;
      robot.style.setProperty('--beat', spb + 's'); robot.classList.add('sing'); if (withDance) robot.classList.add('dance');
      if (a) {
        var bus = newBus(); me.bus = bus;
        P.evs.forEach(function (e) { voice(bus, t0 + e.b * spb, Math.max(.12, e.d * spb * .92), mtof(e.m), e.v, .34); });
        for (i = 0; i < bars; i++) {
          var tb = t0 + i * 4 * spb, root = midi(song.bass[i % song.bass.length]);
          bassNote(bus, tb, mtof(root), spb * .9, .2); bassNote(bus, tb + 2 * spb, mtof(root + 7), spb * .9, .16);
          kick(bus, tb, .5); kick(bus, tb + 2 * spb, .35); snare(bus, tb + spb, .13); snare(bus, tb + 3 * spb, .13);
          for (var h = 0; h < 8; h++) hat(bus, tb + h * spb / 2, h % 2 ? .06 : .03, false);
        }
      }
      var ms = T0 * 1000, curLine = -1, k = 0;
      P.evs.forEach(function (e) {
        later(ms + e.b * spb * 1000, function () {
          if (e.li !== curLine) { curLine = e.li; showLine(P.lines, curLine); }
          e.el = sCur.children[e.si];
          for (var j = 0; j < sCur.children.length; j++) sCur.children[j].className = j < e.si ? 'done' : j === e.si ? 'now' : '';
          robot.classList.add('mopen'); k++; setLean(k % 2 ? 1 : -1, k % 2 ? -8 : 4);
          if (k % 3 === 1) floatBit(pick(['♪', '♫']), 'note');
        });
        later(ms + (e.b + e.d * .78) * spb * 1000, function () { robot.classList.remove('mopen'); });
      });
      if (withDance) for (i = 0; i < bars; i++) (function (i) { later(ms + i * 4 * spb * 1000, function () { setMove(MOVES[i % MOVES.length][0]); }); })(i);
      later(ms + total * 1000 + 500, function () {
        robot.classList.remove('mopen'); setMove(withDance ? 'm7' : null); setLean(0, -3);
        finish(withDance ? 'song' : 'song', pick(['Thank you, thank you! I will be here all week.', 'Ta-da! Did you like my song?', 'And that is how a robot sings. Encore?']));
      });
    });
  }

  /* ================= dancing ================= */
  var PROG = [{ r: 45, c: [57, 60, 64] }, { r: 41, c: [53, 57, 60] }, { r: 48, c: [55, 60, 64] }, { r: 43, c: [55, 59, 62] }];   // A minor, F, C, G
  function danceShow() {
    var intro = pick(['Oh, you want moves? Stand back!', 'Dance party! Give me some space.', 'You asked for it. Here come my best moves!']);
    mark('dance'); sayBot(intro);
    afterSpeech(intro, function () { startDance(); }, 150);
  }
  function startDance() {
    var bpm = 118, spb = 60 / bpm, bars = 12;
    begin('dance', 'Dance party', '♫', function (me) {
      var a = canSound() ? AC : null, T0 = .3, t0 = a ? a.currentTime + T0 : 0, i, ms = T0 * 1000;
      robot.style.setProperty('--beat', spb + 's'); robot.classList.add('dance');
      if (a) {
        var bus = newBus(); me.bus = bus;
        for (i = 0; i < bars; i++) {
          var ch = PROG[i % 4], tb = t0 + i * 4 * spb, s;
          for (s = 0; s < 8; s++) hat(bus, tb + s * spb / 2, s % 2 ? .08 : .04, s === 7);
          if (i === 0) continue;                                       // first bar: just the hats
          for (s = 0; s < 4; s++) kick(bus, tb + s * spb, .55);
          snare(bus, tb + spb, .26); snare(bus, tb + 3 * spb, .26);
          [0, null, 0, 12, null, 0, 7, null].forEach(function (o, n) { if (o !== null) bassNote(bus, tb + n * spb / 2, mtof(ch.r + o), spb * .42, .21); });
          if (i >= 2) for (s = 0; s < 16; s++) pluck(bus, tb + s * spb / 4, mtof(ch.c[[0, 1, 2, 1][s % 4]] + 12), spb * .3, .07, 'square');
          if (i === 4 || i === 8) crash(bus, tb, .2);
        }
        crash(bus, t0 + (bars - 1) * 4 * spb, .25);
      }
      for (i = 0; i < bars; i++) (function (i) {
        later(ms + i * 4 * spb * 1000, function () {
          var m = i === bars - 1 ? ['m7', 'The Big Finish'] : MOVES[i % MOVES.length];
          setMove(m[0]); sCur.textContent = m[1]; sNxt.textContent = i < bars - 2 ? 'Next: ' + MOVES[(i + 1) % MOVES.length][1] : i === bars - 2 ? 'Next: The Big Finish' : '';
          for (var n = 0; n < 4; n++) later(n * spb * 1000, function () { floatBit(pick(['♪', '♫']), 'note'); });
        });
      })(i);
      later(ms + bars * 4 * spb * 1000 + 300, function () {
        finish('dance', pick(['Phew! My batteries are sweating. Did you like my moves?', 'Ta-da! That is what happens when you give a robot a beat.', 'And bow! Thank you, thank you.']));
      });
    });
  }

  /* ================= beatbox ================= */
  var BEATS = ['K.h.S.h.K.hKS.h.', 'K.hhS.h.KK.hS.hS', 'K.h.S.h.K.K.S.hh'], WORD = { K: 'boots', S: 'cats', h: 'ts' };
  function beatShow() {
    var intro = pick(['Beatbox time! Do not blink.', 'Drop the beat? Done. Listen to this!']);
    mark('beat'); sayBot(intro);
    afterSpeech(intro, function () { startBeat(); }, 150);
  }
  function startBeat() {
    var bpm = 100, spb = 60 / bpm, bars = 8, step = spb / 4;
    begin('beat', 'Beatbox', '♫', function (me) {
      var a = canSound() ? AC : null, T0 = .3, t0 = a ? a.currentTime + T0 : 0, ms = T0 * 1000, said = [], n = 0;
      robot.style.setProperty('--beat', spb + 's'); robot.classList.add('dance', 'beatbox'); setMove('m1');
      for (var b = 0; b < bars; b++) {
        var pat = BEATS[b < 2 ? 0 : (b + (b > 5 ? 1 : 0)) % 3];
        for (var s = 0; s < 16; s++) (function (c, tt) {
          if (c === '.') return;
          if (a) { var bus = me.bus || (me.bus = newBus()); if (c === 'K') kick(bus, t0 + tt, .7); else if (c === 'S') snare(bus, t0 + tt, .4); else hat(bus, t0 + tt, .1, false); }
          later(ms + tt * 1000, function () {
            robot.classList.add('mopen'); setTimeout(function () { robot.classList.remove('mopen'); }, 90);
            said.push(WORD[c]); if (said.length > 6) said.shift(); sCur.textContent = said.join(' ');
            if (c !== 'h') { n++; setLean(n % 2 ? 1 : -1, n % 2 ? -8 : 4); }
          });
        })(pat.charAt(s), b * 16 * step + s * step);
      }
      later(ms + bars * 16 * step * 1000 + 400, function () { finish('beat', pick(['Boots and cats! Mic drop.', 'That was fresh. My circuits are hot!'])); });
    });
  }

  /* ================= jokes, laughing, knock knock, riddles ================= */
  function oneLiner(j, lead) {
    var t = lead + j; sayBot(t);
    afterSpeech(t, function () { punchline(); }, 550);
  }
  // rimshot, then laugh, then buttons
  function punchline() {
    busyUntil = Date.now() + 9000;
    sfx(rimshot);
    later(650, function () {
      laughNow(2, function () { busyUntil = 0; jk = null; chips(CHIPS.joke); });
    });
  }
  function joke(topic) {
    stopAll(); clearChips(); mark('joke'); window._lastFun = 'joke';
    var j, lead = '';
    if (topic && window.jokesAbout) {
      var pool = window.jokesAbout(topic);
      if (pool.length) { j = pick(pool); lead = pick(['Okay, one about ' + topic + '. ', 'Here is one about ' + topic + '. ']); }
      else { j = window.nextJoke ? window.nextJoke() : ''; lead = 'I do not have one about ' + topic + ', so here is another good one. '; }
    } else j = window.nextJoke ? window.nextJoke() : 'Why did the robot cross the road? It was programmed by the chicken.';
    var m = /^(.*?\?)\s+(.+)$/.exec(j);
    if (!m) { busyUntil = Date.now() + 20000; return oneLiner(j, lead); }
    var setup = lead + m[1], punch = m[2], mini = document.body.classList.contains('bot-talk-open');
    busyUntil = Date.now() + 25000;
    sayBot(setup);
    var me = { done: false };
    me.deliver = function () {
      if (me.done) return; me.done = true; jk = null;
      document.dispatchEvent(new Event('ova:thinking'));          // quiet the microphone while the bot talks
      if (mini) {                                                   // the small card shows one message: keep the setup visible
        var all = document.querySelectorAll('#cmsgs .cm.bot'), last = all[all.length - 1];
        if (last) last.remove(); say('bot', setup + '\n' + punch);
      } else say('bot', punch);
      speak(punch);
      afterSpeech(punch, function () { punchline(); }, 350);
    };
    jk = me;
    // give the learner a moment to answer ("why?"), then deliver anyway
    afterSpeech(setup, function () { if (jk === me) me.deliver(); }, window.chatOpen ? 2600 : 1400);
  }
  function laughShow() {
    stopAll(); mark('laugh');
    var intro = pick(['Okay, here goes. Do not laugh first!', 'You want a laugh? Fine. Hold on to something.']);
    sayBot(intro);
    afterSpeech(intro, function () {
      busyUntil = Date.now() + 8000;
      laughNow(3, function () {
        busyUntil = 0;
        sayBot(pick(['Oh, my circuits! Okay, I am fine. I am fine.', 'Sorry, I snorted. Robots can do that.', 'Ha! Now it is your turn. Try not to laugh.']));
        chips(CHIPS.laugh);
      });
    }, 150);
  }
  function laughAlong() {
    stopAll(); mark('laugh'); busyUntil = Date.now() + 5000;
    laughNow(2, function () { busyUntil = 0; sayBot(pick(['Hehe! I love it when you laugh.', 'Ha! Laughing is contagious. Want another?', 'Hee hee! Glad that landed.'])); chips(CHIPS.joke); });
  }
  function groan() {
    stopAll(); clearChips(); busyUntil = Date.now() + 8000;
    sfx(wah); robo('hmm');
    later(1500, function () {
      var t = pick(['Ouch! Tough crowd. Let me try a better one.', 'Okay, okay. I will work on my material.']);
      sayBot(t); afterSpeech(t, function () { busyUntil = 0; joke(''); }, 300);
    });
  }
  window.ovaShow = {
    giggle: function () { if (cur || jk) return; clearTimeout(this._t); laughNow(1); },
    stop: function () { stopAll(); }, busy: function () { return !!cur || Date.now() < busyUntil; },
    sing: function (k, d) { stopAll(); songShow(k || pick(Object.keys(SONGS)), !!d); }, dance: function () { stopAll(); danceShow(); }
  };
  window.ovaShowBusy = window.ovaShow.busy;

  // knock knock. mode: bot tells it, or the learner starts it
  var KNOCKS = [
    ['Boo', 'Don\'t cry, it\'s only a joke!'], ['Lettuce', 'Lettuce in, it\'s cold out here!'], ['Orange', 'Orange you glad I did not say banana?'],
    ['Cash', 'No thanks, I prefer peanuts!'], ['Atch', 'Bless you!'], ['Tank', 'You\'re welcome!'], ['Olive', 'Olive you and I miss you!'],
    ['Howard', 'Howard you like to learn something new today?'], ['Dozen', 'Dozen anybody want to let me in?'],
    ['Ima', 'Ima robot, and I am here to help you learn!'], ['Wooden shoe', 'Wooden shoe like to hear another joke?'], ['Dewey', 'Dewey have to study again today? Yes, but it is fun!']];
  var lastKn = -1;
  function knock(userStarts) {
    stopAll(); clearChips(); mark('knock'); rid = null;
    if (userStarts) { ko = { user: true, step: 0 }; return sayBot('Who is there?'); }
    var i; do { i = Math.floor(Math.random() * KNOCKS.length); } while (i === lastKn && KNOCKS.length > 1); lastKn = i;
    ko = { j: KNOCKS[i], step: 0 }; sayBot('Knock knock!');
  }
  var STOPK = /^(stop|quit|enough|never mind|nevermind|no|nope|cancel|exit)$/;
  function gameKnock(raw, t) {
    if (STOPK.test(t)) { ko = null; sayBot('Okay, no more knocking.'); return true; }
    var k = ko, punch = k.user && k.step === 1;
    if (words(t) > (punch ? 16 : 8) || (!punch && classify(raw, t))) { ko = null; return false; }   // they changed the subject
    say('me', raw); clearChips();
    if (k.user) {
      if (k.step === 0) { k.step = 1; var who = raw.replace(/[.!?,]+$/, ''); setTimeout(function () { sayBot(who + ' who?'); }, 350); return true; }
      ko = null; busyUntil = Date.now() + 8000;
      setTimeout(function () {
        sayBot(pick(['Ha ha! I did not see that coming!', 'Oh no, that is so bad it is good!', 'Hee hee! Good one. I am stealing that.']));
        sfx(rimshot); later(500, function () { laughNow(2, function () { busyUntil = 0; chips(CHIPS.knock); }); });
      }, 350);
      return true;
    }
    if (k.step === 0) { k.step = 1; setTimeout(function () { sayBot(k.j[0] + '.'); }, 350); return true; }
    ko = null; busyUntil = Date.now() + 12000;
    setTimeout(function () { sayBot(k.j[1]); afterSpeech(k.j[1], function () { punchline(); }, 450); }, 350);
    return true;
  }

  var RIDDLES = [
    ['What has hands but cannot clap?', /clock|watch/, 'A clock!', 'C'], ['What has to be broken before you can use it?', /\begg\b|eggs/, 'An egg!', 'E'],
    ['I am tall when I am young and short when I am old. What am I?', /candle/, 'A candle!', 'C'], ['What gets wetter the more it dries?', /towel/, 'A towel!', 'T'],
    ['What has keys but cannot open locks?', /piano|keyboard/, 'A piano, or a keyboard!', 'P'], ['The more you take, the more you leave behind. What am I?', /footstep|step|foot/, 'Footsteps!', 'F'],
    ['What can you catch but never throw?', /\bcold\b/, 'A cold!', 'C'], ['What has a head and a tail but no body?', /\bcoin\b/, 'A coin!', 'C'],
    ['What has many teeth but cannot bite?', /comb|zip/, 'A comb!', 'C'], ['What goes up but never comes down?', /\bage\b/, 'Your age!', 'A'],
    ['What has a face and two hands but no arms or legs?', /clock|watch/, 'A clock again!', 'C'], ['What word becomes shorter when you add two letters to it?', /short/, 'The word short!', 'S']];
  var lastRd = -1;
  function riddle() {
    stopAll(); clearChips(); mark('riddle'); ko = null;
    var i; do { i = Math.floor(Math.random() * RIDDLES.length); } while (i === lastRd && RIDDLES.length > 1); lastRd = i;
    rid = { r: RIDDLES[i], tries: 0 };
    sayBot('Here is a riddle. ' + rid.r[0] + ' Say "hint" or "give up" any time.');
  }
  function gameRiddle(raw, t) {
    if (/^(stop|quit|enough|never mind|nevermind|cancel|exit)$/.test(t)) { rid = null; sayBot('No problem, riddle cancelled.'); return true; }
    if (words(t) > 9) { rid = null; return false; }
    say('me', raw); clearChips(); var r = rid.r;
    if (/\b(give up|i give up|dont know|don'?t know|no idea|idk|tell me|the answer|reveal|i quit)\b/.test(t)) {
      rid = null; busyUntil = Date.now() + 9000;
      setTimeout(function () { sfx(wah); sayBot('The answer is ' + r[2].replace(/^(A|An) /, function (m) { return m.toLowerCase(); }).replace(/!$/, '') + '. Get it? No? Okay, it is funnier in binary.'); later(1400, function () { busyUntil = 0; chips(CHIPS.riddle); }); }, 350);
      return true;
    }
    if (/\b(hint|clue|help)\b/.test(t)) { setTimeout(function () { sayBot('Think about everyday things. The answer starts with the letter ' + r[3] + '.'); }, 350); return true; }
    if (r[1].test(t)) {
      rid = null; busyUntil = Date.now() + 5000;
      setTimeout(function () { sayBot('Yes! ' + r[2] + ' You are sharp' + (firstName() ? ', ' + firstName() : '') + '!'); robo('cheer'); sfx(fanfare); later(1500, function () { busyUntil = 0; chips(CHIPS.riddle); }); }, 350);
      return true;
    }
    rid.tries++;
    setTimeout(function () { sayBot(rid.tries >= 3 ? 'Not quite. Want a hint? Say "hint" or "give up".' : pick(['Not quite. Try again!', 'Close, but no. One more guess?', 'Hmm, not that one. Keep thinking!'])); robo('hmm'); }, 350);
    return true;
  }

  /* ================= what did they ask? ================= */
  var BLOCK = /\b(price|prices|cost|how much|certificate|certificates|wallet|deposit|cash ?out|withdraw|referral|password|course|courses|lesson|lessons|enrol|payment|merchant|portfolio|marketplace)\b/;
  var KNOW = /\bteach\b|\bhow (do|to|can|does|did)\b|\bwhy\b|\bwhat('s| is| are| does)\b|\bexplain\b|\bwho (is|was|are)\b|\bhistory\b|\bmeaning\b/;
  var STOP = /^(stop|stop it|stop that|stop singing|stop dancing|stop the music|stop the show|enough|that'?s enough|quiet|be quiet|shh+|shush|silence|cut it out|quit|end|ok stop|okay stop|please stop|stop please|enough already)$/;
  var RE = {
    userLaugh: /^(lol+|lmao|lmfao|rofl|ha+|ha ?ha+h*|hah+a*|he ?he+h*|heh+|hee hee|ha ha( ha)*|lolol|kekeke)$/,
    groan: /^(not funny|that'?s not funny|that was not funny|that wasn'?t funny|bad joke|that'?s a bad joke|that was bad|lame|so lame|cringe|boring joke|terrible joke|worst joke|groan|boo+|ugh)$/,
    again: /^(another|another one|one more|one more time|more|again|next|encore|once more|do it again|do that again|another please|again please|more please|sing again|dance again|another joke|another song|another riddle|another dance)$/,
    knock: /knock[ ,]*knock/, riddle: /\briddles?\b|brain ?teaser|\bpuzzle me\b|test my brain/,
    sing: /\b(sing|sings|singing|serenade|karaoke)\b|\b(play|do|give me|hum|perform|hear|know|got) (me |us )?(a|an|your|the|any|another|some) (song|tune)\b|^(a )?(song|tune)( please)?$/,
    dance: /\b(dance|dances|dancing|boogie|groove|disco|breakdance|moonwalk|twerk|bust a move|show me your moves|your moves|get down|shake it)\b/,
    party: /\b(party|concert|talent show|put on a show|full show)\b/,
    beat: /\b(beat ?box|beatbox|drop (a|the) beat|rap|freestyle)\b/,
    laugh: /\b(laugh|laughs|giggle|chuckle|cackle|snicker|guffaw)\b/,
    joke: /\bjokes?\b|\bpuns?\b|make me laugh|crack me up|cheer me up|something funny|funny story|stand ?up|comedian|comedy|\bhumou?r\b|\bgags?\b|\bwisecrack|make me smile/,
    praise: /(you'?re|you are|so|very|that'?s|that is|it'?s|was|too|really|pretty|quite|not) (so |very |really )?funny/,
    surprise: /^(surprise me|entertain me|show me something|do something( fun| cool| funny)?|show off|do a trick|do a magic trick|amuse me|i'?m bored|im bored|i am bored|bored|so bored)$/
  };
  function classify(raw, t) {
    if (/^[\s\u{1F602}\u{1F923}\u{1F606}\u{1F639}\u{1F604}]+$/u.test(raw)) return { k: 'laughalong' };
    if (!t) return null;
    var wc = words(t); if (wc > 14 || BLOCK.test(t)) return null;
    var active = !!cur || Date.now() < busyUntil || !!jk || !!ko || !!rid;
    if (STOP.test(t)) return active ? { k: 'stop' } : null;
    if (RE.userLaugh.test(t)) return { k: 'laughalong' };
    if (RE.groan.test(t)) return /^(joke|knock|riddle)$/.test(lastKind) ? { k: 'groan' } : null;
    if (RE.again.test(t)) return lastKind && Date.now() - lastAt < 180000 ? { k: 'again' } : null;
    if (RE.knock.test(t)) return { k: /^knock knock( who'?s there)?$/.test(t) ? 'knockuser' : 'knock' };
    if (RE.riddle.test(t)) return { k: 'riddle' };
    var sing = RE.sing.test(t), dance = RE.dance.test(t), party = RE.party.test(t) && wc <= 5, beat = RE.beat.test(t);
    if ((sing || dance || party || beat || RE.laugh.test(t)) && KNOW.test(t) && !RE.joke.test(t)) return null;   // a question about singing, not a request
    if (sing || dance || party || beat) {
      if (beat && !sing && !dance) return { k: 'beat' };
      if (sing || party) {
        var s = /twinkle|little star/.test(t) ? 'twinkle' : /birthday/.test(t) ? 'birthday' : /robot|boogie|beep|bot\b/.test(t) ? 'boogie' : /learn|study|school/.test(t) ? 'learn' : '';
        return { k: 'song', song: s, dance: dance || party };
      }
      return { k: 'dance' };
    }
    if (RE.joke.test(t) && !RE.praise.test(t)) { var m = /\b(?:joke|jokes|pun|puns)\s+(?:about|on|with)\s+(?:the |a |an )?([a-z ]{3,20})$/.exec(t); return { k: 'joke', topic: m ? m[1].trim() : '' }; }
    if (RE.laugh.test(t)) return { k: 'laugh' };
    if (RE.surprise.test(t)) return { k: 'surprise', bored: /bored/.test(t) };
    return null;
  }
  function songKey(want) {
    var keys = Object.keys(SONGS).filter(function (k) { return k !== 'birthday'; }), k;
    if (want) return want;
    do { k = pick(keys); } while (k === lastSong && keys.length > 1);
    return k;
  }
  function run(it) {
    switch (it.k) {
      case 'stop': return endNow('Okay, okay! Show over.');
      case 'laughalong': return laughAlong();
      case 'groan': return groan();
      case 'again': {
        var k = lastKind; if (k === 'song') return songShow(songKey(''), lastCombo);
        var map = { joke: 'joke', knock: 'knock', riddle: 'riddle', dance: 'dance', beat: 'beat', laugh: 'laugh' };
        return run({ k: map[k] || 'joke', topic: '' });
      }
      case 'knock': return knock(false);
      case 'knockuser': return knock(true);
      case 'riddle': return riddle();
      case 'song': return songShow(songKey(it.song), !!it.dance);
      case 'dance': return danceShow();
      case 'beat': return beatShow();
      case 'laugh': return laughShow();
      case 'joke': return joke(it.topic);
      case 'surprise': {
        var lead = it.bored ? 'Bored? Not on my watch. ' : '';
        var c = pick(['joke', 'song', 'dance', 'knock', 'riddle', 'beat']);
        if (lead) { stopAll(); sayBot(lead.trim()); return later(1300, function () { run({ k: c === 'song' ? 'song' : c, song: '' }); }); }
        return run({ k: c, song: '' });
      }
    }
  }

  var prevAsk = window.ask;
  window.ask = function (q) {
    var raw = String(q == null ? '' : q).trim();
    if (!raw) return prevAsk(q);
    var t = norm(raw);
    if (ko && gameKnock(raw, t)) return;
    if (rid && gameRiddle(raw, t)) return;
    var it = classify(raw, t);
    if (jk && !jk.done && !it && words(t) <= 6) { say('me', raw); clearChips(); jk.deliver(); return; }   // "why?" delivers the punchline
    if (it) {
      clearChips(); say('me', raw);
      if (it.k !== 'stop' && it.k !== 'groan') { stopAll(); ko = null; rid = null; }
      setTimeout(function () { run(it); }, 350);
      return;
    }
    if (cur) stopAll();                       // they moved on to something else
    return prevAsk(q);
  };

  /* ---------- safety: tap the bot, press Escape, switch tabs: the show ends ---------- */
  wr.addEventListener('click', function (e) {
    if (cur && robot.contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault(); endNow('Okay, okay! Show over.'); }
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur) endNow(''); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && cur) stopAll(); });
  window.addEventListener('pagehide', function () { stopAll(); });
})();
