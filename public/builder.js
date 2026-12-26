/* learnOVA Builder mode: after a course, the student builds something real, OVA reviews it against a checklist,
   and a passed build earns a Builder badge and a portfolio entry. Screen id "build". API: /api/build/list|get|save|submit */
(function () {
  var work = document.getElementById('work');
  if (!work || typeof go !== 'function') return;
  var sec = document.createElement('section');
  sec.className = 'view'; sec.id = 'build';
  work.parentNode.insertBefore(sec, work);

  var S = { cat: '', chal: null, ch: null, list: null, ai: false, filter: 'open', c: 0, P: null, B: null, dirty: false, timer: null, ptimer: null, saving: null };
  function $(i) { return document.getElementById(i); }
  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function say(m) { if (typeof toast === 'function') try { toast(m); return; } catch (e) { } }
  function api(p, b) { return window.LNAPI ? window.LNAPI(p, b || {}) : Promise.reject(new Error('Builder needs the online app.')); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  var css = document.createElement('style');
  css.textContent =
    '#build .bhero{border-radius:22px;overflow:hidden;background:#101f37;margin:4px 0 0}#build .bhero img{display:block;width:100%;height:190px;object-fit:cover;object-position:50% 40%}#build .bhb{padding:14px 18px 16px;color:#fff}#build .bhb b{display:block;font-size:20px}#build .bhb span{font-size:13px;opacity:.8}' +
    '#build .bsec{margin:18px 2px 8px;font-size:18px}#build .bsec small{display:block;color:var(--mute);font-weight:400;font-size:13px;margin-top:2px}' +
    '#build .btiles{display:grid;grid-template-columns:1fr 1fr;gap:12px}#build .btile{border:0;background:none;color:var(--text);font-family:inherit;text-align:left;padding:0;cursor:pointer;border-radius:20px}' +
    '#build .btile img{display:block;width:100%;aspect-ratio:5/4;object-fit:cover;border-radius:20px;border:3px solid transparent;box-sizing:border-box}#build .btile.on img{border-color:var(--orange)}' +
    '#build .btile b{display:block;font-size:16px;margin:8px 2px 0}#build .btile span{display:block;color:var(--mute);font-size:13px;margin:1px 2px 0}' +
    '#build .bchal{display:block;width:100%;text-align:left;border:0;background:var(--card);color:var(--text);font-family:inherit;border-radius:22px;padding:14px;cursor:pointer;margin-top:14px}' +
    '#build .bchal img{display:block;width:100%;height:150px;object-fit:cover;border-radius:16px;margin:10px 0}#build .bchal h3{margin:8px 0 2px;font-size:19px}' +
    '#build .bchal .bem{display:grid;place-items:center;height:110px;border-radius:16px;margin:10px 0;font-size:48px;background:linear-gradient(160deg,#ec7a26,#c8591a)}' +
    '#build .bday{display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-top:1px solid var(--line)}#build .bday:first-of-type{border-top:0}' +
    '#build .bday input{flex:none;width:22px;height:22px;margin-top:2px;accent-color:var(--orange)}#build .bday b{display:block;font-size:15px}#build .bday span{color:var(--mute);font-size:14px;line-height:1.45}' +
    '#build .bsum{display:flex;align-items:center;gap:14px;background:var(--card);border-radius:22px;padding:16px;margin:14px 0}' +
    '#build .bsum b{font-size:17px;display:block}#build .bsum span{color:var(--mute);font-size:13px}' +
    '#build .bring{flex:none;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;font-weight:800;color:var(--text)}' +
    '#build .bchips{display:flex;gap:8px;overflow-x:auto;margin:8px 0 14px}' +
    '#build .bchips .chip.on{background:var(--btn);color:var(--btn-ink)}' +
    '#build .bcard{display:block;width:100%;text-align:left;border:0;background:var(--card);color:var(--text);font-family:inherit;border-radius:22px;padding:16px;margin-bottom:12px;cursor:pointer}' +
    '#build .bcard.lock{opacity:.62}' +
    '#build .bcard h3{margin:6px 0 4px;font-size:18px}#build .bcard p{margin:0 0 10px;color:var(--mute);font-size:14px;line-height:1.45}' +
    '#build .btag{display:inline-block;font-size:12px;font-weight:800;padding:3px 10px;border-radius:999px;background:var(--c3);color:var(--text);margin-right:6px}' +
    '#build .btag.ok{background:var(--orange);color:#fff}' +
    '#build .bmeta{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px;color:var(--mute)}' +
    '#build .bback{display:block;border:0;background:none;color:var(--orange);font:800 15px inherit;font-family:inherit;padding:8px 0;cursor:pointer}' +
    '#build h2.bt{margin:4px 0 6px;font-size:24px;letter-spacing:-.3px}' +
    '#build .bbox{background:var(--card);border-radius:22px;padding:16px;margin:12px 0}' +
    '#build .bbox h4{margin:0 0 10px;font-size:16px}' +
    '#build .bstep{display:flex;gap:12px;align-items:flex-start;padding:9px 0;border-top:1px solid var(--line)}#build .bstep:first-of-type{border-top:0}' +
    '#build .bstep input{flex:none;width:22px;height:22px;margin-top:2px;accent-color:var(--orange)}' +
    '#build .bstep b{display:block;font-size:15px}#build .bstep span{color:var(--mute);font-size:14px;line-height:1.45}' +
    '#build label.bl{display:block;font-weight:800;font-size:15px;margin:14px 0 6px}' +
    '#build textarea,#build input.bin{width:100%;background:var(--rbox,var(--c2));color:var(--text);border:1px solid var(--line);border-radius:14px;padding:12px;font:16px/1.5 inherit;font-family:inherit}' +
    '#build textarea.code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:14px;line-height:1.5;min-height:260px;white-space:pre;overflow:auto;tab-size:2}' +
    '#build textarea:focus,#build input.bin:focus{outline:2px solid var(--orange);outline-offset:1px}' +
    '#build .bcount{font-size:12px;color:var(--mute);text-align:right;margin-top:3px}#build .bcount.ok{color:var(--orange)}' +
    '#build .btabs{display:flex;gap:8px;margin-bottom:10px}#build .btabs button{border:0;background:var(--c2);color:var(--text);font:800 14px inherit;font-family:inherit;padding:9px 16px;border-radius:999px;cursor:pointer}' +
    '#build .btabs button.on{background:var(--btn);color:var(--btn-ink)}' +
    '#build iframe.bprev{width:100%;height:360px;border:1px solid var(--line);border-radius:14px;background:#fff}' +
    '#build pre.bout{margin:10px 0 0;background:#0c1525;color:#e8e8e8;border-radius:14px;padding:12px;font:13px/1.5 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;word-break:break-word;max-height:260px;overflow:auto}' +
    '#build .bsm{border:0;background:var(--c2);color:var(--text);font:800 14px inherit;font-family:inherit;padding:10px 16px;border-radius:999px;cursor:pointer;margin:10px 8px 0 0}' +
    '#build .bsave{font-size:13px;color:var(--mute);text-align:center;margin:8px 0}' +
    '#build .bchk{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid var(--line);font-size:15px;line-height:1.45}#build .bchk:first-of-type{border-top:0}' +
    '#build .bchk i{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:800;font-size:14px;background:var(--c3);color:var(--text)}' +
    '#build .bchk.y i{background:var(--orange);color:#fff}#build .bchk small{display:block;color:var(--mute);font-size:13px}' +
    '#build .bres{border-radius:22px;padding:18px;margin:14px 0;background:var(--card);border:2px solid var(--line)}' +
    '#build .bres.pass{border-color:var(--orange);background:linear-gradient(160deg,#ec7a26,#c8591a);color:#fff}' +
    '#build .bres.pass .bchk,#build .bres.pass .bchk small{color:#fff;border-color:#ffffff44}#build .bres.pass .bchk i{background:#fff;color:#c8591a}' +
    '#build .bres h3{margin:0 0 4px;font-size:21px}#build .bres p{margin:6px 0 10px;line-height:1.5}' +
    '#build .bwarn{color:#e0a040;font-size:14px;margin:8px 0}' +
    '@media (prefers-reduced-motion:no-preference){#build .bspin{display:inline-block;animation:bspin 1s linear infinite}@keyframes bspin{to{transform:rotate(360deg)}}}';
  document.head.appendChild(css);

  /* ---------- list ---------- */
  function kindLabel(k) { return k === 'web' ? 'Code editor with live preview' : k === 'python' ? 'Python editor' : 'Guided write-up'; }
  function loadList() {
    sec.innerHTML = hero() + '<p class="mute" style="margin:14px 2px">Loading your builds...</p>';
    var cp = api('/api/challenge/get').then(function (d) { S.chal = d; }).catch(function () { S.chal = null; });
    return api('/api/build/list').then(function (d) { S.list = d.list; S.ai = !!d.ai; return cp; }).then(drawList).then(function () { if (S.wantChal) { S.wantChal = false; openChallenge(); } })
      .catch(function (e) { sec.innerHTML = hero() + '<div class="bbox"><b>Could not load.</b><p class="mute">' + esc(e.message) + '</p><button class="bsm" id="bretry">Try again</button></div>'; var r = $('bretry'); if (r) r.onclick = loadList; });
  }
  function hero() {
    return '<div class="bhero"><img src="/img/builder-hero.jpg" alt=""><div class="bhb"><b>Builder mode</b><span>Build something real after each course</span></div></div>';
  }
  var CATS = [['app', 'Build an app', 'Beginner to advanced'], ['business', 'Start a business', 'Business projects'], ['website', 'Create a website', 'Digital skills'], ['electronics', 'Build electronics', 'Hands-on engineering']];
  function tiles(L) {
    var h = '<h3 class="bsec">Real-world projects<small>Pick something you want to create.</small></h3><div class="btiles">';
    CATS.forEach(function (c) {
      var n = L.filter(function (x) { return x.cat === c[0]; }).length;
      h += '<button class="btile' + (S.cat === c[0] ? ' on' : '') + '" data-cat="' + c[0] + '"><img src="/img/lib-' + c[0] + '.jpg" alt="" loading="lazy"><b>' + c[1] + '</b><span>' + c[2] + ' &middot; ' + n + '</span></button>';
    });
    return h + '</div>' + (S.cat ? '<button class="bsm" data-cat="">Show all projects</button>' : '') + '<h3 class="bsec">' + (S.cat ? esc((CATS.filter(function (c) { return c[0] === S.cat; })[0] || ['', 'Projects'])[1]) : 'Course projects') + '</h3>';
  }
  function daysLeft(ms) { var d = Math.ceil((ms - Date.now()) / 864e5); return d <= 1 ? 'Ends today' : d + ' days left'; }
  function challCard() {
    var d = S.chal; if (!d) return '';
    var c = d.ch, b = d.build || {};
    return '<button class="bchal" id="bchal"><span class="btag ok">Weekly Builder Challenge</span><span class="btag">' + esc(c.level) + '</span>' + (b.pass ? '<span class="btag ok">Done &#10003;</span>' : '') +
      (c.img ? '<img src="' + esc(c.img) + '" alt="">' : '<div class="bem" aria-hidden="true">' + c.em + '</div>') +
      '<h3>' + esc(c.title) + '</h3><div class="bmeta"><span>' + esc(c.mission) + '</span></div><div class="bmeta" style="margin-top:6px"><span>' + daysLeft(d.ends) + '</span><span>&bull; ' + d.done + ' completed so far</span></div></button>';
  }
  function drawList() {
    var L = S.list || [], built = L.filter(function (x) { return x.pass; }).length, open = L.filter(function (x) { return x.open; }).length;
    var pct = open ? Math.round(built / open * 100) : 0;
    var rows = L.filter(function (x) { return S.filter === 'all' ? true : S.filter === 'built' ? x.pass : x.open && !x.pass; });
    if (S.cat) rows = rows.filter(function (x) { return x.cat === S.cat; });
    rows.sort(function (a, b) { return (b.open - a.open) || (b.started - a.started) || (a.c - b.c); });
    var h = hero() + challCard() + tiles(L);
    h += '<div class="bsum"><div class="bring" style="background:conic-gradient(var(--orange) ' + pct * 3.6 + 'deg,var(--c3) 0)"><span style="background:var(--card);width:46px;height:46px;border-radius:50%;display:grid;place-items:center">' + built + '</span></div>' +
      '<div><b>' + built + ' built, ' + Math.max(0, open - built) + ' ready to build</b><span>' + (open ? 'Each passed build adds a badge and a portfolio entry.' : 'Finish all four levels of a Premium course to unlock your first build.') + '</span></div></div>';
    h += '<div class="bchips">' + [['open', 'Ready to build'], ['built', 'Built'], ['all', 'Premium courses']].map(function (f) { return '<button class="chip' + (S.filter === f[0] ? ' on' : '') + '" data-bf="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div>';
    if (!rows.length) h += '<div class="bbox"><b>' + (S.filter === 'built' ? 'Nothing built yet.' : S.filter === 'open' ? 'No builds unlocked yet.' : 'No projects.') + '</b><p class="mute" style="margin:6px 0 0">' + (S.filter === 'all' ? '' : 'Finish all four levels of a Premium course and its project appears here.') + '</p></div>';
    rows.forEach(function (x) {
      h += '<button class="bcard' + (x.open ? '' : ' lock') + '" data-bc="' + x.c + '"><span class="btag">' + esc(x.course) + '</span>' +
        (x.pass ? '<span class="btag ok">Built &#10003; ' + (x.score != null ? x.score + '%' : '') + '</span>' : !x.open ? '<span class="btag">&#128274; Locked</span>' : x.started ? '<span class="btag">In progress</span>' : '') +
        '<h3>' + esc(x.title) + '</h3><p>' + esc(x.blurb) + '</p><div class="bmeta"><span>' + esc(kindLabel(x.kind)) + '</span><span>&bull; ' + esc(x.time) + '</span></div></button>';
    });
    sec.innerHTML = h;
  }
  sec.addEventListener('click', function (e) {
    var f = e.target.closest('[data-bf]'); if (f) { S.filter = f.dataset.bf; drawList(); return; }
    var ct = e.target.closest('[data-cat]'); if (ct) { S.cat = (S.cat === ct.dataset.cat) ? '' : ct.dataset.cat; if (S.cat) S.filter = 'all'; drawList(); return; }
    if (e.target.closest('#bchal')) { openChallenge(); return; }
    var c = e.target.closest('[data-bc]');
    if (c) {
      var x = (S.list || []).filter(function (i) { return i.c === +c.dataset.bc; })[0];
      if (x && !x.open) { say(x.std ? 'Add Premium to ' + x.course + ' to unlock this build' : 'Finish ' + x.course + ' to unlock this build'); return; }
      openProject(+c.dataset.bc);
    }
  });

  /* ---------- project ---------- */
  function openProject(c) {
    S.c = c; sec.innerHTML = '<button class="bback" id="bback">&lsaquo; All builds</button><p class="mute">Opening your project...</p>';
    $('bback').onclick = back;
    window.scrollTo(0, 0);
    api('/api/build/get', { course: c }).then(function (d) {
      S.P = d.project; S.B = d.build; S.ai = !!d.ai;
      var bk = ls('ln_bld_' + c), loc = null; try { loc = bk ? JSON.parse(bk) : null; } catch (e) { }
      if (loc && loc.at > (d.build.saved || 0) && !d.build.pass && Object.keys(d.build.f || {}).every(function (k) { return !d.build.f[k]; }) && !d.build.code) { S.B.f = loc.f || {}; S.B.code = loc.code || ''; S.B.link = loc.link || ''; S.B.steps = loc.steps || []; }
      if (S.P.kind !== 'doc' && !S.B.code) S.B.code = S.P.starter || '';
      drawProject();
    }).catch(function (e) { sec.innerHTML = '<button class="bback" id="bback">&lsaquo; All builds</button><div class="bbox"><b>' + esc(e.message) + '</b></div>'; $('bback').onclick = back; });
  }
  function back() { flush().then(function () { loadList(); }); }
  function drawProject() {
    var P = S.P, B = S.B, h = '';
    h += '<button class="bback" id="bback">&lsaquo; All builds</button>';
    h += '<span class="btag">' + esc(P.course) + '</span>' + (B.pass ? '<span class="btag ok">Built &#10003;</span>' : '');
    h += '<h2 class="bt">' + esc(P.title) + '</h2><p class="mute" style="margin:0 0 4px;line-height:1.5">' + esc(P.blurb) + '</p>';
    h += '<div class="bmeta" style="margin:6px 0 10px"><span>' + esc(kindLabel(P.kind)) + '</span><span>&bull; ' + esc(P.time) + '</span></div>';
    h += '<div class="bbox"><h4>You will hand in</h4><div>' + esc(P.deliverable) + '</div></div>';
    h += '<div class="bbox"><h4>Steps</h4>' + P.steps.map(function (s, i) { return '<label class="bstep"><input type="checkbox" data-st="' + i + '"' + (B.steps && B.steps[i] ? ' checked' : '') + '><div><b>' + esc(s.t) + '</b><span>' + esc(s.d) + '</span></div></label>'; }).join('') + '</div>';
    h += '<div class="bbox"><h4>Your build</h4>';
    if (P.kind === 'web') {
      h += '<div class="btabs" role="tablist"><button class="on" data-bt="code" role="tab">Code</button><button data-bt="prev" role="tab">Preview</button></div>' +
        '<div id="bpcode"><textarea class="code" id="bcode" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Your HTML, CSS and JavaScript"></textarea></div>' +
        '<div id="bpprev" hidden><iframe class="bprev" id="bifr" title="Preview of your page" sandbox="allow-scripts allow-forms allow-modals"></iframe></div>';
    } else if (P.kind === 'python') {
      h += '<textarea class="code" id="bcode" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Your Python code"></textarea>' +
        '<button class="bsm" id="brun">&#9654; Run</button><span class="mute" style="font-size:12px">Runs on your phone. The first run loads Python (about 10 MB).</span><pre class="bout" id="bout" hidden></pre>';
    }
    P.fields.forEach(function (f) {
      h += '<label class="bl" for="bf_' + esc(f.k) + '">' + esc(f.label) + '</label><textarea id="bf_' + esc(f.k) + '" data-f="' + esc(f.k) + '" rows="' + (f.min > 140 ? 6 : 3) + '" placeholder="' + esc(f.hint) + '"></textarea><div class="bcount" id="bc_' + esc(f.k) + '"></div>';
    });
    h += '<label class="bl" for="blink">Link to your finished work (optional)</label><input class="bin" id="blink" type="url" inputmode="url" placeholder="https://..." autocapitalize="off">';
    h += '</div>';
    h += '<div class="bbox"><h4>What OVA will check</h4>' + P.checks.map(function (c) { return '<div class="bchk"><i>&bull;</i><div>' + esc(c) + '</div></div>'; }).join('') + '</div>';
    h += '<div id="bresult"></div>';
    h += '<button class="btn" id="bsubmit">' + (B.pass ? 'Submit again to improve' : 'Submit for review') + '</button>';
    h += '<div class="bsave" id="bsave">' + (S.B.left != null ? S.B.left + ' reviews left today. ' : '') + 'Your work saves as you type.</div>';
    sec.innerHTML = h;
    $('bback').onclick = back;
    var code = $('bcode'); if (code) code.value = B.code || '';
    P.fields.forEach(function (f) { var t = $('bf_' + f.k); if (t) t.value = (B.f || {})[f.k] || ''; count(f); });
    $('blink').value = B.link || '';
    if (B.rev) drawResult(B.rev, false);
    if (P.kind === 'web') preview(true);
  }
  function count(f) {
    var t = $('bf_' + f.k), c = $('bc_' + f.k); if (!t || !c) return;
    var n = t.value.trim().length, need = Math.floor(f.min * 0.8);
    c.textContent = n + ' characters' + (n >= need ? ' \u2713' : ' (aim for ' + f.min + '+)'); c.className = 'bcount' + (n >= need ? ' ok' : '');
  }
  function gather() {
    var f = {}; S.P.fields.forEach(function (x) { var t = $('bf_' + x.k); f[x.k] = t ? t.value : ''; });
    var st = [].map.call(sec.querySelectorAll('[data-st]'), function (i) { return i.checked; });
    return { course: S.c, f: f, code: $('bcode') ? $('bcode').value : '', link: $('blink') ? $('blink').value.trim() : '', steps: st };
  }
  function setSaved(t) { var s = $('bsave'); if (s) s.textContent = t; }
  function persist() {
    if (!S.P) return Promise.resolve();
    var b = gather(); ls('ln_bld_' + S.c, JSON.stringify({ f: b.f, code: b.code, link: b.link, steps: b.steps, at: Date.now() }));
    setSaved('Saving...');
    S.saving = api('/api/build/save', b).then(function () { S.dirty = false; setSaved('Saved'); }).catch(function (e) { setSaved('Not saved yet (' + e.message + '). It is kept on this phone.'); });
    return S.saving;
  }
  function flush() { if (S.timer) { clearTimeout(S.timer); S.timer = null; } return S.dirty ? persist() : (S.saving || Promise.resolve()); }
  function changed() { S.dirty = true; setSaved('Typing...'); if (S.timer) clearTimeout(S.timer); S.timer = setTimeout(function () { S.timer = null; persist(); }, 1200); }

  sec.addEventListener('input', function (e) {
    var t = e.target; if (!S.P) return;
    if (t.id === 'bcode') { if (S.P.kind === 'web') { clearTimeout(S.ptimer); S.ptimer = setTimeout(function () { preview(false); }, 500); } changed(); }
    else if (t.dataset && t.dataset.f) { S.P.fields.forEach(function (f) { if (f.k === t.dataset.f) count(f); }); changed(); }
    else if (t.id === 'blink') changed();
  });
  sec.addEventListener('change', function (e) { if (e.target.dataset && e.target.dataset.st != null) changed(); });
  sec.addEventListener('click', function (e) {
    var tb = e.target.closest('[data-bt]');
    if (tb) {
      [].forEach.call(sec.querySelectorAll('[data-bt]'), function (b) { b.classList.toggle('on', b === tb); });
      var showPrev = tb.dataset.bt === 'prev'; $('bpcode').hidden = showPrev; $('bpprev').hidden = !showPrev; if (showPrev) preview(false);
      return;
    }
    if (e.target.id === 'brun') runPy();
    if (e.target.id === 'bsubmit') submit();
  });

  /* ---------- live preview (web) ---------- */
  function preview() { var fr = $('bifr'), c = $('bcode'); if (fr && c) fr.srcdoc = c.value; }

  /* ---------- run Python in the browser (Pyodide, loaded only when asked) ---------- */
  var PYV = 'v0.26.4';
  function loadPy() {
    if (window._lnPy) return window._lnPy;
    window._lnPy = new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/pyodide/' + PYV + '/full/pyodide.js';
      s.onload = function () { window.loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/' + PYV + '/full/' }).then(res, rej); };
      s.onerror = function () { rej(new Error('Could not load Python. Check your internet and try again.')); };
      document.head.appendChild(s);
    });
    window._lnPy.catch(function () { window._lnPy = null; });
    return window._lnPy;
  }
  function runPy() {
    var out = $('bout'), btn = $('brun'); if (!out) return;
    out.hidden = false; out.textContent = 'Loading Python (first time only)...'; btn.disabled = true;
    loadPy().then(function (py) {
      py.globals.set('__src', $('bcode').value);
      py.globals.set('__ask', function (m) { return window.prompt(m || 'Enter a value') || ''; });
      var res = py.runPython(
        'import sys, io, builtins\n_o = io.StringIO()\nsys.stdout = _o\nsys.stderr = _o\nbuiltins.input = lambda p="": __ask(p)\n' +
        'try:\n    exec(compile(__src, "main.py", "exec"), {"__name__": "__main__"})\nexcept BaseException:\n    import traceback\n    traceback.print_exc()\nfinally:\n    sys.stdout = sys.__stdout__\n    sys.stderr = sys.__stderr__\n_o.getvalue()');
      out.textContent = res || '(The program printed nothing.)';
    }).catch(function (e) { out.textContent = e.message; }).then(function () { btn.disabled = false; });
  }

  /* ---------- submit and result ---------- */
  function submit() {
    var btn = $('bsubmit'); if (!btn || btn.disabled) return;
    btn.disabled = true; btn.innerHTML = '<span class="bspin">&#9881;</span> OVA is reviewing your work...';
    flush().then(function () { return persist(); }).then(function () { return api('/api/build/submit', { course: S.c }); }).then(function (d) {
      S.B.rev = d.rev; S.B.pass = S.B.pass || d.rev.pass; S.B.left = d.left;
      drawResult(d.rev, true, d);
      if (d.first) say('Builder badge earned!'); else if (d.rev.pass) say('Passed again'); else say('Almost there. Improve and submit again.');
      btn.textContent = 'Submit again to improve'; setSaved(d.left + ' reviews left today.');
    }).catch(function (e) {
      btn.textContent = S.B.pass ? 'Submit again to improve' : 'Submit for review';
      var r = $('bresult'); if (r) { r.innerHTML = '<div class="bwarn" role="alert">' + esc(e.message) + '</div>'; r.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    }).then(function () { btn.disabled = false; });
  }
  function drawResult(rev, scroll, d) {
    var r = $('bresult'); if (!r) return;
    var pass = rev.pass, h = '<div class="bres' + (pass ? ' pass' : '') + '" role="status">';
    h += '<h3>' + (pass ? '&#128736; Builder badge earned' : 'Not there yet') + ' &middot; ' + rev.score + '%</h3>';
    h += '<p>' + esc(rev.summary) + '</p>';
    h += rev.checks.map(function (c) { return '<div class="bchk' + (c.met ? ' y' : '') + '"><i>' + (c.met ? '&#10003;' : '&times;') + '</i><div>' + esc(c.t) + '<small>' + esc(c.note) + '</small></div></div>'; }).join('');
    if (pass) h += '<p style="margin-top:12px">' + (d && d.added ? 'This build was added to your portfolio. ' : 'It shows on your portfolio. ') + 'Open it from Work, then Portfolio, and publish it to share.</p><button class="bsm" id="bport">Open my portfolio</button>';
    else h += '<p style="margin-top:12px">You need ' + (rev.ai ? '70' : '80') + '% to pass. Fix the points with a cross and submit again.</p>';
    if (!rev.ai) h += '<p class="mute" style="font-size:12px;margin:8px 0 0">This was a quick key-point check. Full OVA reviews switch on when the app has its AI key set.</p>';
    h += '</div>';
    r.innerHTML = h;
    var p = $('bport'); if (p) p.onclick = function () { try { window.WT = 'pf'; } catch (e) { } go('work'); };
    if (scroll) r.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }


  /* ---------- Weekly Builder Challenge ---------- */
  function openChallenge() {
    window.scrollTo(0, 0); S.P = null;
    var d = S.chal; if (!d) return;
    S.ch = { w: d.ch.w, f: (d.build.f || {}), link: d.build.link || '', days: d.build.days || [], dirty: false, timer: null, saving: null };
    var bk = ls('ln_chal_' + d.ch.w), loc = null; try { loc = bk ? JSON.parse(bk) : null; } catch (e) { }
    if (loc && loc.at > 0 && !d.build.pass && !Object.keys(S.ch.f).some(function (k) { return S.ch.f[k]; })) { S.ch.f = loc.f || {}; S.ch.link = loc.link || ''; S.ch.days = loc.days || []; }
    var c = d.ch, B = d.build, h = '<button class="bback" id="cback">&lsaquo; All builds</button>';
    h += '<span class="btag ok">Weekly Builder Challenge</span><span class="btag">' + esc(c.level) + '</span>' + (B.pass ? '<span class="btag ok">Done &#10003;</span>' : '');
    if (c.img) h += '<img src="' + esc(c.img) + '" alt="" style="display:block;width:100%;height:170px;object-fit:cover;border-radius:18px;margin:12px 0 0">';
    h += '<h2 class="bt" style="margin-top:12px">' + esc(c.title) + '</h2><p class="mute" style="margin:0 0 4px;line-height:1.5"><b style="color:var(--text)">Mission:</b> ' + esc(c.mission) + '</p>';
    h += '<div class="bmeta" style="margin:6px 0 10px"><span>' + daysLeft(d.ends) + '</span><span>&bull; Open to everyone</span></div>';
    h += '<div class="bbox"><h4>Your 3 days</h4>' + c.days.map(function (x, i) { return '<label class="bday"><input type="checkbox" data-cd="' + i + '"' + (S.ch.days[i] ? ' checked' : '') + '><div><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span></div></label>'; }).join('') + '</div>';
    h += '<div class="bbox"><h4>Hand in your work</h4>';
    c.fields.forEach(function (f) { h += '<label class="bl" for="cf_' + esc(f.k) + '">' + esc(f.label) + '</label><textarea id="cf_' + esc(f.k) + '" data-cf="' + esc(f.k) + '" rows="4" placeholder="' + esc(f.ph) + '"></textarea><div class="bcount" id="cc_' + esc(f.k) + '"></div>'; });
    h += '<label class="bl" for="clink">Link to your finished work (optional)</label><input class="bin" id="clink" type="url" inputmode="url" placeholder="https://..." autocapitalize="off"></div>';
    h += '<div class="bbox"><h4>What OVA will check</h4>' + c.checks.map(function (t) { return '<div class="bchk"><i>&bull;</i><div>' + esc(t) + '</div></div>'; }).join('') + '</div>';
    h += '<div id="bresult"></div><button class="btn" id="csubmit">' + (B.pass ? 'Submit again to improve' : 'Submit for review') + '</button><div class="bsave" id="bsave">' + B.left + ' reviews left today. Your work saves as you type.</div>';
    sec.innerHTML = h; $('cback').onclick = function () { cflush().then(loadList); };
    c.fields.forEach(function (f) { var t = $('cf_' + f.k); if (t) t.value = S.ch.f[f.k] || ''; ccount(f); });
    $('clink').value = S.ch.link;
    if (B.rev) drawChalResult(B.rev, false);
  }
  function ccount(f) {
    var t = $('cf_' + f.k), c = $('cc_' + f.k); if (!t || !c) return;
    var n = t.value.trim().length, need = Math.floor(f.min * 0.8);
    c.textContent = n + ' characters' + (n >= need ? ' \u2713' : ' (aim for ' + f.min + '+)'); c.className = 'bcount' + (n >= need ? ' ok' : '');
  }
  function cgather() {
    var f = {}; S.chal.ch.fields.forEach(function (x) { var t = $('cf_' + x.k); f[x.k] = t ? t.value : ''; });
    return { f: f, link: $('clink') ? $('clink').value.trim() : '', days: [].map.call(sec.querySelectorAll('[data-cd]'), function (i) { return i.checked; }) };
  }
  function cpersist() {
    var b = cgather(); ls('ln_chal_' + S.ch.w, JSON.stringify({ f: b.f, link: b.link, days: b.days, at: Date.now() })); setSaved('Saving...');
    S.ch.saving = api('/api/challenge/save', b).then(function () { S.ch.dirty = false; setSaved('Saved'); }).catch(function (e) { setSaved('Not saved yet (' + e.message + '). It is kept on this phone.'); });
    return S.ch.saving;
  }
  function cflush() { if (!S.ch) return Promise.resolve(); if (S.ch.timer) { clearTimeout(S.ch.timer); S.ch.timer = null; } return S.ch.dirty ? cpersist() : (S.ch.saving || Promise.resolve()); }
  function cchanged() { S.ch.dirty = true; setSaved('Typing...'); if (S.ch.timer) clearTimeout(S.ch.timer); S.ch.timer = setTimeout(function () { S.ch.timer = null; cpersist(); }, 1200); }
  sec.addEventListener('input', function (e) {
    var t = e.target; if (!S.ch || !t.id) return;
    if (t.dataset && t.dataset.cf) { S.chal.ch.fields.forEach(function (f) { if (f.k === t.dataset.cf) ccount(f); }); cchanged(); } else if (t.id === 'clink') cchanged();
  });
  sec.addEventListener('change', function (e) { if (S.ch && e.target.dataset && e.target.dataset.cd != null) cchanged(); });
  sec.addEventListener('click', function (e) { if (e.target.id === 'csubmit') csubmit(); });
  function csubmit() {
    var btn = $('csubmit'); if (!btn || btn.disabled) return;
    btn.disabled = true; btn.innerHTML = '<span class="bspin">&#9881;</span> OVA is reviewing your work...';
    cflush().then(cpersist).then(function () { return api('/api/challenge/submit', {}); }).then(function (d) {
      S.chal.build.pass = S.chal.build.pass || d.rev.pass; S.chal.done = d.done; drawChalResult(d.rev, true, d);
      say(d.first ? 'Challenge complete!' : d.rev.pass ? 'Passed again' : 'Almost there. Improve and submit again.');
      btn.textContent = 'Submit again to improve'; setSaved(d.left + ' reviews left today.');
    }).catch(function (e) {
      btn.textContent = S.chal.build.pass ? 'Submit again to improve' : 'Submit for review';
      var r = $('bresult'); if (r) { r.innerHTML = '<div class="bwarn" role="alert">' + esc(e.message) + '</div>'; r.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    }).then(function () { btn.disabled = false; });
  }
  function drawChalResult(rev, scroll, d) {
    drawResult(rev, false, d);
    var h = document.querySelector('#bresult .bres h3'); if (h && rev.pass) h.innerHTML = '&#127942; Challenge complete &middot; ' + rev.score + '%';
    if (scroll) { var r = $('bresult'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }

  /* ---------- wire into the app ---------- */
  var og = go;
  go = function (v) { if (v !== 'build') { try { if (S.dirty) flush(); if (S.ch && S.ch.dirty) cflush(); } catch (e) { } } og(v); if (v === 'build') { S.P = null; S.ch = null; loadList(); } };
  window.drawBuild = loadList;
  window.openWeeklyChallenge = function () { S.wantChal = true; go('build'); };
})();
