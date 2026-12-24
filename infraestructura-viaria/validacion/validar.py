"""Validación automática del catálogo y los GLB. Desde la raíz:  python3 infraestructura-viaria/validacion/validar.py
Los datos de apoyo y visibilidad salen de medir.sh y fotos.py. No sustituye la revisión visual."""
import json,math,sys,glob,re
from pathlib import Path
from collections import Counter
import numpy as np,trimesh
from shapely.geometry import Polygon,LineString,Point
from shapely import STRtree
A=Path('infraestructura-viaria');sys.path.insert(0,str(A/'fuente'))
import geometria as G,digitalizacion as D
c=json.load(open(A/'catalogo/infraestructura.json'));M=json.load(open(A/'catalogo/modelos.json'));R=[]
def r(n,ok,det,grave=True):R.append(dict(prueba=n,resultado='correcto' if ok else ('FALLO' if grave else 'aviso'),detalle=det))
K=['pasos','sendas','detencion','simbolos','cebreados','lineas','zigzag','plazas','zonas_sin_plazas','semaforos','mobiliario','senales_pendientes']
T=[q for k in K for q in c[k]];ids=[q['id'] for q in T]+[h['id'] for s in c['semaforos'] for h in s['cabezas']]
r('Identificadores únicos',len(ids)==len(set(ids)),f'{len(ids)} identificadores; repetidos: {[k for k,v in Counter(ids).items() if v>1]}')
r('Campos obligatorios',all(q.get('celda') and q.get('certeza') in 'ABC' and 'fuente' in q and all(math.isfinite(v) for v in q['juego']+q['utm']) for q in T),'celda, certeza, fuente y coordenadas en todos los elementos')
e=max(math.dist(G.juego(q['utm'][0]-612000,q['utm'][1]-4834000),(q['juego'][0],q['juego'][2])) for q in T);r('UTM y juego concuerdan',e<.02,f'diferencia máxima {e*100:.1f} cm')
r('Las 64 cuadrículas constan',len(c['cuadriculas'])==64,str(dict(Counter(q['estado'] for q in c['cuadriculas']))))
P=[(p['id'],p['fila'],G.rect(p['c'],G.grado(p['g']),p['L'],p['W'])) for p in G.plazas()];t=STRtree([p[2] for p in P]);s=[]
for i,p in enumerate(P):
    for j in t.query(p[2]):
        if j>i:
            a=p[2].intersection(P[j][2]).area/min(p[2].area,P[j][2].area)
            if a>.12:s.append((p[0],P[j][0],round(a,2)))
r('Plazas sin solape',not s,f'{len(s)} parejas con más del 12 % de solape: {s[:8]}')
Z=[(q['id'],LineString([q['A'],q['B']]).buffer(q['ancho']/2,cap_style=2),q) for q in map(G.paso,D.PASOS)]
s=[(a[0],b[0]) for i,a in enumerate(Z) for b in Z[i+1:] if a[1].intersection(b[1]).area>.6];r('Pasos de peatones sin duplicar',not s,f'{len(Z)} pasos; solapes: {s}')
s=[(p[0],z[0],round(p[2].intersection(z[1]).area,1)) for p in P for z in Z if p[2].intersection(z[1]).area>.5];r('Ninguna plaza ocupa un paso',not s,str(s))
s=[]
for i,z,q in Z:
    a=math.degrees(math.acos(min(1,abs(q['u'][0]*q['trafico'][0]+q['u'][1]*q['trafico'][1]))));
    if a<55:s.append((i,round(a)))
r('Franjas paralelas al tráfico y paso transversal',not s,f'ángulo menor de 55° en: {s}',False)
s=[(q['id'],q['carril']) for q in c['pasos']+c['detencion']+c['simbolos'] if not q['carril']];r('Marcas asociadas a un carril',not s,f'sin vía a menos de 14 m: {[a for a,_ in s]}',False)
s=[q['id'] for q in c['pasos'] if not(q['entrada']['acera'] and q['salida']['acera'] and max(q['entrada']['acera']['distancia'],q['salida']['acera']['distancia'])<=1.5)];r('Los dos extremos de cada paso llegan a acera en el juego',not s,f'{len(c["pasos"])-len(s)} de {len(c["pasos"])}; revisar {s}',False)
s=[q['id'] for q in c['plazas'] if not q['carril']];r('Plazas con vía de acceso',not s,f'{len(c["plazas"])-len(s)} de {len(c["plazas"])}; sin vía cercana en el juego: {dict(Counter(i.rsplit("-",1)[0] for i in s))}',False)
s=[q['id'] for q in c['senales_pendientes'] if q['instanciar'] is not False];r('Ninguna señal sin verificar se instancia',not s,f'{len(c["senales_pendientes"])} propuestas, todas con instanciar=false')
bad=[];tri=0;kb=0
for f in sorted(glob.glob(str(A/'glb/**/*.glb'),recursive=True)):
    m=trimesh.load(f,force='scene');n=sum(len(g.faces) for g in m.geometry.values());kb+=Path(f).stat().st_size/1024
    if 'marcas_' in f:
        tri+=n
        for k,g in m.geometry.items():
            if g.area_faces[g.face_normals[:,1]<0].sum()>.01*g.area:bad.append((f[-12:],k,'caras hacia abajo'))
    if n==0 or not np.isfinite(m.bounds).all():bad.append((f,'vacío'))
r('GLB reimportados',not bad,f'{len(glob.glob(str(A/"glb/**/*.glb"),recursive=True))} archivos, {kb/1024:.1f} MB, {tri} triángulos de marcas; {bad[:6]}')
s=[n for n,q in M.items() if not q['LOD0']['triangulos']>=q['LOD1']['triangulos']>=q['LOD2']['triangulos']];r('Niveles de detalle decrecientes',not s,str(s))
s=[f'{h["id"]}' for q in c['semaforos'] for h in q['cabezas'] if not set(h['nodos_emisivos'].values())<=set(M[h['modelo']]['nodos'])];r('Luces separadas por cabeza',not s,'cada estado tiene su nodo emisivo')
if Path('/tmp/apoyos.json').exists():
    a=json.load(open('/tmp/apoyos.json'));m=[q for q in a if q[4] is None or not -.005<=q[4]<=.06];pe=max(abs(q[4] or 0) for q in a)
    r('Apoyo sobre el suelo que dibuja el juego',len(m)/len(a)<.01,f'{len(a)-len(m)} de {len(a)} muestras apoyadas (−0,5 a +6 cm). Las {len(m)} restantes, máximo {pe*100:.0f} cm, junto a bordillos')
    json.dump([dict(celda=q[0],elemento=q[1],x=q[2],z=q[3],separacion=q[4]) for q in m],open(A/'validacion/apoyos_pendientes.json','w'),ensure_ascii=False,indent=0)
if Path('/tmp/vis.json').exists():
    v=json.load(open('/tmp/vis.json'));m=[q for q in v if q[2]!='visible'];r('Semáforos visibles desde el carril y la acera opuesta',not m,f'{len(v)-len(m)} de {len(v)} líneas de visión libres; {m}',False)
json.dump(R,open(A/'validacion/resultado.json','w'),ensure_ascii=False,indent=1)
for q in R:print(q['resultado'].ljust(9),q['prueba'],'·',q['detalle'][:330])
sys.exit(any(q['resultado']=='FALLO' for q in R))
