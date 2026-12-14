/* Home card: the PDF the admin posts, shown right after the first (photo) card. PDF only. */
(function () {
  var css = '#pdfcard{margin:12px 0 0}#pdfcard[hidden]{display:none}@media(min-width:960px){#pdfcard{max-width:440px;margin-left:auto;margin-right:auto}}' +
    '.pdfc{display:flex;align-items:center;gap:14px;width:100%;text-align:left;font:inherit;color:var(--text,#0d2238);background:var(--card,#fff);border:1px solid #338ff240;border-radius:22px;padding:14px 16px;cursor:pointer;box-shadow:0 8px 22px #0a78cc1f}' +
    '@media(max-width:959px){#pdfcard{margin-left:-18px;margin-right:-18px}.pdfc{border-radius:0;border-left:0;border-right:0;padding:14px 18px}}' +
    '.pdfc:focus-visible{outline:3px solid #33aefd;outline-offset:3px}' +
    '.pdfc-ic{flex:none;width:48px;height:56px;border-radius:12px;background:linear-gradient(160deg,#ff6a3d,#d62976);color:#fff;display:grid;place-items:center;font-weight:800;font-size:12px;letter-spacing:.6px;box-shadow:0 6px 14px #d6297655}' +
    '.pdfc-tx{flex:1;min-width:0}.pdfc-tx b{display:block;font-size:16px;line-height:1.25;overflow-wrap:anywhere}' +
    '.pdfc-tx small{display:block;margin-top:3px;font-size:12.5px;opacity:.7}' +
    '.pdfc-go{flex:none;border-radius:999px;background:#0a78cc;color:#fff;font-weight:800;font-size:13px;padding:10px 16px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tok() { try { return localStorage.getItem('ln_token') || ''; } catch (e) { return ''; } }
  function card() {
    var el = document.getElementById('pdfcard');
    if (el) return el;
    var pic = document.getElementById('hpic'); if (!pic) return null;
    el = document.createElement('div'); el.id = 'pdfcard'; el.hidden = true;
    pic.parentNode.insertBefore(el, pic.nextSibling);   // right after the first (photo) card
    return el;
  }
  function size(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  function open() {
    var w = null; try { w = window.open('', '_blank'); } catch (e) {}
    fetch('/api/homepdf/file', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok() }, body: '{}' })
      .then(function (r) { if (!r.ok) throw new Error('missing'); return r.blob(); })
      .then(function (b) {
        var u = URL.createObjectURL(new Blob([b], { type: 'application/pdf' }));
        if (w) { w.location = u; return; }
        var a = document.createElement('a'); a.href = u; a.download = 'document.pdf'; document.body.appendChild(a); a.click(); a.remove();
      })
      .catch(function () { if (w) w.close(); if (window.toast) toast('That PDF is not available right now.'); });
  }
  function paint(p) {
    var el = card(); if (!el) return;
    if (!p) { el.hidden = true; el.innerHTML = ''; return; }
    el.innerHTML = '<button type="button" class="pdfc" aria-label="Open PDF: ' + esc(p.title) + '"><span class="pdfc-ic" aria-hidden="true">PDF</span>' +
      '<span class="pdfc-tx"><b>' + esc(p.title) + '</b><small>PDF · ' + size(p.size) + ' · ' + new Date(p.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + '</small></span>' +
      '<span class="pdfc-go">Open</span></button>';
    el.querySelector('.pdfc').onclick = open;
    el.hidden = false;
  }
  function refresh() {
    if (!window.LNAPI) return;
    window.LNAPI('/api/homepdf', {}).then(function (j) { paint(j && j.pdf); }).catch(function () {});
  }
  refresh();
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });
})();
