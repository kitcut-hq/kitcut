"""Builds bakeoff/index.html from the tests named on the command line (see bakeoff.sh)."""
import html, re, sys, datetime, pathlib
H = pathlib.Path(__file__).parent
def md(t):
    t = html.escape(t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t); t = re.sub(r'\*(.+?)\*', r'<i>\1</i>', t); t = re.sub(r'`(.+?)`', r'<code>\1</code>', t)
    out = []
    for line in t.split('\n'):
        if line.startswith('#'): out.append(f'<h4>{line.lstrip("# ")}</h4>')
        elif line.startswith('- '): out.append(f'<li>{line[2:]}</li>')
        elif line.strip(): out.append(f'<p>{line}</p>')
    return '\n'.join(out)
cards = []
for d in sys.argv[1:]:
    n = pathlib.Path(d).name; b = H / 'bakeoff' / n
    if not (b / 'film.js').exists(): continue
    brief = (b / 'brief.md').read_text(); title = re.search(r'^# Brief: (.+)$', brief, re.M); title = title.group(1) if title else n
    notes = (b / 'notes.md').read_text() if (b / 'notes.md').exists() else ''
    cards.append(f'''<figure><video src="films/{n}.mp4" playsinline controls loop preload="metadata"></video>
<figcaption><h3>{html.escape(title)}</h3><p class="links"><a href="sheets/{n}.png">stills</a> · <a href="sheets/{n}-audit.png">spacing check</a> · <a href="{n}/film.js">film.js</a></p>
<details><summary>Brief</summary>{md(brief)}</details><details><summary>Claude's notes</summary>{md(notes)}</details></figcaption></figure>''')
page = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Recipe bakeoff</title><style>
:root{{--bg:#f3f5fa;--panel:#fff;--ink:#111127;--ink2:#6b6b7f;--line:#e3e5ee}}
@media (prefers-color-scheme:dark){{:root{{--bg:#111127;--panel:#1b1b33;--ink:#f3f5fa;--ink2:#a3a3b8;--line:#2e2e48}}}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif}} main{{max-width:1400px;margin:0 auto;padding:24px 16px}}
h1{{font-size:28px;margin:0 0 6px}} .lead{{color:var(--ink2);max-width:760px}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:20px;margin-top:20px}}
figure{{margin:0;background:var(--panel);border:1px solid var(--line);border-radius:14px;overflow:hidden}}
video{{width:100%;aspect-ratio:9/16;display:block;background:#000}} figcaption{{padding:12px 14px}} h3{{margin:0 0 4px;font-size:18px}}
.links a{{color:inherit}} details{{margin-top:8px;font-size:14px}} summary{{cursor:pointer;font-weight:600}} h4{{margin:10px 0 4px;font-size:14px}} p,li{{margin:4px 0}}
</style></head><body><main><h1>Recipe bakeoff: product-promo-10s</h1>
<p class="lead">{datetime.date.today():%d %B %Y}. Each film was made by a fresh Claude given only the recipe (recipe.md), the kit (craft.js), the check (render.sh) and the brand's brief and pictures. Nothing else was said to it.</p>
<div class="grid">{''.join(cards)}</div></main></body></html>'''
(H / 'bakeoff' / 'index.html').write_text(page); print('page:', H / 'bakeoff' / 'index.html')
