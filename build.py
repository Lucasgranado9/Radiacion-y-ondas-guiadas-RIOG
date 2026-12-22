#!/usr/bin/env python3
"""Construye index.html a partir de src/.

  python3 build.py

Los apuntes se escriben en src/apuntes/<tema>.md con Markdown y estas extensiones:
  $$ ... $$ (n)          ecuación destacada (n = número de la ecuación en el PDF, opcional)
  $$! ... $$ (n)         ecuación clave (resaltada)
  $...$  o  \\( ... \\)    fórmula en línea
  [[fig archivo | Pie]]  figura de img/fig/archivo.webp
  [[lab id | Texto]]     botón «Pruébalo en el laboratorio»
  :::key / :::tip / :::warn / :::ex / :::def  ...  :::   cajas
"""
import re, json, html, hashlib, pathlib, markdown

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / 'src'

ICON_FLASK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3"/><path d="M7 15h10"/></svg>'
ICON_CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true" class="arr"><path d="m9 6 6 6-6 6"/></svg>'


def slug(s):
    s = re.sub(r'<[^>]+>', '', s)
    s = s.lower()
    for a, b in zip('áéíóúüñ', 'aeiouun'):
        s = s.replace(a, b)
    s = re.sub(r'[^a-z0-9]+', '-', s).strip('-')
    return s[:60] or 'sec'


def convert(md, tid):
    maths = []

    def keep(x):
        maths.append(x)
        return f'\u0000{len(maths)-1}\u0000'

    # ecuaciones destacadas
    def disp(m):
        key = m.group(1) == '!'
        body = m.group(2).strip()
        n = m.group(3)
        attrs = ' class="eq key"' if key else ' class="eq"'
        if n:
            attrs += f' data-n="{n}"'
        return '\n\n' + keep(f'<div{attrs}>\\[{html.escape(body, quote=False)}\\]</div>') + '\n\n'
    md = re.sub(r'\$\$(!?)([\s\S]+?)\$\$(?:[ \t]*\((\d+[a-z]?(?:[–-]\d+)?)\))?', disp, md)
    md = re.sub(r'\\\(([\s\S]+?)\\\)', lambda m: keep('\\(' + html.escape(m.group(1), quote=False) + '\\)'), md)
    md = re.sub(r'(?<![\\$\w])\$([^$\n]+?)\$(?!\w)', lambda m: keep('\\(' + html.escape(m.group(1), quote=False) + '\\)'), md)

    # figuras
    def fig(m):
        parts = [p.strip() for p in m.group(1).split('|')]
        f = parts[0]
        cap = parts[1] if len(parts) > 1 else ''
        cls = ' sm' if f.endswith(' sm') else ''
        f = f.replace(' sm', '')
        alt = html.escape(re.sub(r'<[^>]+>|\u0000\d+\u0000', '', cap)) or 'Figura'
        return '\n\n' + keep(f'<figure class="fig{cls}"><div class="pic"><img src="img/fig/{f}.webp" alt="{alt}" loading="lazy" decoding="async"></div>') + (f'\n<figcaption markdown="1">{cap}</figcaption>' if cap else '') + keep('</figure>') + '\n\n'
    md = re.sub(r'^\[\[fig ([^\]]+)\]\]\s*$', fig, md, flags=re.M)

    def lab(m):
        parts = [p.strip() for p in m.group(1).split('|')]
        lid = parts[0]
        txt = parts[1] if len(parts) > 1 else 'Abrir el laboratorio'
        return '\n\n' + keep(f'<button class="try" type="button" data-lab="{lid}"><span class="ic">{ICON_FLASK}</span><span><small>Pruébalo en el laboratorio</small><b>{html.escape(txt)}</b></span>{ICON_CHEV}</button>') + '\n\n'
    md = re.sub(r'^\[\[lab ([^\]]+)\]\]\s*$', lab, md, flags=re.M)

    # cajas
    md = re.sub(r'^:::(key|tip|warn|ex|def)\s*$', lambda m: '\n<div class="' + ('key-box' if m.group(1) == 'key' else m.group(1)) + '" markdown="1">\n', md, flags=re.M)
    md = re.sub(r'^:::\s*$', '\n</div>\n', md, flags=re.M)

    out = markdown.markdown(md, extensions=['tables', 'md_in_html', 'sane_lists'], output_format='html5')
    for _ in range(3):
        out = re.sub('\u0000(\\d+)\u0000', lambda m: maths[int(m.group(1))], out)
    out = out.replace('<p><div', '<div').replace('</div></p>', '</div>').replace('<p><figure', '<figure').replace('</figure></p>', '</figure>').replace('<p><button', '<button').replace('</button></p>', '</button>')
    out = re.sub(r'<table>', '<div class="tb"><table>', out)
    out = re.sub(r'</table>', '</table></div>', out)

    # encabezados con id y número
    seen = set()
    def head(m):
        lvl, txt = m.group(1), m.group(2)
        sid = slug(txt)
        while sid in seen:
            sid += '-x'
        seen.add(sid)
        txt2 = re.sub(r'^((?:\d+\.)*\d+\.?)\s+', r'<span class="sn">\1</span> ', txt)
        return f'<h{lvl} id="{tid}-{sid}">{txt2}</h{lvl}>'
    out = re.sub(r'<h([23])>(.*?)</h\1>', head, out)
    return out


