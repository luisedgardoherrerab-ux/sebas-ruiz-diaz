"""Arma la pestaña Relatos a partir de relatos.json. Uso: python3 src/relatos/armar.py
Cada foto va en assets/<nombre>.webp (blanco y negro) y, si hay, assets/<nombre>-color.webp."""
import json, os, struct
from html import escape as e
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
VIEJOS = os.path.join(R, 'relatos')
for f in (os.listdir(VIEJOS) if os.path.isdir(VIEJOS) else []): os.remove(os.path.join(VIEJOS, f))
L = json.load(open(os.path.join(R, 'src/relatos/relatos.json'), encoding='utf-8'))
ICONO = [l for l in open(os.path.join(R, 'index.html'), encoding='utf-8') if 'rel="icon"' in l][0].strip()
SITIO = 'https://sebastianrdj.com.ar/'

def medida(n):
    d = open(os.path.join(R, f'assets/{n}.webp'), 'rb').read(40)
    if d[12:16] == b'VP8X': return 1 + int.from_bytes(d[24:27], 'little'), 1 + int.from_bytes(d[27:30], 'little')
    if d[12:16] == b'VP8L':
        b = int.from_bytes(d[21:25], 'little'); return (b & 0x3fff) + 1, ((b >> 14) & 0x3fff) + 1
    w, h = struct.unpack('<HH', d[26:30]); return w & 0x3fff, h & 0x3fff

def foto(f, base, clase=''):
    n, alt = f; w, h = medida(n); color = os.path.exists(os.path.join(R, f'assets/{n}-color.webp'))
    c = f'<img class="color" src="{base}assets/{n}-color.webp" alt="" aria-hidden="true" width="{w}" height="{h}" loading="lazy">' if color else ''
    t = ' tabindex="0" aria-label="Ver la foto a color"' if color else ''
    return f'<figure class="foto {clase}"><div{t}><img src="{base}assets/{n}.webp" alt="{e(alt)}" width="{w}" height="{h}">{c}</div></figure>'

def tapa(x):
    n = x["fotos"][0][0]; return next(c for c in (f'assets/{n}-og.jpg', f'assets/{n}-color.webp', f'assets/{n}.webp') if os.path.exists(os.path.join(R, c)))

def pagina(titulo, desc, url, img, base, cuerpo):
    return f'''<!DOCTYPE html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(titulo)}</title>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#DFDED9">
<meta property="og:title" content="{e(titulo)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:type" content="article">
<meta property="og:url" content="{SITIO}{url}">
<meta property="og:image" content="{SITIO}{img}">
<meta name="twitter:card" content="summary_large_image">
{ICONO}
<link rel="stylesheet" href="{base}assets/estilo.css?v=12">
<link rel="stylesheet" href="{base}assets/relatos.css?v=3">
</head>
<body class="relatos">
<header class="tapa">
  <a class="marca" href="{base}">Sebas Ruiz Díaz</a>
  <nav aria-label="Secciones">
    <a href="{base}#cocteles">Cócteles</a>
    <a href="{base}relatos.html" aria-current="page">Relatos</a>
    <a href="{base}#recorrido">Recorrido</a>
    <a href="{base}#contacto">Contacto</a>
  </nav>
</header>
<main>
{cuerpo}
</main>
<footer><p>Beber con moderación. Prohibida su venta a menores de 18 años.</p></footer>
</body>
</html>
'''

os.makedirs(os.path.join(R, 'relatos'), exist_ok=True)
for i, x in enumerate(L):
    ded = f'<p class="para">{e(x["dedicatoria"])}</p>' if x.get('dedicatoria') else ''
    frase = f'<blockquote><p>{e(x["frase"])}</p></blockquote>' if x.get('frase') else ''
    otro = L[(i + 1) % len(L)] if len(L) > 1 else None
    sig = f'<a class="boton oscuro" href="{otro["slug"]}.html">Leer {e(otro["nombre"])}</a> ' if otro else ''
    resto = ''.join(foto(f, '../') for f in x['fotos'][1:])
    lleva = ''.join(f'<li>{f"<b>{e(r[0])}</b> " if r[0] else ""}<span>{e(r[1])}{f"<small>{e(r[2])}</small>" if len(r) > 2 else ""}</span></li>' for r in x['receta'])
    nota = f'<p>{e(x["nota"])}</p>' if x.get('nota') else ''
    pasos = ('<div><h2>Se hace así</h2><ol>' + ''.join(f'<li>{e(p)}</li>' for p in x['pasos']) + '</ol>' + (f'<p>En copa {e(x["copa"])}.</p>' if x.get('copa') else '') + '</div>') if x['pasos'] else ''
    cuerpo = f'''<article>
  <header class="abre">
    <div><h1>{e(x["nombre"])}</h1>{ded}<p class="bajada">{e(x["bajada"])}</p></div>
    {foto(x["fotos"][0], '../', 'grande')}
  </header>
  <section class="cuento" aria-label="La historia">{''.join(f'<p>{e(p)}</p>' for p in x["historia"])}{frase}</section>
  <section class="ficha{'' if x["pasos"] else ' sola'}">
    <div><h2>Lleva</h2><ul class="receta">{lleva}</ul>{nota}</div>{pasos}
  </section>
  {f'<section class="mas">{resto}</section>' if resto else ''}
  <p class="sigue">{sig}<a class="boton oscuro" href="../relatos.html">Todos los relatos</a></p>
</article>'''
    open(os.path.join(R, f'relatos/{x["slug"]}.html'), 'w', encoding='utf-8').write(pagina(f'{x["nombre"]}, un cóctel de Sebas Ruiz Díaz', x['bajada'], f'relatos/{x["slug"]}.html', tapa(x), '../', cuerpo))
I = json.load(open(os.path.join(R, 'src/relatos/intro.json'), encoding='utf-8'))
lista = ''.join(f'<li><a href="relatos/{x["slug"]}.html">{foto(x["fotos"][0], "")}<span class="nombre">{e(x["nombre"])}</span><span class="linea">{e(x["bajada"])}</span></a></li>' for x in L)
textos = ''.join(f'<p>{t}</p>' for t in I['texto'])
cuerpo = f'<header class="intro"><h1>Coctelería narrativa</h1><p class="bajada">Convertir un relato en un cóctel.</p></header><section class="manifiesto">{textos}<p class="lema-tecnica"><strong>{e(I["cierre"])}</strong></p></section><section class="indice"><h2>Los relatos</h2><ul>{lista}</ul></section>'
open(os.path.join(R, 'relatos.html'), 'w', encoding='utf-8').write(pagina('Coctelería narrativa, por Sebas Ruiz Díaz', 'Convertir un relato en un cóctel, donde cada ingrediente, cada técnica y cada textura tiene una razón de ser.', 'relatos.html', tapa(L[0]), '', cuerpo))
print('Listo:', ', '.join(x['slug'] for x in L))
