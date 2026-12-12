#!/usr/bin/env node
/* Builds bot-kb.json: the searchable knowledge base the learnOVA bot uses to answer questions about courses and lessons.
 *
 * Why a browser? The app assembles its lessons at page load from several files (index.html, course-split.js,
 * new-courses.json, topic-explainer-data.js, career-data-*.js ...). Reading the finished result from a real page is the
 * only way to be sure the bot sees exactly what learners see.
 *
 * Run after you add or edit courses:   node tools/build-bot-kb.js
 * Needs Playwright with Chromium (dev machine only). The server itself only reads the generated bot-kb.json.
 * Options: --raw path/to/raw.json  build from an already dumped file instead of launching a browser.
 */
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'bot-kb.json');

const strip = h => String(h || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d)>/gi, '\n').replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/[ \t]{2,}/g, ' ').trim();
const cap = (s, n) => s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') + '...';
const LV = ['Beginner', 'Intermediate', 'Advanced', 'Mastery'];

function build(raw) {
  const out = [], title = {};
  raw.courses.forEach(c => title[c.id] = c.t);
  const add = (k, c, l, t, x) => { x = cap(strip(x), 2600); if (x.length > 20) out.push({ k, c, l, t: strip(t).slice(0, 120), x }); };

  raw.courses.forEach(c => {
    const cb = raw.CB[c.id] || {}, vids = (raw.VID && raw.VID[c.id]) || [];
    add('ov', c.id, -1, c.t, `${c.t} is a ${c.c} course on learnOVA. Price: $${c.p} one-time for all 4 levels (Beginner, Intermediate, Advanced, Mastery). Size: ${c.m}. You learn: ${raw.BI[c.id] || ''}.` +
      (cb.l ? ` Level goals: ${cb.l.join(' ')}` : '') +
      (vids.length ? ` Videos: ${vids.map(v => v[1]).join('; ')}.` : ''));
    if (cb.o) add('cr', c.id, -1, c.t + ' careers and income',
      `${c.t}: careers and income. ${cb.o.join(' ')} Jobs and roles: ${(cb.j || []).map(j => j[0] + ' (' + j[1] + ')').join('; ')}. Ways to earn: ${(cb.e || []).map(e => e[0] + ' (' + e[1] + ')').join('; ')}. Earnings are never guaranteed: they depend on skill, effort, location and demand.`);
    (raw.D[c.id] || []).forEach((L, lv) => {
      const lessons = L.filter(s => s.indexOf('|') < 0 && s[0] !== '@');
      add('ol', c.id, lv, c.t + ' level ' + (lv + 1) + ' outline',
        `${c.t}, level ${lv + 1} (${LV[lv]}) topics: ` + lessons.map(s => s.split(':')[0].slice(0, 70)).join('; ') + '.');
      L.forEach(s => {
        if (s.indexOf('|') > 0 && s[0] !== '@') return;                 // test questions are never indexed, so the bot cannot leak answers
        if (s[0] === '@') return add('pr', c.id, lv, 'Practical: ' + s.slice(1).split(':')[0].slice(0, 70), s.slice(1));
        const i = s.indexOf(':'), head = i > 0 && i < 90 ? s.slice(0, i) : s.split(/\s+/).slice(0, 6).join(' ');
        add('ls', c.id, lv, head, i > 0 && i < 90 ? s.slice(i + 1) : s);
      });
    });
  });
  Object.keys(raw.TX || {}).forEach(key => {
    const m = /^(\d+)\|(.*?):?$/.exec(key), e = raw.TX[key]; if (!m) return;
    const rows = (e.rows || []).map(r => r[0] + ': ' + (Array.isArray(r[1]) ? r[1].join('; ') : r[1])).join('\n');
    const ex = (e.ex || []).map(x => 'Example - ' + x[0] + ': ' + x[1]).join('\n');
    add('ls', +m[1], -1, (e.title || m[2]) + ' (explainer)', rows + '\n' + ex);
  });
  (raw.FREE || []).forEach(f => (f.topics || []).forEach(t =>
    add('fr', f.id, -1, f.t + ': ' + t.t, `Free course "${f.t}", topic "${t.t}". ${t.x} Try it: ${t.do || ''}`)));
  (raw.GAME || []).forEach(g => add('gb', 0, -1, g.q, `Question: ${g.q} Answer: ${g.a}. ${g.explain || ''}`));
  if ((raw.LIB || []).length) add('lib', 0, -1, 'Library stories and books',
    'The Library (Courses tab > Library) has original stories and short books to read: ' + raw.LIB.map(i => `${i.t} (${i.kind}, ${i.cat}, ${i.mins} min): ${i.blurb}`).join(' | '));
  return { built: new Date().toISOString().slice(0, 10), courses: raw.courses.map(c => ({ id: c.id, t: c.t, c: c.c, p: c.p })), chunks: out };
}

async function dump() {
  const port = 3900 + Math.floor(Math.random() * 90), tmp = path.join(require('os').tmpdir(), 'kb-' + Date.now() + '.json');
  const srv = spawn('node', ['server.js'], { cwd: ROOT, env: { ...process.env, PORT: port, DATA_FILE: tmp, ANTHROPIC_API_KEY: '' }, stdio: 'ignore' });
  try {
    await new Promise(r => setTimeout(r, 1200));
    let chromium; try { ({ chromium } = require('playwright')); } catch (e) { throw new Error('Playwright is not installed (npm i -g playwright). Or pass --raw dump.json'); }
    const b = await chromium.launch(), p = await b.newPage();
    await p.goto('http://localhost:' + port + '/', { waitUntil: 'load' }); await p.waitForTimeout(2500);
    const raw = await p.evaluate(() => ({
      courses: courses.map(c => ({ id: c.id, t: c.t, c: c.c, p: c.p, m: c.m })), BI, D, FREE, TX, CB, VID: typeof VID !== 'undefined' ? VID : null,
      LIB: LIB.items.map(i => ({ id: i.id, kind: i.kind, cat: i.cat, t: i.t, blurb: i.blurb, mins: i.mins }))
    }));
    await b.close(); return raw;
  } finally { srv.kill(); try { fs.unlinkSync(tmp); } catch (e) { } }
}

(async () => {
  const ri = process.argv.indexOf('--raw');
  const raw = ri > 0 ? JSON.parse(fs.readFileSync(process.argv[ri + 1], 'utf8')) : await dump();
  try { raw.GAME = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'game-bank.json'), 'utf8')); } catch (e) { raw.GAME = []; }
  const kb = build(raw);
  fs.writeFileSync(OUT, JSON.stringify(kb));
  const by = {}; kb.chunks.forEach(c => by[c.k] = (by[c.k] || 0) + 1);
  console.log('Wrote', OUT, (fs.statSync(OUT).size / 1024).toFixed(0) + ' KB,', kb.chunks.length, 'chunks', JSON.stringify(by));
})().catch(e => { console.error(e.message); process.exit(1); });
