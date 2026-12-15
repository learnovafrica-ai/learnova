/* learnOVA topic check-in: when the bot finishes reading a topic to you, or you finish a level or a whole course,
   the bot asks "Any questions about this, or shall we proceed?" You can ask about that exact topic (the bot already
   sees the lesson you are on) or tap Continue to move on. A "Ask a question" button sits in the read-aloud box too. */
(function () {
  'use strict';
  function $(i) { return document.getElementById(i); }
  if (typeof window.say !== 'function' || typeof window.toggleChat !== 'function') return;
  var lastKey = '';

  function topicName(text) {
    var t = String(text || '').replace(/\u0001/g, ' ').replace(/\s+/g, ' ').trim();
    t = t.replace(/^(?:Level \d+[^\u00b7]*\u00b7\s*)?Topic \d+(?: of \d+)?\s*[:.\-\u2013]?\s*/i, '');
    var m = t.match(/^(.{3,70}?)(?::|\.|$)/);
    return (m ? m[1] : t.slice(0, 60)).replace(/^@/, '').trim() || 'this topic';
  }
  function chips(list) { try { if (window.ovaAttach) window.ovaAttach(list); } catch (e) { } }
  function bot(t) { window.say('bot', t); try { if (typeof window.speak === 'function') window.speak(t); } catch (e) { } }
  /* the check-in happens in the small card beside the bot, not on the full-screen chat page */
  function open() { try { if (window.chatOpen) return; if (!(window.ovaOpenMini && window.ovaOpenMini(true))) window.toggleChat(true); } catch (e) { } }
  function ask(q) { try { window.ask(q); } catch (e) { } }

  /* "Continue": press the button the learner would press to move on, or explain what is still needed */
  function proceed() {
    var v = document.querySelector('.view.on'), id = v ? v.id : '';
    window.say('me', 'Continue');
    window.toggleChat(false);
    setTimeout(function () {
      var host = $(id) || document, b;
      if (id === 'player') {
        if (host.querySelector('#pr') && host.querySelector('[data-pc]')) { if (window.bubble) window.bubble('This topic has a practical. Write your report, then tap Submit practical.', 6000); return; }
        b = host.querySelector('[data-pc]') || host.querySelector('[data-pn]') || host.querySelector('[data-pcert]');
      } else if (id === 'fplayer') {
        b = host.querySelector('[data-fi]');
        if (!b && window.bubble) { window.bubble('Answer the quick check question first, then tap Next topic.', 6000); return; }
      }
      if (b) b.click(); else if (window.bubble) window.bubble('Tap the button at the bottom of the lesson to continue.', 5000);
    }, 250);
  }

  function checkIn(kind, name, opts) {
    opts = opts || {};
    var key = kind + ':' + name + ':' + (opts.tag || '');
    if (!opts.force && key === lastKey) return; lastKey = key;
    open();
    var intro = kind === 'topic'
      ? 'That is the end of "' + name + '". Do you have any questions about it, or shall we proceed?'
      : kind === 'level'
        ? 'Well done on finishing ' + name + '! Any questions about it before we move on, or shall we proceed?'
        : 'You finished ' + name + '! Do you have any questions about the course, or shall we proceed?';
    setTimeout(function () {
      bot(intro);
      chips([['I have a question', function () { question(name, kind); }], [opts.go || 'Continue', proceed]]);
    }, opts.delay == null ? 400 : opts.delay);
  }

  function question(name, kind) {
    window.say('me', 'I have a question');
    var what = kind === 'topic' ? '"' + name + '"' : name;
    setTimeout(function () {
      bot('Sure! Ask me anything about ' + what + '. I can explain it again, give an example, or quiz you.');
      chips([
        ['Explain it more simply', function () { ask('Explain this more simply, like I am new to it.'); }],
        ['Give me an example', function () { ask('Give me a real example of this.'); }],
        ['Quiz me on it', function () { ask('Ask me one quick question about this to check I understood.'); }],
        ['Continue', proceed]
      ]);
      if (window.ovaFocusMini && window.ovaFocusMini()) return;
      var inp = $('cin') || document.querySelector('#chat input, #chat textarea'); if (inp && inp.focus) try { inp.focus(); } catch (e) { }
    }, 350);
  }

  /* 1. the bot finished reading a topic aloud */
  document.addEventListener('ln:read-done', function (e) { var d = e.detail || {}; checkIn('topic', topicName(d.text), { tag: Date.now(), force: true, delay: 900 }); });
  /* 2. the learner taps "Ask a question" in the read-aloud box */
  document.addEventListener('ln:ask-topic', function (e) { var d = e.detail || {}, n = topicName(d.text); open(); question(n, 'topic'); });

  /* 3. a level test was passed, or the whole course was finished */
  var P = $('player');
  if (P && window.MutationObserver) {
    var busy = false;
    new MutationObserver(function () {
      if (busy) return; busy = true;
      try {
        var l = P.querySelector('.lesson b');
        if (l && /^Test passed/.test(l.textContent) && typeof cur !== 'undefined' && cur && cur.ok) {
          var c = (typeof courses !== 'undefined' ? courses : []).filter(function (x) { return x.id === cur.id; })[0], title = c ? c.t : 'the course';
          var tag = cur.id + ':' + cur.lv;
          if (cur.lv >= 3) checkIn('course', title, { tag: tag, go: 'View my certificate' });
          else checkIn('level', (typeof LV !== 'undefined' ? LV[cur.lv] : 'this level') + ' in ' + title, { tag: tag, go: 'Start next level' });
        }
      } finally { busy = false; }
    }).observe(P, { childList: true, subtree: true });
  }
})();
