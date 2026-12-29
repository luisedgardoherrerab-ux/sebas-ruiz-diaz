"""Pone los relatos dentro de index.html, entre las marcas <!-- relatos --> y <!-- /relatos -->.
Uso: editar relatos.json (el más nuevo va primero) y correr: python3 src/relatos/armar.py
Cada foto va en assets/<foto>.webp (con el tono de la web) y assets/<foto>-color.webp."""
import json, os
from html import escape as e
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
lee = lambda n: json.load(open(os.path.join(R, 'src/relatos', n), encoding='utf-8'))
I, L = lee('intro.json'), lee('relatos.json')

def nombres(t, x):
    # cada persona va resaltada y con su link una sola vez por cóctel: la primera
    t = e(t); hechos = x.setdefault('_hechos', set())
    for n, url in x.get('personas', {}).items():
        if url and n not in hechos and n in t: t = t.replace(n, f'<a class="quien" href="{e(url)}" target="_blank" rel="noopener">{n}</a>', 1); hechos.add(n)
    return t

def uno(x):
    f = x['foto']; a = f'src="assets/{f["archivo"]}'
    lleva = ''.join(f'<li><b>{e(n)}</b><span>{e(q)}</span></li>' for n, q in x['receta'])
    pasos = f'<ol class="pasos">{"".join(f"<li>{e(p)}</li>" for p in x["pasos"])}</ol>' if x.get('pasos') else ''
    para = f'<p class="para">{nombres(x["dedicatoria"], x)}</p>' if x.get('dedicatoria') else ''
    return f'''  <article class="cuento" id="{x["slug"]}">
    <figure class="foto"><div tabindex="0" aria-label="Ver la foto a color"><img {a}.webp?v=2" alt="{e(f["alt"])}" width="{f["ancho"]}" height="{f["alto"]}" loading="lazy"><img class="color" {a}-color.webp" alt="" aria-hidden="true" width="{f["ancho"]}" height="{f["alto"]}" loading="lazy"></div></figure>
    <div class="cuento-texto">
      <h3>{e(x["nombre"])}</h3>
      {para}
      {"".join(f"<p>{nombres(p, x)}</p>" for p in x["historia"])}
      <details><summary>Ver qué lleva</summary><ul class="lleva">{lleva}</ul>{pasos}</details>
    </div>
  </article>
'''

seccion = f'''<!-- relatos -->
<section class="relatos" id="narrativa">
  <div class="manifiesto">
    <h2>Coctelería narrativa</h2>
    <div>{"".join(f"<p>{t}</p>" for t in I["texto"])}</div>
    <p class="tecnica"><strong>{e(I["cierre"])}</strong></p>
  </div>
{"".join(uno(x) for x in L)}</section>
<!-- /relatos -->'''
p = os.path.join(R, 'index.html'); s = open(p, encoding='utf-8').read()
i, j = s.index('<!-- relatos -->'), s.index('<!-- /relatos -->') + len('<!-- /relatos -->')
open(p, 'w', encoding='utf-8').write(s[:i] + seccion + s[j:])

# Direcciones propias para compartir: muestran la foto del cóctel y llevan a su lugar en la página
def puente(ruta, base, ancla, titulo, desc, img):
    os.makedirs(os.path.dirname(os.path.join(R, ruta)) or R, exist_ok=True); u = 'https://sebastianrdj.com.ar/'
    open(os.path.join(R, ruta), 'w', encoding='utf-8').write(f'''<!DOCTYPE html>
<html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(titulo)}</title><meta name="description" content="{e(desc)}">
<meta property="og:title" content="{e(titulo)}"><meta property="og:description" content="{e(desc)}"><meta property="og:type" content="article"><meta property="og:url" content="{u}{ruta}"><meta property="og:image" content="{u}{img}"><meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0; url={base}#{ancla}"><script>location.replace('{base}#{ancla}')</script></head>
<body style="background:#292A27;color:#EFEBE0;font-family:sans-serif"><a style="color:inherit" href="{base}#{ancla}">Ir al cóctel</a></body></html>
''')
for ruta in ('cocteleria-narrativa.html', 'relatos.html'): puente(ruta, './', 'narrativa', 'Coctelería narrativa, por Sebas Ruiz Díaz', 'Contar un relato a través de un cóctel.', f'assets/{L[0]["foto"]["archivo"]}-og.jpg')
for x in L:
    for carpeta in ('cocteleria-narrativa', 'relatos'): puente(f'{carpeta}/{x["slug"]}.html', '../', x['slug'], f'{x["nombre"]}, un cóctel de Sebas Ruiz Díaz', x['bajada'], f'assets/{x["foto"]["archivo"]}-og.jpg')
print('Listo:', ', '.join(x['slug'] for x in L))
