/* learnOVA bot brain (phone side).
   Everything that is not a quick command or a short app lookup goes to the server's AI (/api/bot/chat), which answers deep
   questions inside and outside the app using the learner's own lessons, the app fact sheet and (when enabled) live web search.
   App commands (open games, quiz me, jokes, install) and very short app lookups stay on the instant offline bot, which is also
   the fallback when the AI is off or unreachable (and then searches the learner's own lessons before giving up). */
(function () {
  if (typeof ask !== 'function' || typeof act !== 'function' || typeof brain !== 'function') return;
  var baseAsk = ask, baseSay = say, HIST = [], lastT = 0, seq = 0, aiOff = false, lastQ = '', lastA = '';

  // questions about the app itself
  var APP = /\b(learnova|wallet|deposit|top ?up|cash ?out|withdraw|referral|refer a|friend code|certificate|certification|my progress|my courses?|merchant|daily practice|my streak|portfolio|marketplace|forgot (my )?password|reset code|sign ?in|log ?in|install|add to home|my cart|checkout|how (do|can) i (pay|buy)|which course|what courses|free courses?|price of|how much (is|are|does) (the |a |this )?(course|certificate)|how much do(es)? .* cost)\b/;
  var COURSEQ = /\b(course|class|price|cost|how much|enrol+|buy|\$)\b/;
  // short lookups the instant offline bot answers exactly; everything else about the app goes to the AI and its fact sheet
  var SIMPLE = /\b(price|cost|how much|certificate|certification|my progress|my courses?|referral|refer a|friend code|cash ?out|withdraw|forgot|password|reset code|install|add to home|which course|what courses|free courses?)\b/;
  // offline answers for the most common app questions the old offline bot did not cover
  var FB = [
    [/\b(deposit|top ?up|add money|fund(s)? my wallet|put money)\b/, 'To add money, tap Wallet on Home, pick a merchant and enter an amount. Send that merchant the money, then enter your payment reference in the app. When the team approves it, your wallet is credited and you can buy courses.'],
    [/\bmerchant\b/, 'A merchant is a trusted person who receives your deposits and pays out your cash outs. Pick one when you deposit or cash out, and send money only to the payment details shown in the app.']
  ];
  var SCREENS = { home: ['home', 'Home'], courses: ['courses', 'Courses'], work: ['work', 'Work'], comm: ['comm', 'Chat'], deposit: ['deposit', 'Deposit'], cash: ['cash', 'Cash out'], refer: ['refer', 'Refer and earn'], daily: ['daily', 'Daily practice'], practice: ['practice', 'Practice'], certs: ['certs', 'your certificates'], profile: ['profile', 'your profile'], settings: ['settings', 'Settings'], mentor: ['mentor', 'Mentor'], mine: ['mine', 'your cart'], build: ['build', 'Builder mode'], search: ['search', 'Search'], wallet: ['wallet', 'your wallet'], about: ['about', 'About us'] };

  function words(t) { return t.split(/\s+/).filter(Boolean).length; }
  /* "what is a python library?" is a question, not a request to open the Library. Only real commands run app actions. */
  var QWORD = /^(what|whats|what's|why|how|who|when|where|which|explain|define|describe|tell me about|teach|difference|is|are|does|do|did|was|were)\b/;
  var POLITE = /^(please |can you |could you |will you |would you |i want to |i wanna |let me |let's |lets )/;
  var KEEP = /\b(install|add to home|home screen|download the app)\b/;
  function isQuestion(t) { return QWORD.test(t) && !POLITE.test(t) && !KEEP.test(t); }
  function command(q) { return !isQuestion(q.toLowerCase().trim()) && act(q); }
  var EXPQ = /^(why|explain|define|what (is|are|does)|how (does|do))\b/, APPW = /\b(learnova|my|wallet|deposit|cash ?out|referral|merchant|certificate|cart|course|courses|app)\b/;
  function isAppQ(t) {
    if (APP.test(t)) return true;
    try { if (COURSEQ.test(t) && typeof KW !== 'undefined' && KW.some(function (k) { return k[1].test(t); })) return true; } catch (e) { }
    return false;
  }
  function fullChatShowing() { var c = $('chat'); return c && c.style.display === 'flex'; }
  function strip(h) { return String(h || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n\n').trim(); }

  /* what the learner is looking at right now, so "explain this" and "I do not get it" work */
  function focus() {
    var f = { view: '' };
    try {
      var v = document.querySelector('.view.on'); f.view = v ? v.id : '';
      if (f.view === 'player' && typeof cur !== 'undefined' && cur && cur.id) {
        f.course = cur.id; f.level = cur.lv;
        if (cur.m === 'l') {
          var L = D[cur.id][cur.lv].filter(function (s) { return s.indexOf('|') < 0; }), s = String(L[cur.li || 0] || '').replace(/^@/, ''), i = s.indexOf(':');
          f.topic = strip(i > 0 && i < 90 ? s.slice(0, i) : s).slice(0, 90); f.text = strip(s).slice(0, 6000);
        }
      } else if (f.view === 'fplayer' && typeof fcur !== 'undefined' && fcur && fcur.i !== null && fcur.i !== undefined) {
        var fc = FREE.filter(function (x) { return x.id === fcur.id; })[0], tp = fc && fc.topics[fcur.i];
        if (tp) { f.topic = tp.t; f.text = (tp.x + ' ' + (tp.do || '')).slice(0, 6000); }
      }
    } catch (e) { }
    var pc = pdfCtx(); if (pc) f.pdf = { title: pc.title, by: pc.by, text: pc.text.slice(0, 7000) };
    return f;
  }
  /* a PDF from the home feed that the learner asked Ova to read; remembered for 45 minutes so follow-up questions work */
  function pdfCtx() { var c = window.LNPDFCTX; return c && c.text && Date.now() - c.at < 45 * 60 * 1000 ? c : null; }
  function pdfLines(t) { return String(t).split('\n').map(function (x) { return x.replace(/\s+/g, ' ').trim(); }).filter(Boolean); }
  function isHead(l) { return l.length >= 3 && l.length <= 70 && !/[.!?:;,]$/.test(l) && l.split(' ').length <= 9; }
  function firstSent(s, max) { var m = s.match(/^.+?[.!?](\s|$)/), x = (m ? m[0] : s).trim(); return x.length > max ? x.slice(0, max).replace(/\s+\S*$/, '') + '...' : x; }
  function pdfPoints(c) {   // heading + its first sentence, for every section of the PDF
    var L = pdfLines(c.text), pts = [], head = '', body = [];
    function flush() { if (head && body.length) pts.push('**' + head + ':** ' + firstSent(body.join(' '), 230)); head = ''; body = []; }
    L.forEach(function (l) {
      if (isHead(l)) { if (body.length) flush(); head = head && head.length + l.length < 60 ? head + ' - ' + l : l; }
      else if (body.length || l.length >= 30) body.push(l);
    });
    flush();
    if (pts.length > 1 && /learnova/i.test(pts[0])) pts.shift();   // the cover block of a learnOVA summary
    return pts.slice(0, 8);
  }
  function pdfSummary(c) {
    var pts = L_ok(c) ? pdfPoints(c) : [];
    if (pts.length < 2) {   // no headings found: spread a few clear sentences across the whole text
      var s = c.text.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/).filter(function (x) { return x.length > 40 && x.length < 260; }), n = Math.min(6, s.length);
      pts = Array.from({ length: n }, function (_, i) { return s[Math.floor(i * s.length / n)]; });
    }
    if (!pts.length) return 'I could open "' + c.title + '" but I cannot pick out clear points from its text. Try asking a question about it, like "what does it say about ...".';
    return 'Here are the main points of "' + c.title + '":\n\n- ' + pts.join('\n- ') + '\n\nAsk me about any point and I will find it in the PDF.';
  }
  function L_ok(c) { return pdfLines(c.text).length >= 6; }
  function pdfAnswer(c, q) {
    if (/\b(summar\w*|main points?|key points?|overview|what is it about|read (the|this|that) pdf|read it)\b/i.test(q)) return pdfSummary(c);
    var qt = tok(q).filter(function (w) { return !/^(pdf|document|file|post|say|says|said|about|text)$/.test(w); }),
      ss = [];
    pdfLines(c.text).forEach(function (l) { if (!isHead(l)) l.split(/(?<=[.!?])\s+/).forEach(function (x) { if (x.length > 25) ss.push(x); }); });   // sentences only, never headings
    function stm(w) { return w.replace(/(ing|es|s)$/, ''); }
    var sc = ss.map(function (x, i) { var have = {}, m = 0; tok(x).forEach(function (w) { have[stm(w)] = 1; }); qt.forEach(function (w) { if (have[stm(w)]) m++; }); return { i: i, m: m }; })
      .filter(function (x) { return x.m > 0; }).sort(function (a, b) { return b.m - a.m || a.i - b.i; }).slice(0, 4);
    if (!qt.length || !sc.length) return 'I could not find that in "' + c.title + '". Try words that appear in the PDF, or ask me for its main points.';
    return 'From "' + c.title + '":\n\n- ' + sc.sort(function (a, b) { return a.i - b.i; }).map(function (x) { var t = ss[x.i]; return t.length > 320 ? t.slice(0, 320).replace(/\s+\S*$/, '') + '...' : t; }).join('\n- ');
  }

  /* ---- rich text: paragraphs, lists, **bold**, `code` and code blocks, built with DOM calls only (never innerHTML) ---- */
  function inline(parent, s) {
    var re = /(\*\*[^*\n]+\*\*|`[^`\n]+`)/g, last = 0, m;
    while ((m = re.exec(s))) {
      if (m.index > last) parent.appendChild(document.createTextNode(s.slice(last, m.index)));
      var t = m[0], n = document.createElement(t.charAt(0) === '`' ? 'code' : 'strong');
      n.textContent = t.charAt(0) === '`' ? t.slice(1, -1) : t.slice(2, -2); parent.appendChild(n); last = m.index + t.length;
    }
    if (last < s.length) parent.appendChild(document.createTextNode(s.slice(last)));
  }
  function richFill(el, txt) {
    var lines = String(txt).split('\n'), i = 0, para = [], list = null, lt = '';
    function flushP() { if (!para.length) return; var p = document.createElement('p'); inline(p, para.join(' ')); el.appendChild(p); para = []; }
    function flushL() { list = null; lt = ''; }
    for (; i < lines.length; i++) {
      var ln = lines[i];
      if (/^\s*```/.test(ln)) {
        flushP(); flushL(); var code = []; i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) code.push(lines[i++]);
        var pre = document.createElement('pre'), c = document.createElement('code'); c.textContent = code.join('\n'); pre.appendChild(c); el.appendChild(pre); continue;
      }
      var b = /^\s*[-*•]\s+(.*)$/.exec(ln), n = /^\s*(\d{1,2})[.)]\s+(.*)$/.exec(ln);
      if (b || n) {
        flushP(); var kind = b ? 'ul' : 'ol';
        if (!list || lt !== kind) { list = document.createElement(kind); lt = kind; if (n && +n[1] > 1) list.start = +n[1]; el.appendChild(list); }
        var li = document.createElement('li'); inline(li, (b || n)[b ? 1 : 2]); list.appendChild(li); continue;
      }
      if (!ln.trim()) { flushP(); flushL(); continue; }
      flushL(); para.push(ln.trim());
    }
    flushP();
  }
  say = function (w, x) {
    if (w !== 'bot' || !/\n|\*\*|`/.test(String(x))) return baseSay(w, x);
    var d = document.createElement('div'); d.className = 'cm bot rich'; richFill(d, x);
    var box = $('cmsgs'); box.appendChild(d); box.scrollTop = Math.max(0, d.offsetTop - box.offsetTop - 6);
  };

  /* what the bot says aloud: the whole answer (code blocks are left on screen) */
  function spoken(t) {
    return String(t).replace(/```[\s\S]*?(```|$)/g, '\nThe code is on the screen.\n').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1')
      .split('\n').map(function (l) { return l.replace(/^\s*(?:[-*•]|\d{1,2}[.)])\s+/, '').trim(); }).filter(Boolean)
      .map(function (l) { return /[.!?:;,]$/.test(l) ? l : l + '.'; }).join(' ');
  }

  /* ---- no AI? search the learner's own lessons before giving up ---- */
  var STOPW = ' a an the and or but if of to in on at by for with from as is are was were be been am do does did have has had i you he she it we they me my your our their this that these those what which who how why when where can could should would will not no so than then there here about into just also very more some any tell explain give show want need like know get make use help please what\'s ';
  function tok(s) { return (String(s).toLowerCase().match(/[a-z0-9]+/g) || []).filter(function (w) { return w.length > 2 && STOPW.indexOf(' ' + w + ' ') < 0; }); }
  function localLesson(q) {
    try {
      var qt = tok(q); if (!qt.length) return '';
      var best = null, bs = 0;
      Object.keys(D).forEach(function (k) {
        var id = +k; if (owned.indexOf(id) < 0) return;
        var maxL = Math.min(3, prog[id] || 0);
        for (var lv = 0; lv <= maxL; lv++) (D[id][lv] || []).forEach(function (s) {
          if (s.indexOf('|') > 0 || s.charAt(0) === '@') return;
          var low = s.toLowerCase(), head = low.split(':')[0], sc = 0;
          qt.forEach(function (w) { if (low.indexOf(w) > -1) sc++; if (head.indexOf(w) > -1) sc += 2; });
          if (sc > bs) { bs = sc; best = { id: id, s: s }; }
        });
      });
      if (!best || bs < Math.min(4, qt.length + 2)) return '';
      var body = strip(best.s), i = body.indexOf(':'), title = i > 0 && i < 90 ? body.slice(0, i) : '', text = title ? body.slice(i + 1).trim() : body;
      var sents = text.replace(/\n+/g, ' ').match(/[^.!?]+[.!?]+/g) || [text], out = '';
      for (var j = 0; j < sents.length && out.length < 520; j++) out += sents[j].trim() + ' ';
      return 'From your ' + cById(best.id).t + ' lesson' + (title ? ' on ' + title : '') + ': ' + out.trim();
    } catch (e) { return ''; }
  }
  function offline(q) {
    var pc = pdfCtx(); if (pc && /\b(pdf|document|summar)/i.test(q)) return pdfAnswer(pc, q);
    var lo = String(q).toLowerCase();
    for (var i = 0; i < FB.length; i++) if (FB[i][0].test(lo)) return FB[i][1];
    if (isAppQ(lo)) return (window.brainApp || brain)(q);   // exact app answers, without the lesson-library lookup
    var r = brain(q);
    if (/^I am not sure about that yet/.test(r)) { var l = localLesson(q); if (l) return l; }
    return r;
  }

  /* ---- showing a reply ---- */
  function addExtras(j, txt) {
    var last = $('cmsgs').lastElementChild; if (!last || !last.classList.contains('bot')) return;
    var bar = document.createElement('div'); bar.className = 'cf';
    function btn(label, fn, cls) { var b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (cls) b.className = cls; b.onclick = fn; bar.appendChild(b); }
    var sc = j && j.nav && SCREENS[j.nav];
    if (sc) btn('Open ' + sc[1], function () { goTo(sc[0], sc[1], sc[0] === 'courses' ? function () { ctab = 'paid'; drawCourses(); } : null); }, 'cfgo');
    if (!fullChatShowing() && txt.length > 420) btn('Read it all in the big chat', function () {
      var q = lastQ, a = txt; toggleChat(true); $('cmsgs').innerHTML = ''; if (q) say('me', q); say('bot', a); addExtras(j, a);
    }, 'cfgo');
    ((j && j.followups) || []).slice(0, 3).forEach(function (f) { btn(f, function () { ask(f); }); });
    if (bar.children.length) last.appendChild(bar);
  }
  function reply(txt, mine, j) {
    if (mine !== seq || !chatOpen) return;           // a newer question came in, or the chat was closed
    var t = $('cmsgs').querySelector('.typ'); if (t) t.remove();
    say('bot', txt); lastA = txt;
    if (j) addExtras(j, txt);
    speak(spoken(txt));
    HIST.push({ role: 'assistant', content: txt }); HIST = HIST.slice(-12);
  }
  function clearChips() { var c = $('cmsgs').querySelectorAll('.cf'); for (var i = 0; i < c.length; i++) c[i].remove(); }


  /* ---- friendly check-in right after the greeting: "Have you answered your daily questions today?" ---- */
  var pending = null, lastCheck = 0;
  var YES = /^(yes|yeah|yep|yup|yea|sure|i have|i did|i do|done|already|finished|ya)\b/i, NO = /^(no|nope|nah|not yet|not really|not today|haven'?t|i haven'?t|i have not|later|never|not)\b/i;
  function sayBot(t) { say('bot', t); speak(spoken(t)); }
  function attach(chips) {
    var last = $('cmsgs').lastElementChild; if (!last || !chips || !chips.length) return;
    var bar = document.createElement('div'); bar.className = 'cf';
    chips.forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.textContent = c[0]; b.onclick = function () { c[1](); }; bar.appendChild(b); });
    last.appendChild(bar);
  }
  function dailyCount() { try { return dtoday().a.filter(function (x) { return x >= 0; }).length; } catch (e) { return DQ; } }
  function openDaily() { goTo('daily', 'your daily practice'); }
  function checkAnswer(yes, label) {
    var key = pending; pending = null; if (!key) return false;
    say('me', label || (yes ? 'Yes' : 'Not yet'));
    setTimeout(function () {
      if (key === 'daily') {
        var n = dailyCount();
        if (yes && n >= DQ) { sayBot('Brilliant, that keeps your streak alive! Anything you want to ask me?'); robo('cheer'); }
        else if (yes) { sayBot(n ? 'Nice! I can see ' + n + ' of ' + DQ + ' done so far. Want to finish the rest?' : 'I do not see any answers saved yet. Want to do them now? It only takes a few minutes.'); attach([['Open daily practice', openDaily], ['Maybe later', function () { say('me', 'Maybe later'); setTimeout(function () { sayBot('No problem. Ask me anything meanwhile!'); }, 300); }]]); }
        else { sayBot('No problem, it only takes a few minutes. Let me open it for you.'); setTimeout(openDaily, 1700); }
      } else if (key === 'lesson') {
        if (yes) { sayBot('Great work, keep it up! Is there anything in your lesson you want me to explain?'); robo('cheer'); }
        else { sayBot('That is okay. Even one short topic helps. Let me take you back to your course.'); setTimeout(function () { goTo('home', 'your course'); }, 1700); }
      } else {
        if (yes) { sayBot('Great! Tell me what you are interested in, or I can open the courses for you.'); attach([['Show me courses', function () { goTo('courses', 'the courses', function () { ctab = 'paid'; drawCourses(); }); }]]); }
        else { sayBot('No worries. Ask me anything, or try the free courses.'); }
      }
    }, 350);
    return true;
  }
  window.ovaCheckin = function () {
    try {
      if (Date.now() - lastCheck < 8 * 60 * 1000) return null;
      var text, chips = [], key;
      var ch = function (yes) { return function () { checkAnswer(yes); }; };
      if (dailyCount() < DQ) { key = 'daily'; text = 'Have you answered your daily questions today?'; }
      else {
        var mine = owned.filter(function (id) { return (prog[id] || 0) < 4 && D[id]; });
        if (mine.length) { key = 'lesson'; text = 'Have you done a lesson in ' + cById(mine[0]).t + ' today?'; }
        else if (!owned.length) { key = 'start'; text = 'Would you like help choosing a course to start?'; }
        else return null;
      }
      lastCheck = Date.now(); pending = key;
      return { text: text, chips: [['Yes', ch(true)], [key === 'start' ? 'Not now' : 'Not yet', ch(false)]] };
    } catch (e) { return null; }
  };
  window.ovaAttach = attach;

  var think = [];
  function stopThink() { think.forEach(clearTimeout); think = []; }

  /* accreditation: one fixed, accurate answer, given only when the learner asks */
  var ACCQ = /\baccredit\w*|\bg[- ]?tech?\b|\b(certificates?|certification|courses?|programs?|learnova)\b.*\brecogni[sz]ed\b|\brecogni[sz]ed\b.*\b(certificates?|certification|courses?|programs?|learnova)\b/i;
  var ACCA = 'learnOVA courses and certificates are not accredited yet. We plan to work with Gtech on accreditation soon.';

  ask = function (q) {
    q = String(q || '').trim(); if (!q) return;
    var t = q.toLowerCase();
    if (q.length < 2) return baseAsk(q);
    if (pending) { var w0 = words(t); if (w0 <= 6 && YES.test(t)) { clearChips(); return checkAnswer(true, q); } if (w0 <= 6 && NO.test(t)) { clearChips(); return checkAnswer(false, q); } pending = null; }
    var mine = ++seq; lastQ = q; stopThink(); clearChips();
    var wc = words(t), pdfQ = !!pdfCtx() && /\b(pdf|document|summar\w*|this file|this post|main points?|key points?)\b/.test(t);   // about the PDF the learner asked Ova to read
    if (!pdfQ && ACCQ.test(t)) {
      say('me', q);
      return setTimeout(function () { if (mine !== seq) return; say('bot', ACCA); speak(ACCA); HIST.push({ role: 'user', content: q }, { role: 'assistant', content: ACCA }); HIST = HIST.slice(-12); }, 450);
    }
    if (pdfQ) {   // PDFs are always read by the built-in helper: instant, free, and it never depends on the AI being reachable
      say('me', q);
      return setTimeout(function () {
        if (mine !== seq) return;
        var r = pdfAnswer(pdfCtx(), q); say('bot', r); speak(spoken(r));
        HIST.push({ role: 'user', content: q }, { role: 'assistant', content: r }); HIST = HIST.slice(-12);
      }, 450);
    }
    if (aiOff) {   // no AI on this server: the offline bot answers, searching the learner's own lessons when it has no ready answer
      say('me', q);
      return setTimeout(function () { if (mine !== seq || (!pdfQ && command(q))) return; var r = offline(q); say('bot', r); speak(spoken(r)); HIST.push({ role: 'user', content: q }, { role: 'assistant', content: r }); HIST = HIST.slice(-12); }, 450);
    }
    if (!pdfQ && isAppQ(t) && wc <= 5 && SIMPLE.test(t) && !(EXPQ.test(t) && !APPW.test(t))) {   // short app lookups: instant exact answers from the offline bot
      say('me', q);
      return setTimeout(function () { if (mine !== seq || command(q)) return; var r = (window.brainApp || brain)(q); say('bot', r); speak(r); HIST.push({ role: 'user', content: q }, { role: 'assistant', content: r }); HIST = HIST.slice(-12); }, 450);
    }
    say('me', q);
    document.dispatchEvent(new Event('ova:thinking'));
    if (Date.now() - lastT > 20 * 60 * 1000) HIST = [];
    lastT = Date.now();
    setTimeout(function () {
      if (mine !== seq) return;
      // short commands: open games, quiz me, jokes, stories, install...
      if (!pdfQ && (wc <= 7 || (window.isOpenCmd && window.isOpenCmd(q))) && command(q)) return;
      var nm = (typeof CN !== 'undefined' ? CN || '' : '').trim().split(' ')[0];
      var fr = !pdfQ && window.funReply && window.funReply(q, nm);
      if (fr) { HIST.push({ role: 'user', content: q }, { role: 'assistant', content: fr }); return reply(fr, mine); }
      var typ = null;
      if (fullChatShowing()) { typ = document.createElement('div'); typ.className = 'cm typ'; typ.textContent = '...'; $('cmsgs').appendChild(typ); $('cmsgs').scrollTop = 1e6; }
      think.push(setTimeout(function () { if (mine === seq) { document.dispatchEvent(new Event('ova:thinking-long')); if (typ && typ.parentNode) typ.textContent = 'Thinking it through...'; } }, 6000));
      var done = false;
      var guard = new Promise(function (_, rej) { think.push(setTimeout(function () { rej(new Error('slow')); }, 100000)); });
      Promise.race([window.LNAPI('/api/bot/chat', { q: q, hist: HIST.slice(-10), focus: focus() }), guard]).then(function (j) {
        if (done) return; done = true; stopThink();
        HIST.push({ role: 'user', content: q }); HIST = HIST.slice(-12);
        reply(j.reply || offline(q), mine, j);
      }).catch(function (e) {
        if (done) return; done = true; stopThink();
        var m = String(e && e.message || '');
        if (m === 'off') aiOff = true;
        var soft = /second to catch up|chatted a lot/.test(m);
        if (!soft) { HIST.push({ role: 'user', content: q }); HIST = HIST.slice(-12); }
        reply(soft ? m : offline(q), mine);
      });
    }, 350);
  };
})();