def tx(s):
    """Texto corto con fórmulas $...$ y **negrita** → HTML."""
    parts = re.split(r'(\$[^$]+\$)', s.strip())
    out = ''.join('\\(' + html.escape(p[1:-1], quote=False) + '\\)' if p.startswith('$') and len(p) > 2 else html.escape(p, quote=False) for p in parts)
    return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', out)


def preguntas():
    """src/preguntas/*.txt:  # apartado · > objetivo · ? pregunta · * correcta · - incorrecta · = explicación"""
    out, cur, q = {}, None, None
    for f in sorted((SRC / 'preguntas').glob('*.txt')):
        for n, line in enumerate(f.read_text(encoding='utf-8').splitlines(), 1):
            if not line.strip():
                continue
            k, v = line[0], line[2:]
            if k == '#':
                cur = out[v.strip()] = {'g': [], 'q': []}
            elif k == '>':
                cur['g'].append(tx(v))
            elif k == '?':
                q = {'q': tx(v), 'o': [], 's': ''}
                cur['q'].append(q)
            elif k == '*':
                q['o'].insert(0, tx(v))
            elif k == '-':
                q['o'].append(tx(v))
            elif k == '=':
                q['s'] = tx(v)
            else:
                raise SystemExit(f'{f.name}:{n}: línea no reconocida')
    for t, d in out.items():
        for q in d['q']:
            assert len(q['o']) == 4 and q['s'] and len(set(q['o'])) == 4, (t, q['q'])
    return out


def main():
    apuntes = {}
    for f in sorted((SRC / 'apuntes').glob('*.md')):
        apuntes[f.stem] = convert(f.read_text(encoding='utf-8'), f.stem)
    style = (SRC / 'style.css').read_text(encoding='utf-8')
    katex_css = (SRC / 'katex.css').read_text(encoding='utf-8')
    katex_js = (SRC / 'katex.js').read_text(encoding='utf-8')
    engine = (SRC / 'escena3d.js').read_text(encoding='utf-8') + '\n' + (SRC / 'engine.js').read_text(encoding='utf-8')
    temas = (SRC / 'temas.js').read_text(encoding='utf-8')
    app = (SRC / 'app.js').read_text(encoding='utf-8').replace('/*ESTUDIO*/', (SRC / 'estudio.js').read_text(encoding='utf-8'))
    tpl = (SRC / 'index.tpl.html').read_text(encoding='utf-8')
    datos = (SRC / 'datos.js').read_text(encoding='utf-8')
    quiz = preguntas()
    data = 'window.QUIZ=' + json.dumps(quiz, ensure_ascii=False).replace('</', '<\\/') + ';\nwindow.APUNTES=' + json.dumps(apuntes, ensure_ascii=False).replace('</', '<\\/') + ';'
    out = (tpl.replace('/*STYLE*/', katex_css + '\n' + style)
              .replace('/*KATEX*/', katex_js)
              .replace('/*ENGINE*/', engine)
              .replace('/*DATA*/', data + '\n' + temas + '\n' + datos)
              .replace('/*APP*/', app))
    (ROOT / 'index.html').write_text(out, encoding='utf-8')
    # copia sin conexión: la versión cambia cuando cambia el contenido
    ver = hashlib.sha1(out.encode()).hexdigest()[:10]
    imgs = sorted(str(p.relative_to(ROOT)) for p in (ROOT / 'img').rglob('*') if p.is_file())
    sw = (SRC / 'sw.js').read_text(encoding='utf-8').replace('__VER__', ver).replace('__IMGS__', json.dumps(imgs))
    (ROOT / 'sw.js').write_text(sw, encoding='utf-8')
    print(f'index.html: {len(out)/1024:.0f} KB · {len(apuntes)} apartados · {sum(len(d["q"]) for d in quiz.values())} preguntas propias')


if __name__ == '__main__':
    main()
