# Builds the Premium lessons for course 42 (premium-lessons/42-0..3.json) from tools/premium-it/<level>.txt.
# Each topic starts with "#". Lines are KEY: value. " ;; " separates list items, " = " separates a pair, "\n" breaks code lines.
import json, html, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
course = next(c for c in json.loads((root/'public/new-courses.json').read_text()) if c['id'] == 42)
esc = lambda s: html.escape(s, quote=False)
h3 = lambda t: f'<h3>{t}</h3>\n'
p = lambda s: f'<p>{esc(s)}</p>\n'
lst = lambda tag, items: f'<{tag}>\n' + ''.join(f'<li>{esc(i)}</li>\n' for i in items) + f'</{tag}>\n'
def table(a, b, rows):
    body = ''.join(f'<tr>\n<td>{esc(x)}</td>\n<td>{esc(y)}</td>\n</tr>\n' for x, y in rows)
    return f'<div class="fl-scroll"><table>\n<thead>\n<tr>\n<th>{a}</th>\n<th>{b}</th>\n</tr>\n</thead>\n<tbody>\n{body}</tbody>\n</table></div>\n'
items = lambda s: [x.strip() for x in s.split(' ;; ')]
pairs = lambda s: [x.split(' = ', 1) for x in items(s)]
INTRO = ['Learn what computers are made of and how to work with them safely.',
         'Understand each part well enough to choose, compare and upgrade a computer.',
         'Set up networks and software, protect data and practise safely.',
         'Plan, buy, assemble, test and look after your own PC.']
NEXT = ['Keep your one-page guide. Level 2 opens up the parts inside the case.',
        'Keep your specification sheet. Level 3 moves on to networks, software and safety.',
        'Keep your network plan. In Level 4 you plan and build a PC.',
        'Keep your build report as portfolio evidence, and help one person with their computer this month.']
for L in range(4):
    blocks = (root/f'tools/premium-it/{L}.txt').read_text().split('\n#')
    blocks = [b for b in blocks if b.strip('# \n')]
    assert len(blocks) == 10, (L, len(blocks))
    topics, bigs, checks = {}, [], []
    for i, block in enumerate(blocks):
        f = dict(l.split(': ', 1) for l in block.strip('#\n ').split('\n') if ': ' in l)
        row = course['levels'][L][i]
        q, right = row[2][0], row[2][1]
        q2, a2 = f['Q'].split(' = ', 1)
        h = h3('Learning objectives') + lst('ul', items(f['O']))
        h += h3('Why this matters') + p(f['W'])
        h += h3('Understanding this topic') + ''.join(p(x) for x in items(f['U']))
        h += h3('See it in real life') + f'<p><i>Illustration (a made-up example):</i> {esc(f["R"])}</p>\n'
        h += h3('The big idea') + p(f['B'])
        h += h3('Key words') + table('Key point', 'What it means', pairs(f['K']))
        if 'N' in f: h += h3('Stay safe') + f'<blockquote>{esc(f["N"])}</blockquote>\n'
        if 'C' in f: h += h3('Commands to try') + '<pre><code>' + esc(f['C'].replace('\\n', '\n')) + '</code></pre>\n' + h3('What the commands do') + p(f['D'])
        h += h3('Step by step') + lst('ol', items(f['S']))
        h += h3('Common mistakes') + table('Mistake', 'How to fix it', pairs(f['M']))
        if 'J' in f: h += h3('Jobs and money') + p(f['J'])
        h += h3('Exercise') + p(f['E']) + f'<p><strong>Sample answer:</strong> {esc(f["A"])}</p>\n'
        ask = f'Complete this: {q} …'
        h += h3('Check yourself') + lst('ol', [ask, q2]) + f'<p><strong>Answers:</strong> 1. {esc(right)}. 2. {esc(a2.rstrip("."))}.</p>\n'
        topics[str(i)] = {'t': row[0], 'h': h}
        bigs.append(f['B']); checks.append((q2, a2.rstrip('.')))
    intro = f'<p><strong>Level {L+1} of IT and Building Your Own PC.</strong> {INTRO[L]}</p>\n'
    intro += p('Work through the lessons in order. Unplug a computer before you open it, never open a power supply, and back up your files before you change anything important.')
    pick = [checks[n] for n in (0, 3, 6, 8)]
    end = h3(f'Level {L+1} summary') + lst('ul', bigs) + h3('Final knowledge check') + lst('ol', [q for q, _ in pick])
    end += '<p><strong>Answers:</strong> ' + ' '.join(f'{n+1}. {esc(a)}.' for n, (_, a) in enumerate(pick)) + '</p>\n' + h3('What next') + p(NEXT[L])
    (root/f'premium-lessons/42-{L}.json').write_text(json.dumps({'intro': intro, 'topics': topics, 'end': end}, ensure_ascii=False))
    print('built 42-%d' % L)
