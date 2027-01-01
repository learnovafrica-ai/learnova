/* learnOVA essay tests in Practice: the bot reads the question, the learner writes, the server marks it. */
(function () {
  var host = document.getElementById('practice'); if (!host) return;
  var T = ['Explain "%s" in your own words and why it matters in %c.', 'Give a real-life example of "%s" from %c and explain what you would do.', 'What mistakes do people make with "%s" in %c, and how can they be avoided?'];
  var list = [], k = 0, v = 0;
  function title(s) { var d = document.createElement('div'); d.innerHTML = String(s).replace(/^@/, '').split(/<br\s*\/?>/i)[0]; var t = d.textContent.trim(), m = t.match(/^(.{3,90}?)(:|\.\s|$)/); return (m ? m[1] : t.slice(0, 80)).replace(/[.]+$/, ''); }
  function all() {
    var out = [];
    try { courses.forEach(function (c) { var ts = []; (D[c.id] || []).forEach(function (l) { l.forEach(function (s) { if (s.indexOf('|') < 0) ts.push(title(s)); }); }); if (ts.length) out.push({ n: c.t, t: ts }); }); } catch (e) { }
    try { FREE.forEach(function (c) { out.push({ n: c.t + ' (free)', t: c.topics.map(function (x) { return x.t; }) }); }); } catch (e) { }
    return out;
  }
  var el = document.createElement('details'); el.className = 'lesson es-box';
  el.innerHTML = '<summary>Essay test</summary><select class="es-c" aria-label="Course" style="width:100%;margin-top:12px"></select><select class="es-t" aria-label="Topic" style="width:100%;margin-top:8px"></select><p class="es-q"></p><button type="button" class="mini" data-e="read">Read question</button> <button type="button" class="mini" data-e="next">Another question</button>' +
    '<textarea rows="8" maxlength="4000" aria-label="Your essay" placeholder="Write at least 80 words. Give your point, reasons, an example and a conclusion." style="width:100%;box-sizing:border-box;margin:10px 0"></textarea>' +
    '<p class="mute es-n"></p><button type="button" class="mini" data-e="mark">Mark my essay</button><div class="es-r" role="status"></div>';
  var qEl = el.querySelector('.es-q'), ta = el.querySelector('textarea'), n = el.querySelector('.es-n'), out = el.querySelector('.es-r');
  var cs = el.querySelector('.es-c'), ts = el.querySelector('.es-t');
  function opts(sel, a) { sel.textContent = ''; a.forEach(function (x, n) { var o = document.createElement('option'); o.value = n; o.textContent = x; sel.appendChild(o); }); }
  function question() { var c = list[+cs.value]; return c ? T[v % T.length].replace('%s', function () { return c.t[k]; }).replace('%c', function () { return c.n; }) : ''; }
  function fresh() { ta.value = ''; out.textContent = ''; show(); }
  function fill() { if (list.length) return; list = all(); if (!list.length) return; opts(cs, list.map(function (c) { return c.n; })); opts(ts, list[0].t); show(); }
  cs.onchange = function () { k = 0; opts(ts, list[+cs.value].t); fresh(); };
  ts.onchange = function () { k = +ts.value; fresh(); };
  function show() { qEl.textContent = question(); n.textContent = (ta.value.trim().match(/\S+/g) || []).length + ' words'; }
  function voice(t) { try { speak(t); } catch (e) { } }
  ta.oninput = show;
  el.onclick = function (ev) {
    var a = ev.target.getAttribute('data-e'); if (!a) return;
    if (a === 'read') return voice(question());
    if (a === 'next') { if (!list.length) return; v++; if (v % T.length === 0) k = (k + 1) % list[+cs.value].t.length; ts.value = k; fresh(); return voice(question()); }
    if ((ta.value.trim().match(/\S+/g) || []).length < 80) { out.textContent = 'Write at least 80 words first.'; return; }
    var b = ev.target; b.disabled = true; out.textContent = 'Reading and marking your essay...';
    var asked = question();
    window.LNAPI('/api/essay/mark', { q: asked, essay: ta.value }).then(function (r) {
      b.disabled = false; if (asked !== question()) return;
      var h = (r.ai ? 'Your mark: ' : 'Basic check only: ') + r.score + ' out of 100.';
      var lines = r.checks.map(function (c) { return (c.met ? 'Good: ' : 'Improve: ') + c.note; }).concat(r.summary);
      out.textContent = ''; [h].concat(lines).forEach(function (t) { var p = document.createElement('p'); p.textContent = t; out.appendChild(p); });
      voice(h + ' ' + r.summary);
    }, function (e) { b.disabled = false; out.textContent = (e && e.message) || 'I could not mark it just now. Sign in and try again.'; });
  };
  function place() { if (el.parentNode !== host) host.appendChild(el); fill(); }
  show(); place(); new MutationObserver(place).observe(host, { childList: true });
})();
