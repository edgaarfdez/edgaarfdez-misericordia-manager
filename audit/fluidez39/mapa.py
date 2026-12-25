# Mapa de calor y tabla de las 64 cuadrículas a partir de los atlas de rendimiento.
#   python3 audit/fluidez39/mapa.py base.json nueva.json docs-0390
import json,sys,html
from pathlib import Path
B=json.load(open(sys.argv[1]))['celdas'];N=json.load(open(sys.argv[2]))['celdas'];sal=Path(sys.argv[3])
P=['#cde2fb','#9ec5f4','#6da7ec','#3987e5','#256abf','#184f95','#0d366b']
V=[('iso','p95','Isométrica, giro completo: p95 de CPU',lambda c:c['iso']['p95'],[3,4,5,6,8,10]),
   ('pie','p95','A pie, giro completo: p95 de CPU',lambda c:c['pie']['p95'] if c.get('pie') else None,[4,5,6,8,10,12]),
   ('carga','pico','Al llegar en isométrica: peor fotograma',lambda c:c['carga']['pico'],[15,20,30,40,60,100])]
def grado(c):
    pie=c['pie']['p95'] if c.get('pie') else 0;ll=max(c['carga']['pico'],c['cargaPie']['pico'] if c.get('cargaPie') else 0);m=max(c['iso']['p95'],pie)
    if ll>60 or m>12:return 'Alta'
    if ll>33 or m>8:return 'Media'
    return 'Baja'
s=['<!doctype html><html lang="es"><meta charset="utf-8"><title>Mapa de calor · 0.39.0-alpha.1</title><style>body{font:14px/1.5 system-ui,sans-serif;margin:32px auto;max-width:1180px;padding:0 20px;background:#fcfcfb;color:#0b0b0b}h1{font-size:22px;margin:0}p{max-width:78ch;color:#52514e}.m{display:flex;flex-wrap:wrap;gap:28px}figure{margin:0}figcaption{font-weight:600;margin:0 0 6px}svg text{font:11px system-ui,sans-serif}table{border-collapse:collapse;margin-top:28px;font-variant-numeric:tabular-nums}td,th{padding:4px 10px;border-bottom:1px solid #e1e0d9;text-align:right}td:first-child,th:first-child,td:last-child,th:last-child{text-align:left}th{color:#52514e;font-weight:600}</style>',
'<h1>Rendimiento de las 64 cuadrículas · 0.39.0-alpha.1</h1><p>Milisegundos de procesador por fotograma, sin tarjeta gráfica y con el dibujo anulado, en un equipo de 2 núcleos. Sirve para comparar zonas y versiones. No son FPS ni miden la gráfica. Pasa el cursor por una celda para ver también la versión anterior.</p><div class="m">']
for k,_,t,f,cortes in V:
    s.append(f'<figure><figcaption>{t}</figcaption><svg width="354" height="392" role="img" aria-label="{t}">')
    for i in range(8):s.append(f'<text x="{42+i*41}" y="12" text-anchor="middle" fill="#898781">{i+1}</text><text x="6" y="{41+i*41}" fill="#898781">{"ABCDEFGH"[i]}</text>')
    for id,c in N.items():
        v=f(c);x=22+(int(id[1])-1)*41;y=18+'ABCDEFGH'.index(id[0])*41;b=f(B[id]) if id in B else None
        n=sum(v>q for q in cortes) if v is not None else None
        fill='#f0efec' if n is None else P[n];ink='#898781' if n is None else '#ffffff' if n>=3 else '#0b0b0b'
        tip=f'{id}: '+('sin suelo pisable' if v is None else f'{v} ms'+(f' (antes {b} ms)' if b is not None else ''))
        s.append(f'<g><title>{html.escape(tip)}</title><rect x="{x}" y="{y}" width="39" height="39" rx="4" fill="{fill}"/><text x="{x+19.5}" y="{y+24}" text-anchor="middle" fill="{ink}">{"–" if v is None else round(v,1) if v<100 else round(v)}</text></g>')
    L=[f'≤{cortes[0]}']+[f'{a}–{z}' for a,z in zip(cortes,cortes[1:])]+[f'>{cortes[-1]}']
    for i,l in enumerate(L):s.append(f'<rect x="{22+i*47}" y="356" width="45" height="10" rx="2" fill="{P[i]}"/><text x="{44+i*47}" y="382" text-anchor="middle" fill="#52514e">{l}</text>')
    s.append('</svg></figure>')
s.append('</div><table><tr><th>Celda</th><th>Edificios</th><th>Isométrica p95</th><th>antes</th><th>A pie p95</th><th>antes</th><th>Llegada iso</th><th>antes</th><th>Llegada a pie</th><th>antes</th><th>Memoria MB</th><th>antes</th><th>Prioridad</th></tr>')
g=lambda c,a,b:c[a][b] if c.get(a) else '–'
res={}
for id,c in N.items():
    b=B[id];q=grado(c);res[q]=res.get(q,0)+1
    s.append('<tr>'+''.join(f'<td>{v}</td>' for v in(id,c['edificios'],g(c,'iso','p95'),g(b,'iso','p95'),g(c,'pie','p95'),g(b,'pie','p95'),g(c,'carga','pico'),g(b,'carga','pico'),g(c,'cargaPie','pico'),g(b,'cargaPie','pico'),c['memoria'],b['memoria'],q))+'</tr>')
s.append('</table><p>Prioridad: alta si llegar a la zona cuesta más de 60 ms o el p95 pasa de 12 ms; media, más de 33 u 8 ms. Son umbrales de este equipo, no del jugador.</p></html>')
(sal/'mapa-calor.html').write_text('\n'.join(s));(sal/'datos/atlas.json').write_text(json.dumps({'base':B,'nueva':N}))
print(res,{q:[i for i,c in N.items() if grado(c)==q] for q in('Alta','Media')})
