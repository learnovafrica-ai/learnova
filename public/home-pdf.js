/* Home card 2 (right after the photo card): a PDF feed that works like social media posts.
   Anyone signed in can post a PDF (with an optional caption). Every post shows who posted it, when,
   the PDF itself readable right there (no download first), and a like button.
   PDF only. PDF.js is bundled in /vendor/pdfjs (no CDN). */
(function () {
  var css =
    '#pdfcard{margin:12px 0 0}#pdfcard[hidden]{display:none}' +
    '@media(min-width:960px){#pdfcard{max-width:440px;margin-left:auto;margin-right:auto}}' +
    '.pdx,.pdx-new{color:var(--text,#222222);background:var(--card,#fff);border-top:1px solid var(--line,#e6e6e6);border-bottom:1px solid var(--line,#e6e6e6);margin-bottom:12px;overflow:hidden}' +
    '@media(min-width:960px){.pdx,.pdx-new{border:1px solid var(--line,#e6e6e6);border-radius:22px;box-shadow:0 10px 26px #1b1b1b33}}' +
    /* composer */
    '.pdx-new{padding:12px 14px}' +
    '.pdx-nr{display:flex;align-items:center;gap:12px}' +
    '.pdx-nb{flex:1;min-width:0;text-align:left;font:600 15px inherit;font-family:inherit;color:var(--mute,#707070);background:var(--c2,#f3f3f3);border:0;border-radius:999px;padding:12px 16px;cursor:pointer}' +
    '.pdx-nb:hover{background:var(--c3,#eaeaea)}' +
    '.pdx-np{flex:none;width:42px;height:42px;border-radius:50%;border:0;background:#d6403a;color:#fff;font:800 11px inherit;font-family:inherit;cursor:pointer;padding:0}' +
    '.pdx-nf{display:none;margin-top:12px}.pdx-new.open .pdx-nf{display:block}' +
    '.pdx-nf textarea{width:100%;box-sizing:border-box;min-height:74px;resize:vertical;font:15px/1.4 inherit;font-family:inherit;color:inherit;background:var(--c2,#f3f3f3);border:1px solid var(--line,#e6e6e6);border-radius:14px;padding:12px}' +
    '.pdx-pick{position:relative;display:flex;align-items:center;gap:10px;margin-top:10px;padding:10px 12px;border:2px dashed var(--line,#d3b19b);border-radius:14px;cursor:pointer}' +
    '.pdx-pick .pdx-ic{width:36px;height:36px;font-size:10px;border-radius:10px}' +
    '.pdx-pick span.n{flex:1;min-width:0;font-size:14px;font-weight:700;overflow-wrap:anywhere}.pdx-pick small{display:block;font-weight:500;color:var(--mute,#707070);font-size:12px}' +
    '.pdx-pick input{position:absolute;opacity:0;width:1px;height:1px}' +
    '.pdx-pick:focus-within{outline:3px solid #e97022;outline-offset:2px}' +
    '.pdx-na{display:flex;align-items:center;gap:10px;margin-top:12px}.pdx-na .msg{flex:1;font-size:13px;color:var(--mute,#707070)}' +
    '.pdx-na button{border:0;border-radius:999px;font:800 14px inherit;font-family:inherit;padding:11px 20px;cursor:pointer}' +
    '.pdx-na .go{background:var(--amber,#ab4e11);color:#fff}.pdx-na .go[disabled]{opacity:.5}.pdx-na .no{background:var(--c3,#eaeaea);color:var(--text,#222222)}' +
    /* post */
    '.pdx-h{display:flex;align-items:center;gap:12px;padding:12px 14px 6px}' +
    '.pdx-top-b{flex:none;width:46px;height:46px;border-radius:50%;border:0;background:var(--c3,#eaeaea);color:var(--text,#222222);display:grid;place-items:center;cursor:pointer;padding:0}.pdx-top-b:hover{background:var(--amber,#ab4e11);color:#fff}.pdx-top-b svg.pdx-s{width:22px;height:22px}' +
    '.pdx-who{flex:1;min-width:0}.pdx-who b{display:block;font-size:15px;line-height:1.2;overflow-wrap:anywhere}.pdx-who small{display:block;margin-top:2px;font-size:12px;color:var(--mute,#707070)}' +
    '.pdx-cap{padding:2px 14px 10px;font-size:15px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}' +
    '.pdx-file{display:flex;align-items:center;gap:10px;padding:8px 14px;background:var(--c2,#f3f3f3);border-top:1px solid var(--line,#e6e6e6)}' +
    '.pdx-ic{flex:none;width:34px;height:34px;border-radius:9px;background:#d6403a;color:#fff;display:grid;place-items:center;font:800 10px/1 inherit;font-family:inherit;letter-spacing:.4px}' +
    '.pdx-fn{flex:1;min-width:0}.pdx-fn b{display:block;font-size:13px;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pdx-fn small{font-size:12px;color:var(--mute,#707070)}' +
    '.pdx-b{flex:none;display:flex;gap:6px}' +
    '.pdx-b button,.pdx-ac button{border:0;background:var(--c3,#eaeaea);color:var(--text,#222222);cursor:pointer;padding:0;font-family:inherit}' +
    '.pdx-b button{width:46px;height:46px;border-radius:50%;display:grid;place-items:center}' +
    '.pdx-b button:hover{background:var(--amber,#ab4e11);color:#fff}' +
    'svg.pdx-s{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '.pdx button:focus-visible,.pdx-new button:focus-visible,.pdx-full button:focus-visible,.pdx-v:focus-visible{outline:3px solid #e97022;outline-offset:2px}' +
    '.pdx-heart{position:absolute;z-index:3;width:84px;height:84px;margin:-42px 0 0 -42px;color:#ff3b5c;pointer-events:none;animation:pdxh .8s ease-out forwards}.pdx-heart svg{width:100%;height:100%;fill:currentColor;filter:drop-shadow(0 4px 10px #0006)}' +
    '@keyframes pdxh{0%{transform:scale(.3);opacity:0}25%{transform:scale(1.15);opacity:1}60%{transform:scale(1);opacity:1}100%{transform:scale(1.2) translateY(-26px);opacity:0}}' +
    '.pdx-v{user-select:none;-webkit-user-select:none}' +
    '.pdx-oc,#pdfcard>.hh-body,#pdfcard>#dcard,#pdfcard>.row{margin-top:0;margin-bottom:12px}' +
    '.pdx-v{position:relative;display:flex;gap:12px;align-items:flex-start;height:auto;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;background:var(--c3,#e0e0e0);padding:12px;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;overscroll-behavior-y:auto;touch-action:pan-x pan-y;scrollbar-width:thin}' +
    '.pdx-pg{position:relative;flex:0 0 100%;scroll-snap-align:center;scroll-snap-stop:always;background:#fff;margin:0;box-shadow:0 2px 10px #0004;width:100%;max-width:900px;aspect-ratio:210/297}' +
    '.pdx-pg canvas{display:block;width:100%;height:100%}.pdx-pg:only-child{margin:0 auto}' +
    '.pdx-st{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:20px;font-size:14px;color:var(--mute,#707070)}' +
    '.pdx-st button{margin-top:10px;border:0;border-radius:999px;background:var(--amber,#ab4e11);color:#fff;font:700 14px inherit;font-family:inherit;padding:10px 18px;cursor:pointer}' +
    '.pdx-sp{width:26px;height:26px;border-radius:50%;border:3px solid #92929255;border-top-color:#e97022;animation:pdxs .8s linear infinite;margin:0 auto 8px}' +
    '@keyframes pdxs{to{transform:rotate(360deg)}}' +
    '.pdx-v{min-height:min(64vh,520px)}.pdx-full .pdx-v{min-height:0}' +
    '.pdx-v iframe{display:block;flex:0 0 100%;width:100%;height:min(64vh,520px);border:0;background:#fff}.pdx-full .pdx-v iframe{height:100%}' +
    '.pdx-ac{display:flex;align-items:center;gap:2px;padding:6px 8px;font-size:13px;color:var(--mute,#707070)}' +
    '.pdx-ac button{display:flex;align-items:center;gap:8px;background:none;color:var(--text,#222222);font-weight:800;font-size:18px;min-height:58px;padding:0 14px;border-radius:999px}' +
    '.pdx-ac svg.pdx-s{width:30px;height:30px;stroke-width:2.2}' +
    '.pdx-b svg.pdx-s{width:22px;height:22px}' +
    '.pdx-ac button:hover{background:var(--c2,#f3f3f3)}' +
    '.pdx-ac .ova{white-space:nowrap;font-size:13px;min-height:44px;padding:0 12px;margin-left:4px;color:var(--btn,#ab4e11)}.pdx-ac .ova svg{width:20px;height:20px}.pdx-ac .ova[disabled]{opacity:.6}' +
    '.pdx-ac .lk.on{color:#e5484d}.pdx-ac .lk.on svg{fill:#e5484d;stroke:#e5484d}' +
    '.pdx-ac .pg{margin-left:auto;font-size:12.5px;font-variant-numeric:tabular-nums;padding-right:6px}' +
    '.pdx-cm{border-top:1px solid var(--line,#e6e6e6);padding:10px 14px 12px}.pdx-cm[hidden]{display:none}' +
    '.pdx-cr{display:flex;gap:10px;margin-bottom:10px}.pdx-cr .av{width:32px;height:32px;font-size:14px}' +
    '.pdx-cb{flex:1;min-width:0;background:var(--c2,#f3f3f3);border-radius:16px;padding:8px 12px}' +
    '.pdx-cb b{font-size:13px}.pdx-cb small{margin-left:6px;font-size:11.5px;color:var(--mute,#707070)}' +
    '.pdx-cb p{margin:2px 0 0;font-size:14px;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere}' +
    '.pdx-cb button{float:right;border:0;background:none;color:var(--mute,#707070);cursor:pointer;font:700 12px inherit;font-family:inherit;padding:2px 4px}' +
    '.pdx-cf{display:flex;gap:8px;align-items:center}' +
    '.pdx-cf input{flex:1;min-width:0;box-sizing:border-box;font:15px inherit;font-family:inherit;color:inherit;background:var(--c2,#f3f3f3);border:1px solid var(--line,#e6e6e6);border-radius:999px;padding:11px 14px}' +
    '.pdx-cf button{border:0;border-radius:999px;background:var(--amber,#ab4e11);color:#fff;font:800 14px inherit;font-family:inherit;padding:11px 18px;cursor:pointer}.pdx-cf button[disabled]{opacity:.5}' +
    '.pdx-none{font-size:13px;color:var(--mute,#707070);margin:0 0 10px}' +
    '.pdx.flash{animation:pdxf 2.4s ease-out 1}@keyframes pdxf{0%,60%{box-shadow:0 0 0 3px #e97022}100%{box-shadow:0 0 0 0 #e9702200}}' +
    '.pdx-empty{padding:22px 18px;text-align:center;font-size:14px;color:var(--mute,#707070)}' +
    /* full screen reader */
    '.pdx-full{position:fixed;inset:0;z-index:9999;background:var(--bg,#161616);color:var(--text,#fff);display:flex;flex-direction:column}' +
    '.pdx-full .pdx-top{display:flex;align-items:center;gap:12px;background:var(--card,#252525);border-bottom:1px solid var(--line,#383838);padding:max(12px,env(safe-area-inset-top)) 14px 12px}' +
    '.pdx-full .pdx-v{flex:1;height:auto;align-items:center;overflow-y:auto}' +
    '.pdx-full .pdx-f{background:var(--card,#252525);padding:9px 14px max(9px,env(safe-area-inset-bottom));font-size:12.5px;color:var(--mute,#a6a6a6)}' +
    '@media(prefers-reduced-motion:reduce){.pdx-sp{animation-duration:2.4s}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function ic(d) { return '<svg class="pdx-s" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
  var ICON = {
    full: ic('<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>'),
    down: ic('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'),
    close: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
    heart: ic('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
    flag: ic('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
    msg: ic('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/>'),
    share: ic('<path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13"/>'),
    spark: ic('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>'),
    trash: ic('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>')
  };
  var bytes = {}, pdfjs = null, pdfjsTry = null, me = { av: '' }, FEED = [];

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tok() { try { return localStorage.getItem('ln_token') || ''; } catch (e) { return ''; } }
  function size(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  function toastMsg(m) { if (window.toast) window.toast(m); }
  function api(u, b) { return window.LNAPI ? window.LNAPI(u, b || {}) : Promise.reject(new Error('This needs the deployed backend.')); }
  function ago(t) {
    var s = Math.max(1, Math.round((Date.now() - t) / 1000));
    if (s < 60) return 'Just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago';
    if (s < 604800) return Math.floor(s / 86400) + ' d ago';
    return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function avatar(av, name, sz) {
    sz = sz || 42;
    return typeof window.avh === 'function' ? window.avh(av, name, { size: sz }) : '<div class="av" style="width:' + sz + 'px;height:' + sz + 'px;flex:none">' + esc((name || '?').charAt(0).toUpperCase()) + '</div>';
  }
  function copy(t) {
    function old() { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); toastMsg('Link copied'); } catch (e) { toastMsg('Copy this link: ' + t); } a.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toastMsg('Link copied'); }, old); else old();
  }
  function share(p) {
    var url = location.origin + '/?pdf=' + p.id, cap = p.title && p.title !== p.name.replace(/\.pdf$/i, '') ? p.title : p.name;
    if (navigator.share) navigator.share({ title: p.name, text: p.by + ' shared a PDF on learnOVA: ' + cap, url: url }).catch(function () {}); else copy(url);
  }

  function card() {
    var el = document.getElementById('pdfcard');
    if (el) return el;
    var pic = document.getElementById('hpic'); if (!pic) return null;
    el = document.createElement('div'); el.id = 'pdfcard';
    var lrn = document.getElementById('learn'), anchor = lrn && lrn.parentNode === pic.parentNode ? lrn : pic;
    anchor.parentNode.insertBefore(el, anchor.nextSibling);   // photo card, then learning progress, then PDF feed
    return el;
  }

  /* ---------- reading a PDF right on the page ---------- */
  function getBytes(id) {
    if (bytes[id]) return bytes[id];
    bytes[id] = fetch('/api/homepdf/file', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok() }, body: JSON.stringify({ id: id }) })
      .then(function (r) { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); })
      .catch(function (e) { delete bytes[id]; throw e; });
    return bytes[id];
  }
  function loadLib() {
    if (pdfjs) return Promise.resolve(pdfjs);
    if (pdfjsTry) return pdfjsTry;
    var base = new URL('vendor/pdfjs/', document.baseURI).href;
    pdfjsTry = import(base + 'pdf.min.mjs').then(function (m) {
      m.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.mjs'; pdfjs = m; return m;
    }).catch(function (e) { pdfjsTry = null; throw e; });
    return pdfjsTry;
  }
  /* ---------- Ask Ova: the bot reads a PDF someone posted and answers questions about it ---------- */
  function pdfText(id) {
    return Promise.all([getBytes(id), loadLib()]).then(function (r) {
      var task = r[1].getDocument({ data: new Uint8Array(r[0].slice(0)) });
      return task.promise.then(function (doc) {
        var out = '', n = Math.min(doc.numPages, 14), i = 1;
        function next() {
          if (i > n || out.length > 7000) { try { task.destroy(); } catch (e) { } return out.replace(/[ \t\r\f]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{2,}/g, '\n').trim().slice(0, 7000); }
          return doc.getPage(i++).then(function (pg) { return pg.getTextContent(); }).then(function (tc) { out += tc.items.map(function (t) { return t.str + (t.hasEOL ? '\n' : ' '); }).join('') + '\n'; return next(); });
        }
        return next();
      });
    });
  }
  /* every page of a posted PDF as text for the read-aloud bot; wrapped lines are joined back into sentences */
  function speechText(id) {
    return Promise.all([getBytes(id), loadLib()]).then(function (r) {
      var task = r[1].getDocument({ data: new Uint8Array(r[0].slice(0)) });
      return task.promise.then(function (doc) {
        var out = '', i = 1;
        function next() {
          if (i > doc.numPages) { try { task.destroy(); } catch (e) { } return out.replace(/[ \t\r\f]+/g, ' ').replace(/([^.!?:\n ]) ?\n ?(?=[a-z0-9(])/g, '$1 ').trim(); }
          return doc.getPage(i++).then(function (pg) { return pg.getTextContent(); }).then(function (tc) { out += tc.items.map(function (t) { return t.str + (t.hasEOL ? '\n' : ''); }).join('') + '\n'; return next(); });
        }
        return next();
      });
    });
  }
  function askOva(p, btn) {
    if (typeof window.toggleChat !== 'function' || typeof window.ask !== 'function') { toastMsg('Ova is not ready yet'); return; }
    var label = btn.querySelector('span'), was = label.textContent; btn.disabled = true; label.textContent = 'Reading...';
    var title = p.title && p.title !== p.name.replace(/\.pdf$/i, '') ? p.title : p.name.replace(/\.pdf$/i, '');
    pdfText(p.id).then(function (text) {
      window.LNPDFCTX = { id: p.id, title: title, by: p.author || p.by || '', text: text, at: Date.now() };
      window.toggleChat(true);
      if (!text || text.length < 40) { window.say('bot', 'I opened "' + title + '" but could not find any text in it. It may be scanned pages or pictures, so I cannot read those yet.'); return; }
      window.ask('Please read the PDF "' + title + '" and summarize it in a few simple points.');
    }).catch(function (e) { if (window.console) console.warn('pdf read', e && e.message); toastMsg('I could not read that PDF right now'); }).then(function () { btn.disabled = false; label.textContent = was; });
  }
  function view(box, id, onpage) {
    box.innerHTML = '<div class="pdx-st" role="status"><div><div class="pdx-sp"></div>Opening PDF...</div></div>';
    var token = {}; box._tok = token;
    function fail() {
      if (box._tok !== token) return;
      box.innerHTML = '<div class="pdx-st"><div>This PDF could not be opened right now.<br><button type="button">Try again</button></div></div>';
      box.querySelector('button').onclick = function () { view(box, id, onpage); };
    }
    function viaFrame(buf) {
      var u = URL.createObjectURL(new Blob([buf], { type: 'application/pdf' }));
      box.innerHTML = ''; var f = document.createElement('iframe'); f.title = 'PDF'; f.src = u; box.appendChild(f);
      if (onpage) onpage(1, 0);
    }
    Promise.all([getBytes(id), loadLib().catch(function () { return null; })]).then(function (r) {
      if (box._tok !== token) return;
      var buf = r[0], lib = r[1];
      if (!lib) return viaFrame(buf);
      return lib.getDocument({ data: new Uint8Array(buf.slice(0)) }).promise.then(function (doc) {
        if (box._tok !== token) { doc.destroy(); return; }
        var n = doc.numPages, pages = [];
        box.innerHTML = '';
        function paint(i) {
          var el = pages[i]; if (el._done) return; el._done = 1;
          doc.getPage(i + 1).then(function (pg) {
            var v1 = pg.getViewport({ scale: 1 }), w = el.clientWidth || box.clientWidth - 24 || 320,
              k = (w / v1.width) * Math.min(window.devicePixelRatio || 1, 2), v = pg.getViewport({ scale: k }),
              cv = document.createElement('canvas'); cv.width = Math.floor(v.width); cv.height = Math.floor(v.height);
            el.style.aspectRatio = v1.width + '/' + v1.height; el.appendChild(cv);
            return pg.render({ canvasContext: cv.getContext('2d'), viewport: v }).promise.then(function () { var s = el.querySelector('.pdx-st'); if (s) s.parentNode.removeChild(s); });
          }).catch(function () { el._done = 0; });
        }
        for (var i = 0; i < n; i++) {
          var p = document.createElement('div'); p.className = 'pdx-pg'; p.setAttribute('data-i', i);
          p.innerHTML = '<div class="pdx-st"><div class="pdx-sp"></div></div>';
          box.appendChild(p); pages.push(p);
        }
        if ('IntersectionObserver' in window) {
          var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) paint(+e.target.getAttribute('data-i')); }); }, { root: box, rootMargin: '0px 900px' });
          pages.forEach(function (p) { io.observe(p); });
        } else { pages.forEach(function (_, i) { paint(i); }); }
        var tick = 0;
        function where() {
          tick = 0; var x = box.scrollLeft + box.clientWidth / 2, cur = 0;
          for (var i = 0; i < n; i++) { if (pages[i].offsetLeft - box.offsetLeft <= x) cur = i; else break; }
          if (onpage) onpage(cur + 1, n);
        }
        box.addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(where); }, { passive: true });
        where();
      });
    }).catch(fail);
  }
  function save(p) {
    getBytes(p.id).then(function (buf) {
      var u = URL.createObjectURL(new Blob([buf], { type: 'application/pdf' })), a = document.createElement('a');
      a.href = u; a.download = p.name || 'document.pdf'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
    }).catch(function () { toastMsg('That PDF is not available right now.'); });
  }
  function pager(el) { return function (n, t) { el.textContent = t ? 'Page ' + n + ' of ' + t : ''; }; }

  function fullscreen(p) {
    var prev = document.activeElement, o = document.createElement('div');
    o.className = 'pdx-full'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', p.name);
    o.innerHTML = '<div class="pdx-top"><span class="pdx-ic" aria-hidden="true">PDF</span><div class="pdx-fn"><b>' + esc(p.name) + '</b><small>' + esc(p.by) + ' · ' + size(p.size) + '</small></div>' +
      '<div class="pdx-b"><button type="button" data-a="save" aria-label="Save a copy">' + ICON.down + '</button><button type="button" data-a="close" aria-label="Close">' + ICON.close + '</button></div></div>' +
      '<div class="pdx-v" tabindex="0" role="document" aria-label="' + esc(p.name) + '"></div><div class="pdx-f"><span class="pg"></span></div>';
    document.body.appendChild(o); document.body.style.overflow = 'hidden';
    function close() { document.removeEventListener('keydown', key); o.remove(); document.body.style.overflow = ''; if (prev && prev.focus) prev.focus(); }
    function key(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', key);
    o.querySelector('[data-a=close]').onclick = close; o.querySelector('[data-a=save]').onclick = function () { save(p); };
    o.querySelector('[data-a=close]').focus();
    view(o.querySelector('.pdx-v'), p.id, pager(o.querySelector('.pg')));
  }

  /* ---------- the post composer ---------- */
  function composer() {
    var d = document.createElement('div'); d.className = 'pdx-new';
    d.innerHTML = '<div class="pdx-nr">' + avatar(me.av, window.CN || '') + '<button type="button" class="pdx-nb" aria-expanded="false">Share a PDF with everyone...</button>' +
      '<button type="button" class="pdx-np" aria-label="Post a PDF">PDF</button></div>' +
      '<div class="pdx-nf"><textarea maxlength="300" placeholder="Say something about it (optional)" aria-label="Caption"></textarea>' +
      '<label class="pdx-pick"><span class="pdx-ic" aria-hidden="true">PDF</span><span class="n">Choose a PDF<small>PDF files only, up to 4 MB</small></span><input type="file" accept="application/pdf,.pdf" aria-label="Choose a PDF file"></label>' +
      '<div class="pdx-na"><span class="msg" role="alert"></span><button type="button" class="no">Cancel</button><button type="button" class="go" disabled>Post</button></div></div>';
    var open = d.querySelector('.pdx-nb'), pb = d.querySelector('.pdx-np'), ta = d.querySelector('textarea'), fi = d.querySelector('input[type=file]'),
      nm = d.querySelector('.pdx-pick .n'), msg = d.querySelector('.msg'), go = d.querySelector('.go'), file = null;
    function toggle(on) { d.classList.toggle('open', on); open.setAttribute('aria-expanded', on ? 'true' : 'false'); if (on) ta.focus(); }
    function reset() { file = null; ta.value = ''; fi.value = ''; msg.textContent = ''; go.disabled = true; nm.innerHTML = 'Choose a PDF<small>PDF files only, up to 4 MB</small>'; }
    open.onclick = function () { toggle(!d.classList.contains('open')); };
    pb.onclick = function () { toggle(true); fi.click(); };
    d.querySelector('.no').onclick = function () { reset(); toggle(false); };
    fi.onchange = function () {
      var f = fi.files && fi.files[0]; file = null; go.disabled = true; msg.textContent = '';
      if (!f) return;
      if (!(f.type === 'application/pdf' || /\.pdf$/i.test(f.name))) { msg.textContent = 'Only PDF files are allowed.'; return; }
      if (f.size > 4000000) { msg.textContent = 'That PDF is over 4 MB. Compress it and try again.'; return; }
      file = f; go.disabled = false; nm.innerHTML = esc(f.name) + '<small>' + size(f.size) + '</small>';
    };
    go.onclick = function () {
      if (!file) return; go.disabled = true; msg.textContent = 'Posting...';
      var rd = new FileReader();
      rd.onload = function () {
        api('/api/homepdf/post', { title: ta.value, name: file.name, data: rd.result }).then(function () { reset(); toggle(false); toastMsg('Posted'); refresh(true); })
          .catch(function (e) { msg.textContent = e.message; go.disabled = false; });
      };
      rd.onerror = function () { msg.textContent = 'That file could not be read.'; go.disabled = false; };
      rd.readAsDataURL(file);
    };
    return d;
  }

  /* ---------- one post ---------- */
  function post(p) {
    var d = document.createElement('article'); d.className = 'pdx';
    var cap = p.title && p.title !== p.name.replace(/\.pdf$/i, '') ? p.title : '';
    d.innerHTML = '<div class="pdx-h">' + avatar(p.av, p.by) + '<div class="pdx-who"><b>' + esc(p.by) + '</b><small>' + ago(p.at) + '</small></div>' +
      (p.mine ? '<button type="button" class="pdx-top-b" data-a="del" aria-label="Delete my post">' + ICON.trash + '</button>' : '<button type="button" class="pdx-top-b" data-a="rep" aria-label="Report this post">' + ICON.flag + '</button>') + '</div>' +
      (cap ? '<div class="pdx-cap">' + esc(cap) + '</div>' : '') +
      '<div class="pdx-file"><span class="pdx-ic" aria-hidden="true">PDF</span><div class="pdx-fn"><b>' + esc(p.name) + '</b><small>' + size(p.size) + '</small></div>' +
      '<div class="pdx-b"><button type="button" data-a="full" aria-label="Read full screen: ' + esc(p.name) + '">' + ICON.full + '</button><button type="button" data-a="save" aria-label="Save a copy of ' + esc(p.name) + '">' + ICON.down + '</button></div></div>' +
      '<div class="pdx-v" tabindex="0" role="document" aria-label="' + esc(p.name) + '"><div class="pdx-st"><div class="pdx-sp"></div></div></div>' +
      '<div class="pdx-ac"><button type="button" class="lk' + (p.liked ? ' on' : '') + '" aria-pressed="' + (p.liked ? 'true' : 'false') + '" aria-label="Like">' + ICON.heart + '<span>' + (p.likes || '') + '</span></button>' +
      '<button type="button" class="cmb" aria-expanded="false" aria-label="Comments">' + ICON.msg + '<span>' + (p.ncomments || '') + '</span></button>' +
      '<button type="button" data-a="share" aria-label="Share this post">' + ICON.share + '</button>' +
      '<button type="button" class="ova" data-a="ova" aria-label="Ask Ova to read this PDF">' + ICON.spark + '<span>Ask Ova</span></button>' +
      '<span class="pg"></span></div>' +
      '<div class="pdx-cm" hidden><div class="pdx-cl"></div><form class="pdx-cf"><input maxlength="300" placeholder="Write a comment..." aria-label="Write a comment" autocomplete="off"><button type="submit" disabled>Send</button></form></div>';
    d.setAttribute('data-id', p.id);
    d.querySelector('[data-a=share]').onclick = function () { share(p); };
    d.querySelector('[data-a=ova]').onclick = function () { askOva(p, this); };
    if (window.LNReadBox) d.insertBefore(window.LNReadBox('pdf', function () { return speechText(p.id); }), d.querySelector('.pdx-ac'));
    var cm = d.querySelector('.pdx-cm'), cl = d.querySelector('.pdx-cl'), cb = d.querySelector('.cmb'), cf = d.querySelector('.pdx-cf'), ci = cf.querySelector('input'), cs = cf.querySelector('button');
    function drawComments() {
      cb.querySelector('span').textContent = p.ncomments || '';
      if (!p.comments || !p.comments.length) { cl.innerHTML = '<p class="pdx-none">No comments yet. Start the conversation.</p>'; return; }
      cl.innerHTML = '';
      p.comments.forEach(function (c) {
        var r = document.createElement('div'); r.className = 'pdx-cr';
        r.innerHTML = avatar(c.av, c.by, 32) + '<div class="pdx-cb">' + ((c.mine || p.mine) ? '<button type="button" aria-label="Delete this comment">Delete</button>' : '') + '<b>' + esc(c.by) + '</b><small>' + ago(c.at) + '</small><p>' + esc(c.text) + '</p></div>';
        var x = r.querySelector('button');
        if (x) x.onclick = function () { api('/api/homepdf/comment/del', { id: p.id, cid: c.id }).then(reload).catch(function (e) { toastMsg(e.message); }); };
        cl.appendChild(r);
      });
    }
    function reload() {
      return api('/api/homepdf').then(function (j) { var n = ((j && j.pdfs) || []).filter(function (y) { return y.id === p.id; })[0]; if (n) { p.comments = n.comments; p.ncomments = n.ncomments; drawComments(); } });
    }
    drawComments();
    cb.onclick = function () { var on = cm.hidden; cm.hidden = !on; cb.setAttribute('aria-expanded', on ? 'true' : 'false'); if (on) { ci.focus(); cl.scrollIntoView({ block: 'nearest' }); } };
    ci.oninput = function () { cs.disabled = !ci.value.trim(); };
    cf.onsubmit = function (ev) {
      ev.preventDefault(); var t = ci.value.trim(); if (!t) return; cs.disabled = true;
      api('/api/homepdf/comment', { id: p.id, text: t }).then(function () { ci.value = ''; return reload(); }).catch(function (e) { toastMsg(e.message); cs.disabled = !ci.value.trim(); });
    };
    d.querySelector('[data-a=save]').onclick = function () { save(p); };
    d.querySelector('[data-a=full]').onclick = function () { fullscreen(p); };
    var lk = d.querySelector('.lk');
    lk.onclick = function () {
      api('/api/homepdf/like', { id: p.id }).then(function (r) {
        p.liked = r.liked; p.likes = r.likes; lk.classList.toggle('on', r.liked); lk.setAttribute('aria-pressed', r.liked ? 'true' : 'false'); lk.querySelector('span').textContent = r.likes || '';
      }).catch(function (e) { toastMsg(e.message); });
    };
    var vb = d.querySelector('.pdx-v'), lt = 0, lx = 0, ly = 0, dx = 0, dy = 0;   // double tap the PDF to like it
    vb.addEventListener('pointerdown', function (e) { dx = e.clientX; dy = e.clientY; });
    vb.addEventListener('pointerup', function (e) {
      if (e.pointerType === 'mouse' && e.button) return;
      if (Math.abs(e.clientX - dx) > 10 || Math.abs(e.clientY - dy) > 10) { lt = 0; return; }   // it was a swipe
      var now = Date.now();
      if (now - lt < 320 && Math.abs(e.clientX - lx) < 30 && Math.abs(e.clientY - ly) < 30) {
        lt = 0;
        var r = vb.getBoundingClientRect(), h = document.createElement('div'); h.className = 'pdx-heart'; h.innerHTML = ICON.heart;
        h.style.left = (e.clientX - r.left + vb.scrollLeft) + 'px'; h.style.top = (e.clientY - r.top) + 'px';
        vb.appendChild(h); setTimeout(function () { h.remove(); }, 800);
        if (!p.liked) lk.click();
      } else { lt = now; lx = e.clientX; ly = e.clientY; }
    });
    var del = d.querySelector('[data-a=del]'), rep = d.querySelector('[data-a=rep]');
    if (del) del.onclick = function () { if (confirm('Delete this PDF post?')) api('/api/homepdf/del', { id: p.id }).then(function () { refresh(true); toastMsg('Deleted'); }).catch(function (e) { toastMsg(e.message); }); };
    if (rep) rep.onclick = function () { api('/api/c/report', { type: 'post', id: 'hp:' + p.id }).then(function () { toastMsg('Reported. The team will review it.'); }).catch(function (e) { toastMsg(e.message); }); };
    var box = d.querySelector('.pdx-v'), started = false;
    function go() { if (started) return; started = true; view(box, p.id, pager(d.querySelector('.pg'))); }
    if ('IntersectionObserver' in window) {   // each PDF opens as its post comes near the screen
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '600px 0px' });
      io.observe(d);
    } else go();
    return d;
  }

  /* ---------- the other home cards come in between the posts, one after every 5 to 7 posts ---------- */
  var OC = null, GAPS = [], HOLD = document.createElement('div');
  function gap(i) { while (GAPS.length <= i) GAPS.push(5 + Math.floor(Math.random() * 3)); return GAPS[i]; }
  function others() {
    if (OC) return OC;
    var home = document.getElementById('home'), q = function (x) { return home.querySelector(x); }, list = [], sech = q('h3.sech'), tiles = q('.tiles');
    var body = q('.hh-body'), dc = document.getElementById('dcard'), ex = null;
    if (sech && tiles) { ex = document.createElement('div'); ex.className = 'pdx-oc'; sech.parentNode.insertBefore(ex, sech); ex.appendChild(sech); ex.appendChild(tiles); }
    [body, dc, ex, q('.refer-card'), q('.row[data-go="comm"]'), q('.row[data-go="work"]')].forEach(function (n) { if (n) list.push(n); });
    OC = list; return OC;
  }
  function stash(el) { if (OC) OC.forEach(function (n) { if (el.contains(n)) HOLD.appendChild(n); }); }

  function paint(list, force) {
    var el = card(); if (!el) return;
    var s = list.map(function (p) { return p.id; }).join(',') + '|' + me.av;
    if (!force && el.getAttribute('data-sig') === s && el.firstChild) return;   // unchanged: keep what the learner is reading
    el.setAttribute('data-sig', s); stash(el); el.innerHTML = '';
    el.appendChild(composer());
    if (!list.length) { var e = document.createElement('div'); e.className = 'pdx-empty'; e.textContent = 'No PDFs have been shared yet. Be the first to post one.'; el.appendChild(e); }
    var oc = others(), oi = 0, since = 0, gi = 0;
    list.forEach(function (p) {
      el.appendChild(post(p)); since++;
      if (oi < oc.length && since >= gap(gi)) { el.appendChild(oc[oi++]); since = 0; gi++; }
    });
    while (oi < oc.length) el.appendChild(oc[oi++]);   // fewer posts than cards: the rest follow the posts
    var want = null; try { want = new URLSearchParams(location.search).get('pdf'); } catch (e) {}
    if (want && !paint.done) {   // a shared link: bring that post into view once
      var t = el.querySelector('.pdx[data-id="' + want.replace(/[^a-f0-9]/gi, '') + '"]');
      if (t) { paint.done = 1; setTimeout(function () { t.scrollIntoView({ block: 'start', behavior: 'smooth' }); t.classList.add('flash'); }, 400); }
    }
  }
  /* a different mix of posts on every page load; the order then holds still while the learner reads, and a brand new post goes to the top */
  var ORD = {}, firstLoad = true;
  function shuffled(list) {
    list = list.slice();
    if (firstLoad) { for (var i = list.length - 1; i > 0; i--) { var k = Math.floor(Math.random() * (i + 1)), t = list[i]; list[i] = list[k]; list[k] = t; } list.forEach(function (p, i) { ORD[p.id] = i; }); firstLoad = !list.length; }
    else list.forEach(function (p) { if (!(p.id in ORD)) ORD[p.id] = -1; });
    return list.sort(function (a, b) { return ORD[a.id] - ORD[b.id]; });
  }
  function refresh(force) {
    if (!window.LNAPI) return;
    api('/api/me').then(function (m) { me.av = (m && m.av) || ''; }).catch(function () {}).then(function () {
      return api('/api/homepdf').then(function (j) { FEED = shuffled((j && j.pdfs) || []); paint(FEED, !!force); });
    }).catch(function () {});
  }
  refresh();
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });
})();
