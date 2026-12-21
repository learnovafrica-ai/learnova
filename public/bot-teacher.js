/* learnOVA Teacher: ask OVA to "teach me <topic>". A full lesson costs $1, paid straight to a merchant.
   That payment is NOT a wallet transaction: it never adds to or takes from the wallet balance.
   After the merchant confirms the money arrived, the server writes the lesson (plain words, step by step) and this file
   draws its pictures from small specs (flow, cycle, parts, compare, timeline, tree, bars). Text is always escaped. */
(function () {
  'use strict';
  var C = ['#cc620a', '#2fb26b', '#f5a524', '#7c5cff', '#e5484d', '#c45a14'], L = ['#fdf0e6', '#e5f7ec', '#fff4dc', '#efeaff', '#fde8e8', '#faeae0'], INK = '#3b2716', GREY = '#846e5b';
  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function api(u, b) { return window.LNAPI ? window.LNAPI(u, b || {}) : Promise.reject(new Error('Teacher mode needs the signed-in app.')); }
  function wrap(s, n, max) {
    var w = String(s || '').split(/\s+/), out = [], cur = '';
    w.forEach(function (x) { if (!cur) cur = x; else if ((cur + ' ' + x).length <= n) cur += ' ' + x; else { out.push(cur); cur = x; } });
    if (cur) out.push(cur);
    if (max && out.length > max) { out = out.slice(0, max); out[max - 1] = out[max - 1].replace(/[\s,.;:]+$/, '') + '\u2026'; }
    return out;
  }
  function tl(x, y, lines, o) {   // text lines
    o = o || {}; var fs = o.fs || 12, lh = o.lh || fs + 3, a = o.a || 'middle', c = o.c || INK, w = o.w || 600, y0 = o.mid ? y - (lines.length - 1) * lh / 2 : y;
    return '<text x="' + x + '" text-anchor="' + a + '" fill="' + c + '" font-size="' + fs + '" font-weight="' + w + '" font-family="system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif">' +
      lines.map(function (t, i) { return '<tspan x="' + x + '" y="' + (y0 + i * lh + fs * 0.35).toFixed(1) + '">' + esc(t) + '</tspan>'; }).join('') + '</text>';
  }
  var uid = 0;
  function svgWrap(h, body) {
    var id = 'tm' + (++uid);
    return '<svg viewBox="0 0 360 ' + Math.ceil(h) + '" role="img" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto"><defs><marker id="' + id + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#947e6b"/></marker></defs>' + body.split('@M').join('url(#' + id + ')') + '</svg>';
  }
  function badge(cx, cy, r, st, i) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + C[i % 6] + '"/>' + (st.icon ? '<text x="' + cx + '" y="' + (cy + r * 0.38) + '" text-anchor="middle" font-size="' + (r * 1.05) + '">' + esc(st.icon) + '</text>' : tl(cx, cy, [String(i + 1)], { fs: r * 0.9, c: '#fff', w: 800, mid: true }));
  }
  var R = {};
  R.flow = function (v) {
    var n = v.steps.length, H = 78, b = '';
    v.steps.forEach(function (s, i) {
      var y = 12 + i * H, k = i % 6;
      b += '<rect x="12" y="' + y + '" width="336" height="62" rx="14" fill="' + L[k] + '" stroke="' + C[k] + '" stroke-width="1.5"/>' + badge(44, y + 31, 20, s, i);
      b += tl(76, y + (s.note ? 24 : 33), wrap(s.label, 26, 1), { fs: 14, w: 800, a: 'start' });
      if (s.note) b += tl(76, y + 40, wrap(s.note, 40, 2), { fs: 11.5, lh: 14, a: 'start', c: GREY, w: 500 });
      if (i < n - 1) b += '<path d="M180 ' + (y + 64) + ' L180 ' + (y + 76) + '" stroke="#947e6b" stroke-width="2.5" fill="none" marker-end="@M"/>';
    });
    return svgWrap(12 + n * H, b);
  };
  R.cycle = function (v) {
    var n = v.steps.length, cx = 180, cy = 176, rx = 106, ry = 126, hw = 60, hh = 29, pts = [], b = '';
    for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
    b += tl(cx, cy, ['\u21BB'], { fs: 46, c: '#e3d5c9', mid: true });
    pts.forEach(function (p, i) {
      var q = pts[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1];
      function clip(ax, ay, ddx, ddy) { var t = Math.min(ddx ? hw / Math.abs(ddx) : 9, ddy ? hh / Math.abs(ddy) : 9); return [ax + ddx * t, ay + ddy * t]; }
      var s = clip(p[0], p[1], dx, dy), e = clip(q[0], q[1], -dx, -dy);
      b += '<path d="M' + s[0].toFixed(1) + ' ' + s[1].toFixed(1) + ' L' + e[0].toFixed(1) + ' ' + e[1].toFixed(1) + '" stroke="#947e6b" stroke-width="2.5" fill="none" marker-end="@M"/>';
    });
    pts.forEach(function (p, i) {
      var k = i % 6, ls = wrap(v.steps[i].label, 15, 3);
      b += '<rect x="' + (p[0] - 56).toFixed(1) + '" y="' + (p[1] - 27).toFixed(1) + '" width="112" height="54" rx="12" fill="' + L[k] + '" stroke="' + C[k] + '" stroke-width="1.6"/>' + tl(p[0], p[1], ls, { fs: 12, lh: 14, w: 800, mid: true });
      b += '<circle cx="' + (p[0] - 56).toFixed(1) + '" cy="' + (p[1] - 27).toFixed(1) + '" r="10" fill="' + C[k] + '"/>' + tl(p[0] - 56, p[1] - 27, [String(i + 1)], { fs: 11, c: '#fff', w: 800, mid: true });
    });
    return svgWrap(cy * 2, b);
  };
  R.parts = function (v) {
    var n = v.parts.length, rows = Math.ceil(n / 2), b = '', top = 100, step = 84;
    var leftEnd = top + (Math.ceil(n / 2) - 1) * step + 8, rightEnd = top + (Math.floor(n / 2) - 1) * step + 8;
    b += '<path d="M180 64 V82 M94 82 H266" stroke="#c6b09d" stroke-width="2.5" fill="none"/><path d="M94 82 V' + leftEnd + (n > 1 ? ' M266 82 V' + rightEnd : '') + '" stroke="#c6b09d" stroke-width="2.5" fill="none"/>';
    b += '<rect x="70" y="10" width="220" height="54" rx="27" fill="' + C[0] + '"/>';
    var hl = wrap(v.center, 22, 2), hx = v.icon ? 190 : 180;
    if (v.icon) b += '<text x="98" y="45" text-anchor="middle" font-size="24">' + esc(v.icon) + '</text>';
    b += tl(hx, 37, hl, { fs: 14, lh: 16, c: '#fff', w: 800, mid: true });
    v.parts.forEach(function (p, i) {
      var col = i % 2, row = Math.floor(i / 2), x = col ? 190 : 12, y = top + row * step, k = (i + 1) % 6;
      b += '<rect x="' + x + '" y="' + y + '" width="158" height="72" rx="12" fill="' + L[k] + '" stroke="' + C[k] + '" stroke-width="1.5"/>' + badge(x + 22, y + 36, 14, p, i);
      var ll = wrap(p.label, 14, 2), nl = p.note ? wrap(p.note, 19, 2) : [];
      b += tl(x + 42, y + 15, ll, { fs: 12, lh: 13, w: 800, a: 'start' });
      if (nl.length) b += tl(x + 42, y + 15 + ll.length * 13 + 3, nl, { fs: 10, lh: 12, a: 'start', c: GREY, w: 500 });
    });
    return svgWrap(top + (rows - 1) * step + 84, b);
  };
  R.compare = function (v) {
    var b = '', sides = [v.left, v.right], xs = [10, 186], hs = sides.map(function (s) { return s.points.reduce(function (a, p) { return a + wrap(p, 23, 3).length * 14 + 8; }, 10); }), bh = Math.max.apply(null, hs);
    sides.forEach(function (s, i) {
      var x = xs[i], k = i ? 2 : 0, tt = wrap(s.title, 18, 2);
      b += '<rect x="' + x + '" y="10" width="164" height="' + (46 + bh) + '" rx="12" fill="' + L[k] + '" stroke="' + C[k] + '" stroke-width="1.5"/><path d="M' + x + ' 56 V22 a12 12 0 0 1 12 -12 H' + (x + 152) + ' a12 12 0 0 1 12 12 V56 Z" fill="' + C[k] + '"/>';
      b += tl(x + 82, 33, tt, { fs: 13, lh: 15, c: '#fff', w: 800, mid: true });
      var y = 74;
      s.points.forEach(function (p) { var ls = wrap(p, 23, 3); b += '<circle cx="' + (x + 12) + '" cy="' + (y - 1) + '" r="3" fill="' + C[k] + '"/>' + tl(x + 22, y, ls, { fs: 11.5, lh: 14, a: 'start', w: 500 }); y += ls.length * 14 + 8; });
    });
    b += '<circle cx="180" cy="33" r="14" fill="#fff" stroke="#c6b09d" stroke-width="1.5"/>' + tl(180, 33, ['VS'], { fs: 10.5, w: 800, mid: true });
    return svgWrap(56 + bh + 18, b);
  };
  R.timeline = function (v) {
    var b = '', y = 18, rows = [];
    v.events.forEach(function (e) { var ls = wrap(e.label, 32, 3), h = Math.max(46, ls.length * 15 + 16); rows.push({ e: e, ls: ls, y: y, h: h }); y += h; });
    b += '<path d="M72 ' + (rows[0].y + 8) + ' V' + (rows[rows.length - 1].y + 8) + '" stroke="#c6b09d" stroke-width="3" fill="none"/>';
    rows.forEach(function (r, i) {
      var k = i % 6;
      b += '<circle cx="72" cy="' + (r.y + 8) + '" r="8" fill="' + C[k] + '" stroke="#fff" stroke-width="2.5"/>' + tl(60, r.y + 8, wrap(r.e.when, 9, 2), { fs: 11, lh: 12, a: 'end', c: C[k], w: 800, mid: true });
      b += tl(90, r.y + 12, r.ls, { fs: 12.5, lh: 15, a: 'start', w: 600 });
    });
    return svgWrap(y + 6, b);
  };
  R.tree = function (v) {
    var n = v.children.length, gap = 8, w = Math.min(160, Math.floor((336 - (n - 1) * gap) / n)), x0 = (360 - (n * w + (n - 1) * gap)) / 2, b = '', cxs = [];
    v.children.forEach(function (k, i) { cxs.push(x0 + i * (w + gap) + w / 2); });
    b += '<path d="M180 54 V76 M' + cxs[0] + ' 76 H' + cxs[n - 1] + '" stroke="#c6b09d" stroke-width="2.5" fill="none"/>';
    cxs.forEach(function (c) { b += '<path d="M' + c + ' 76 V96" stroke="#c6b09d" stroke-width="2.5" fill="none"/>'; });
    b += '<rect x="80" y="12" width="200" height="42" rx="21" fill="' + C[0] + '"/>' + tl(180, 33, wrap(v.root, 24, 2), { fs: 13, lh: 15, c: '#fff', w: 800, mid: true });
    var maxg = 0;
    v.children.forEach(function (k, i) {
      var c = cxs[i], kk = (i + 1) % 6, cw = Math.max(10, Math.floor(w / 6.3));
      b += '<rect x="' + (c - w / 2) + '" y="96" width="' + w + '" height="44" rx="10" fill="' + L[kk] + '" stroke="' + C[kk] + '" stroke-width="1.5"/>' + tl(c, 118, wrap(k.label, cw, 2), { fs: 11.5, lh: 13, w: 800, mid: true });
      k.children.forEach(function (g, j) { var y = 152 + j * 30; b += '<rect x="' + (c - w / 2 + 4) + '" y="' + y + '" width="' + (w - 8) + '" height="24" rx="12" fill="#fff" stroke="' + C[kk] + '" stroke-width="1"/>' + tl(c, y + 12, wrap(g, Math.max(8, Math.floor((w - 12) / 6)), 1), { fs: 10.5, w: 600, mid: true }); });
      maxg = Math.max(maxg, k.children.length);
    });
    return svgWrap(152 + maxg * 30 + 8, b);
  };
  R.bars = function (v) {
    var max = Math.max.apply(null, v.items.map(function (x) { return x.value; })) || 1, b = '', y = 12;
    v.items.forEach(function (it, i) {
      var k = i % 6, w = Math.max(4, Math.round(it.value / max * 230));
      b += tl(14, y + 7, wrap(it.label, 40, 1), { fs: 12, a: 'start', w: 700 }) + '<rect x="14" y="' + (y + 16) + '" width="' + w + '" height="18" rx="9" fill="' + C[k] + '"/>' + tl(14 + w + 8, y + 25, [String(it.value) + (v.unit ? ' ' + v.unit : '')], { fs: 11.5, a: 'start', w: 800, mid: true, c: INK });
      y += 44;
    });
    return svgWrap(y + 4, b);
  };
  function figure(v) {
    if (!v || !R[v.type]) return '';
    var legend = '';
    if (v.type === 'cycle') legend = '<ol class="tch-leg">' + v.steps.map(function (s) { return '<li><b>' + esc(s.label) + '</b>' + (s.note ? ' \u2013 ' + esc(s.note) : '') + '</li>'; }).join('') + '</ol>';
    try { return '<figure class="tch-fig"><div class="tch-art">' + R[v.type](v) + '</div>' + (v.caption ? '<figcaption>' + esc(v.caption) + '</figcaption>' : '') + legend + '</figure>'; } catch (e) { return ''; }
  }
  /* the whole lesson as text for the optional read-aloud box ("\u0001" marks a heading, which the reader pauses on) */
  function lessonText(z) {
    var H = '\u0001', o = [];
    function end(t) { t = String(t || '').replace(/\s+/g, ' ').trim(); return t && !/[.!?]["')\]]*$/.test(t) ? t + '.' : t; }
    function vis(v) {
      if (!v) return [];
      var r = [], c = v.caption ? end('In the picture: ' + v.caption) : '';
      if (c) r.push(c);
      if (v.type === 'flow' || v.type === 'cycle') v.steps.forEach(function (x, i) { r.push(end('Step ' + (i + 1) + ': ' + x.label + (x.note ? '. ' + x.note : ''))); });
      else if (v.type === 'parts') { r.push(end('The ' + v.center + ' has these parts')); v.parts.forEach(function (x) { r.push(end(x.label + (x.note ? ': ' + x.note : ''))); }); }
      else if (v.type === 'compare') { r.push(end(v.left.title + ': ' + v.left.points.join('. '))); r.push(end(v.right.title + ': ' + v.right.points.join('. '))); }
      else if (v.type === 'timeline') v.events.forEach(function (e) { r.push(end((e.when ? e.when + ': ' : '') + e.label)); });
      else if (v.type === 'tree') { r.push(end(v.root + ' splits into ' + v.children.map(function (k) { return k.label; }).join(', '))); }
      else if (v.type === 'bars') v.items.forEach(function (x) { r.push(end(x.label + ': ' + x.value + (v.unit ? ' ' + v.unit : ''))); });
      return r;
    }
    o.push(H + end(z.title)); if (z.hook) o.push(end(z.hook), '');
    z.sections.forEach(function (s, i) {
      o.push(H + 'Part ' + (i + 1) + '. ' + end(s.heading));
      String(s.body || '').split(/\n\s*\n/).forEach(function (p) { if (p.trim()) o.push(end(p), ''); });
      if (s.analogy) o.push(end('Think of it like this. ' + s.analogy), '');
      vis(s.visual).forEach(function (l) { o.push(l); }); if (s.visual) o.push('');
    });
    if (z.terms.length) { o.push(H + 'Words to know.'); z.terms.forEach(function (t) { o.push(end(t.term + ': ' + t.meaning)); }); o.push(''); }
    if (z.mistakes.length) { o.push(H + 'Mistakes to avoid.'); z.mistakes.forEach(function (m) { o.push(end(m)); }); o.push(''); }
    if (z.recap.length) { o.push(H + 'Quick recap.'); z.recap.forEach(function (m) { o.push(end(m)); }); o.push(''); }
    if (z.next) o.push(end('Next: ' + z.next));
    return o.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  window.TeachRender = { figure: figure, lessonText: lessonText };

  /* ---------- styles ---------- */
  var st = document.createElement('style');
  st.textContent = '.tch{position:fixed;inset:0;z-index:2100;background:#000b;display:flex;align-items:flex-end;justify-content:center;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}' +
    '.tch-box{width:100%;max-width:640px;height:min(94vh,900px);display:flex;flex-direction:column;background:#36210f;color:#fff8f1;border-radius:22px 22px 0 0;overflow:hidden}' +
    '@media(min-width:700px){.tch{align-items:center}.tch-box{border-radius:22px}}' +
    '.tch-h{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid #ffffff1f}.tch-h b{flex:1;font-size:17px}' +
    '.tch-x{border:0;background:#ffffff1f;color:#fff;width:36px;height:36px;border-radius:50%;font-size:20px;line-height:1;cursor:pointer}' +
    '.tch-b{flex:1;overflow-y:auto;padding:16px;-webkit-overflow-scrolling:touch;line-height:1.55;font-size:15.5px}' +
    '.tch-b h2{font-size:21px;margin:0 0 6px}.tch-b h3{font-size:17px;margin:22px 0 8px}.tch-b p{margin:0 0 10px}' +
    '.tch-mute{color:#ccb39d;font-size:13.5px}.tch-in{width:100%;box-sizing:border-box;border:1px solid #ffffff33;border-radius:12px;background:#49311b;color:#fff;font:inherit;font-size:16px;padding:12px 14px;margin:6px 0 12px}' +
    '.tch-card{background:#4b2f16;border:1px solid #ffffff1a;border-radius:14px;padding:12px 14px;margin:8px 0}.tch-card.pick{cursor:pointer}.tch-card.on{border-color:#fd8d33;background:#6a3b12}' +
    '.tch-btn{border:0;border-radius:999px;background:#cc620a;color:#fff;font:inherit;font-weight:800;padding:13px 20px;cursor:pointer;width:100%;margin-top:6px;font-size:15.5px}.tch-btn.alt{background:#ffffff1f}.tch-btn[disabled]{opacity:.5}' +
    '.tch-tag{display:inline-block;font-size:12px;font-weight:700;border-radius:999px;padding:3px 10px;background:#ffffff1f;margin-left:6px}' +
    '.tch-note{background:#47260a;border-left:4px solid #fd8d33;border-radius:8px;padding:10px 12px;margin:10px 0;font-size:14px}' +
    '.tch-fig{margin:12px 0 14px;padding:0}.tch-art{background:#fff;border-radius:14px;padding:8px;box-shadow:0 2px 10px #0004}.tch-fig figcaption{font-size:13px;color:#ccb39d;margin-top:6px;text-align:center}' +
    '.tch-leg{margin:8px 0 0;padding-left:20px;font-size:13.5px;color:#f1dfcf}' +
    '.tch-ana{background:#2a2a14;border-left:4px solid #f5a524;border-radius:8px;padding:9px 12px;margin:8px 0;font-size:14.5px}' +
    '.tch-sp{border:0;background:#ffffff1f;color:#fff;border-radius:999px;padding:4px 10px;font-size:13px;cursor:pointer;margin-left:8px}' +
    '.tch-dots{display:flex;gap:6px;justify-content:center;margin:26px 0 8px}.tch-dots i{width:10px;height:10px;border-radius:50%;background:#fd8d33;animation:tchb 1s infinite ease-in-out}.tch-dots i:nth-child(2){animation-delay:.15s}.tch-dots i:nth-child(3){animation-delay:.3s}@keyframes tchb{0%,80%,100%{transform:scale(.5);opacity:.4}40%{transform:scale(1);opacity:1}}' +
    '.tch-b details{background:#4b2f16;border-radius:12px;padding:10px 14px;margin:8px 0}.tch-b summary{cursor:pointer;font-weight:700}' +
    '#chat .tch-bar{flex:none;display:flex;padding:8px max(14px,calc((100vw - 960px)/2)) 2px}#chat .tch-bar button{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:999px;background:linear-gradient(135deg,#cc620a,#fd8d33);color:#fff;font:inherit;font-weight:800;font-size:13.5px;padding:10px 14px;cursor:pointer;white-space:nowrap;box-shadow:0 4px 12px #cc620a40}#chat .tch-bar button:focus-visible{outline:3px solid var(--text)}#chat .tch-bar b{background:#fff;color:#9f4c08;border-radius:999px;padding:2px 9px;font-size:12.5px}' +
        '#home .tcard{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;margin:12px 0;padding:14px 16px;border:0;border-radius:24px;background:linear-gradient(135deg,#cc620a,#fd8d33);color:#fff;font:inherit;text-align:left;cursor:pointer;box-shadow:0 10px 24px #cc620a40;overflow:hidden}'+
    '#home .tbot{flex:none;width:84px;height:96px;display:block}#home .ttx{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}#home .ttx b{font-size:17px;line-height:1.25}#home .ttx small{font-size:13px;opacity:.92}' +
    '#home .tgo{align-self:flex-start;margin-top:6px;background:#fff;color:#9f4c08;font-weight:800;font-size:13.5px;border-radius:999px;padding:8px 14px}#home .tcard:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
    '@media(min-width:960px){#home .tcard{grid-column:1/-1}}' +
    'body.tch-open .botwrap{z-index:2200}body.tch-open #robot{top:calc(100% - 190px)!important}' +
    '.tch .ra-box{background:#4b2f16;color:#fff8f1;border-left-color:#fd8d33;margin:12px 0 6px}.tch .ra-box .ra-sub{color:#ccb39d}.tch .ra-box .chip{background:#ffffff1f;color:#fff;border:0}.tch .ra-box .chip.on{background:#cc620a;color:#fff}' +
    '.tch-x:focus-visible,.tch-btn:focus-visible,.tch-in:focus-visible,.tch-card:focus-visible{outline:3px solid #fff}';
  document.head.appendChild(st);

  /* ---------- the teacher window ---------- */
  var box = null, body = null, poll = 0, prevFocus = null;
  function close() { clearInterval(poll); poll = 0; clearInterval(mk); mk = 0; document.body.classList.remove('tch-open'); try { window.stopReadAloud && window.stopReadAloud(); } catch (e) { } if (box) { box.remove(); box = null; } try { if (prevFocus && prevFocus.focus) prevFocus.focus(); } catch (e) { } }
  function openBox(title) {
    if (box) box.remove();
    prevFocus = document.activeElement;
    box = document.createElement('div'); box.className = 'tch'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'OVA Teacher');
    box.innerHTML = '<div class="tch-box"><div class="tch-h"><span style="font-size:22px">\uD83C\uDF93</span><b>' + esc(title || 'OVA Teacher') + '</b><button class="tch-x" aria-label="Close">\u00d7</button></div><div class="tch-b"></div></div>';
    document.body.appendChild(box); document.body.classList.add('tch-open'); body = box.querySelector('.tch-b');
    box.querySelector('.tch-x').onclick = close;
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function esc1(e) { if (!box) { document.removeEventListener('keydown', esc1); return; } if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc1); } });
    return body;
  }
  function put(html) { if (body) { body.innerHTML = html; body.scrollTop = 0; } }
  function money(n) { return '$' + (+n).toFixed(2); }
  function cedi(n) { return 'GH\u00a2' + (+n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function fail(e) { put('<p>' + esc(e && e.message || 'Something went wrong.') + '</p><button class="tch-btn alt" id="tb">Back</button>'); var b = body.querySelector('#tb'); if (b) b.onclick = function () { home(''); }; }
  var STX = { awaiting: 'Waiting for your payment', submitted: 'Merchant is checking', confirmed: 'Paid. Ready to teach', taught: 'Taught', rejected: 'Not accepted' };

  function home(topic) {
    clearInterval(poll); poll = 0; try { window.stopReadAloud && window.stopReadAloud(); } catch (e) { }
    put('<div class="tch-dots"><i></i><i></i><i></i></div>');
    api('/api/teach/mine').then(function (d) {
      if (!d.on) return put('<p>The teacher is resting right now. Please try again later. You have not been charged.</p>');
      var sel = d.merchants.length === 1 ? d.merchants[0].id : '', h = '';
      h += '<h2>Learn anything, head to toe</h2><p class="tch-mute">Tell me a topic. I teach it from the very beginning in simple words, with pictures. One lesson costs <b>' + money(d.price) + '</b>.</p>';
      h += '<div class="tch-note">You pay the merchant directly. This payment does <b>not</b> use or change your wallet balance.</div>';
      h += '<label for="tt"><b>What do you want to learn?</b></label><input class="tch-in" id="tt" maxlength="120" placeholder="For example: How electricity works" value="' + esc(topic || '') + '">';
      h += '<b>Pay which merchant?</b>';
      if (!d.merchants.length) h += '<p class="tch-mute">No merchant is available yet. Please check back soon.</p>';
      d.merchants.forEach(function (m) {
        h += '<div class="tch-card pick' + (m.id === sel ? ' on' : '') + '" tabindex="0" role="radio" aria-checked="' + (m.id === sel) + '" data-m="' + esc(m.id) + '"><b>' + esc(m.name) + '</b>' + (m.sell ? '<span class="tch-tag">' + cedi(d.price * m.sell) + '</span>' : '') + '<div class="tch-mute">' + esc(m.info || '') + '</div></div>';
      });
      h += '<button class="tch-btn" id="tgo">Get my payment code</button>';
      if (d.lessons.length) {
        h += '<h3>My lessons</h3>';
        d.lessons.forEach(function (l) { h += '<div class="tch-card pick" tabindex="0" data-l="' + esc(l.code) + '"><b>' + esc(l.topic) + '</b><span class="tch-tag">' + esc(STX[l.status] || l.status) + '</span><div class="tch-mute">' + esc(l.code) + ' \u00b7 ' + new Date(l.at).toLocaleDateString() + '</div></div>'; });
      }
      put(h);
      var pick = function (el) { body.querySelectorAll('[data-m]').forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-checked', 'false'); }); el.classList.add('on'); el.setAttribute('aria-checked', 'true'); sel = el.getAttribute('data-m'); };
      body.querySelectorAll('[data-m]').forEach(function (el) { el.onclick = function () { pick(el); }; el.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(el); } }; });
      body.querySelectorAll('[data-l]').forEach(function (el) {
        var go = function () { var l = d.lessons.filter(function (x) { return x.code === el.getAttribute('data-l'); })[0]; if (l) resume(l); };
        el.onclick = go; el.onkeydown = function (e) { if (e.key === 'Enter') go(); };
      });
      body.querySelector('#tgo').onclick = function () {
        var t = body.querySelector('#tt').value.trim(), b = this;
        if (t.length < 2) return body.querySelector('#tt').focus();
        if (!sel) return alert('Choose a merchant to pay.');
        b.disabled = true; b.textContent = 'Checking your topic...';
        api('/api/teach/create', { topic: t, merchant: sel }).then(function (r) { api('/api/teach/mine').then(function (x) { var l = x.lessons.filter(function (y) { return y.code === r.code; })[0]; l ? resume(l) : home(''); }); }).catch(function (e) { b.disabled = false; b.textContent = 'Get my payment code'; alert(e.message); });
      };
    }).catch(fail);
  }

  function resume(l) {
    clearInterval(poll); poll = 0;
    if (l.status === 'awaiting') return payView(l);
    if (l.status === 'submitted') return waitView(l);
    if (l.status === 'confirmed' || l.status === 'taught') return startLesson(l);
    put('<h2>' + esc(l.topic) + '</h2><p>' + esc(l.note || 'The merchant could not accept this payment. Nothing was taken from your wallet.') + '</p><button class="tch-btn alt" id="tb">Back</button>');
    body.querySelector('#tb').onclick = function () { home(''); };
  }
  function msgBtn(l) { return '<button class="tch-btn alt" data-omsg="' + esc(l.code) + '">Message ' + esc(l.merchant) + '</button>'; }
  function payView(l) {
    put('<h2>Pay ' + esc(l.merchant) + '</h2><div class="tch-card"><div class="tch-mute">Lesson</div><b>' + esc(l.topic) + '</b><div class="tch-mute" style="margin-top:8px">Your code</div><b style="font-size:20px;letter-spacing:1px">' + esc(l.code) + '</b></div>' +
      '<p>Send <b>' + (l.ghs ? cedi(l.ghs) + ' (' + money(l.amount) + ')' : money(l.amount)) + '</b> to the merchant:</p><div class="tch-card">' + esc(l.info || 'Ask the merchant for payment details.') + '</div>' +
      '<div class="tch-note">This does not touch your wallet. Put your code in the payment note if you can.</div>' +
      '<label for="tr"><b>Your payment reference or sender name</b></label><input class="tch-in" id="tr" maxlength="120" placeholder="Reference from your payment message">' +
      '<button class="tch-btn" id="tp">I have paid</button>' + msgBtn(l) + '<button class="tch-btn alt" id="tb">Back</button>');
    body.querySelector('#tb').onclick = function () { home(''); };
    body.querySelector('#tp').onclick = function () {
      var ref = body.querySelector('#tr').value.trim(), b = this; if (ref.length < 3) return body.querySelector('#tr').focus();
      b.disabled = true; api('/api/teach/paid', { code: l.code, ref: ref }).then(function () { l.status = 'submitted'; waitView(l); }).catch(function (e) { b.disabled = false; alert(e.message); });
    };
  }
  function waitView(l) {
    put('<h2>Waiting for ' + esc(l.merchant) + '</h2><p>Thank you! The merchant is checking that your ' + money(l.amount) + ' arrived. This page updates by itself, usually within a few minutes.</p><div class="tch-dots"><i></i><i></i><i></i></div><div class="tch-card"><b>' + esc(l.topic) + '</b><div class="tch-mute">' + esc(l.code) + '</div></div>' + msgBtn(l) + '<button class="tch-btn alt" id="tb">Close and come back later</button>');
    body.querySelector('#tb').onclick = close;
    clearInterval(poll);
    poll = setInterval(function () {
      api('/api/teach/mine').then(function (d) { var x = d.lessons.filter(function (y) { return y.code === l.code; })[0]; if (x && x.status !== 'submitted') { clearInterval(poll); poll = 0; resume(x); } }).catch(function () { });
    }, 7000);
  }
  function startLesson(l) {
    if (l.status === 'confirmed') {
      put('<h2>Payment confirmed \u2705</h2><p>' + esc(l.merchant) + ' received your payment. Ready to learn <b>' + esc(l.topic) + '</b>?</p><button class="tch-btn" id="ts">Start my lesson</button><button class="tch-btn alt" id="tb">Back</button>');
      body.querySelector('#tb').onclick = function () { home(''); };
      body.querySelector('#ts').onclick = function () { make(l); };
    } else make(l);
  }
  var mk = 0;
  function make(l) {
    clearInterval(mk); mk = 0;
    put('<h2>' + esc(l.topic) + '</h2><p class="tch-mute">Writing your lesson and drawing the pictures. This can take up to a minute. You can keep this window open.</p><div class="tch-dots"><i></i><i></i><i></i></div>');
    var t0 = Date.now(), busy = false;
    function failed(e) {
      clearInterval(mk); mk = 0;
      if (!box) return;
      put('<p>' + esc(e && e.message || 'Something went wrong.') + '</p><button class="tch-btn" id="tr2">Try again</button><button class="tch-btn alt" id="tb">Back</button>');
      body.querySelector('#tb').onclick = function () { home(''); }; body.querySelector('#tr2').onclick = function () { make(l); };
    }
    function step(first) {
      if (busy || !box) return; busy = true;
      api('/api/teach/lesson', first ? { code: l.code, start: 1 } : { code: l.code }).then(function (d) {
        busy = false;
        if (d.lesson) { clearInterval(mk); mk = 0; if (box) show(d.topic, d.lesson); }
        else if (Date.now() - t0 > 270000) failed(new Error('This is taking too long. Your payment is safe: tap Try again.'));
      }).catch(function (e) { busy = false; var m = String(e && e.message || ''); if (/Failed to fetch|NetworkError|Load failed/i.test(m) && Date.now() - t0 < 270000) return; failed(e); });
    }
    step(true);
    mk = setInterval(function () { step(false); }, 4000);
  }
  function paras(t) { return String(t || '').split(/\n\s*\n/).map(function (p) { return '<p>' + esc(p.trim()) + '</p>'; }).join(''); }
  function show(topic, z) {
    var h = '<h2>' + esc(z.title) + '</h2>' + (z.hook ? '<p class="tch-mute">' + esc(z.hook) + '</p>' : '') + '<div id="tch-ra"></div>';
    z.sections.forEach(function (s, i) {
      h += '<h3>' + (i + 1) + '. ' + esc(s.heading) + (typeof window.speak === 'function' ? '<button class="tch-sp" data-sp="' + i + '" aria-label="Read this part aloud">\uD83D\uDD0A</button>' : '') + '</h3>' + paras(s.body);
      if (s.visual) h += figure(s.visual);
      if (s.analogy) h += '<div class="tch-ana">\uD83D\uDCA1 ' + esc(s.analogy) + '</div>';
    });
    if (z.terms.length) { h += '<h3>Words to know</h3>'; z.terms.forEach(function (t) { h += '<div class="tch-card"><b>' + esc(t.term) + '</b><div>' + esc(t.meaning) + '</div></div>'; }); }
    if (z.mistakes.length) h += '<h3>Mistakes to avoid</h3><ul>' + z.mistakes.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>';
    if (z.practice.length) { h += '<h3>Test yourself</h3>'; z.practice.forEach(function (p, i) { h += '<details><summary>' + (i + 1) + '. ' + esc(p.q) + '</summary><p style="margin-top:8px">' + esc(p.a) + '</p></details>'; }); }
    if (z.recap.length) h += '<h3>Quick recap</h3><ul>' + z.recap.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>';
    if (z.next) h += '<div class="tch-note"><b>Next:</b> ' + esc(z.next) + '</div>';
    h += '<p class="tch-mute">This lesson is saved under My lessons. You can open it again any time at no extra cost.</p><button class="tch-btn alt" id="tb">Back to my lessons</button>';
    put(h);
    var ra = body.querySelector('#tch-ra');   /* the same optional reading box as the courses: Start, Pause, Back a sentence, Start over */
    if (ra && typeof window.LNReadBox === 'function') { var rb = window.LNReadBox('teach', function () { return lessonText(z); }); var sub = rb.querySelector('.ra-sub'); if (sub) sub.textContent = 'Optional. The bot will read this whole lesson aloud while you follow along.'; ra.appendChild(rb); }
    body.querySelector('#tb').onclick = function () { home(''); };
    body.querySelectorAll('[data-sp]').forEach(function (b) { b.onclick = function () { try { if (window.stopReadAloud) window.stopReadAloud(); window.speak(z.sections[+b.getAttribute('data-sp')].body.replace(/\n+/g, ' ')); } catch (e) { } }; });
  }
  function openTeacher(topic) { openBox('OVA Teacher'); home(topic || ''); }
  window.ovaTeacher = openTeacher;

  /* ---------- chat: "teach me ..." ---------- */
  var prevAsk = window.ask, awaiting = false;
  function parse(q) {
    var m;
    if ((m = q.match(/^(?:please\s+)?(?:(?:can|could|will)\s+you\s+)?teach\s+me\s*(?:about\s+)?(.*)$/i))) return m[1];
    if ((m = q.match(/^(?:teacher mode|be my teacher|start (?:a )?(?:paid )?lesson|i want (?:a )?(?:full |complete |paid )?lesson|(?:full |paid )?lesson)\b\s*(?:on|about)?\s*(.*)$/i))) return m[1];
    if ((m = q.match(/^(?:explain|teach)\s+(.+?)\s+(?:from\s+(?:head to toe|head to foot|scratch|zero|a to z|start to finish)|head to toe)\b/i))) return m[1];
    return null;
  }
  function chips(list) { try { if (window.ovaAttach) window.ovaAttach(list); } catch (e) { } }
  function bot(t) { window.say('bot', t); try { if (typeof window.speak === 'function') window.speak(t); } catch (e) { } }
  function offer(raw, topic) {
    window.say('me', raw);
    setTimeout(function () {
      if (!topic) { awaiting = true; bot('I would love to teach you! A full lesson, from the basics with pictures, costs $1 and is paid to a merchant (it does not touch your wallet). What topic do you want to learn?'); return; }
      bot('I can teach "' + topic + '" from head to toe, in simple words with pictures. The lesson costs $1, paid to a merchant. It does not touch your wallet. Shall we start?');
      chips([['Pay $1 and start', function () { openTeacher(topic); }], ['Explain it free instead', function () { prevAsk('Explain ' + topic + ' simply'); }]]);
    }, 350);
  }
  if (typeof prevAsk === 'function') {
    window.ask = function (q) {
      var raw = String(q == null ? '' : q).trim();
      if (raw) {
        if (awaiting) { awaiting = false; if (!/^(no|nope|cancel|never ?mind|stop|not now)\b/i.test(raw) && raw.length <= 120) return offer(raw, raw.replace(/^(?:about|on)\s+/i, '')); }
        var t = parse(raw); if (t !== null) return offer(raw, t.replace(/[?.!]+$/, '').trim());
      }
      return prevAsk(q);
    };
  }
  /* a Teacher bar right under the chat header, clear of the voice and close buttons */
  function addBtn() {
    var c = document.getElementById('chat'), h = c && c.querySelector('.chead'); if (!h || c.querySelector('.tch-bar')) return;
    var old = h.querySelector('.tch-hbtn'); if (old) old.remove();
    var bar = document.createElement('div'); bar.className = 'tch-bar';
    var b = document.createElement('button'); b.type = 'button'; b.innerHTML = '\uD83C\uDF93 <span>Teacher: a full lesson</span> <b>$1</b>'; b.setAttribute('aria-label', 'Teacher: a full lesson for one dollar');
    b.onclick = function () { openTeacher(''); };
    bar.appendChild(b); h.parentNode.insertBefore(bar, h.nextSibling);
  }
  addBtn(); setTimeout(addBtn, 1500);
  function mountCard() {
    var c = document.getElementById('tcard'), t = document.getElementById('tbot'); if (!c) return;
    if (t && !t.firstChild && typeof window.bot3d === 'function') t.innerHTML = window.bot3d('', 1);
    c.onclick = function () { openTeacher(''); };
  }
  mountCard();
})();
