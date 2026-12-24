"""Fase II: reparte en dos cuerpos la huella r2627707 (avenida de Galicia), que reúne dos casas de altura distinta.
Límite tomado de la medianera visible en el PNOA (x≈−221 en fachada) y de Street View (ago. 2026, solo consulta): casa de cantería PB+4 y bloque PB+6.
La huella no cambia y se conserva el patio. Uso: python3 fase2/fuente/partir.py   (idempotente; necesita shapely y py_straight_skeleton)"""
import json
from shapely.geometry import Polygon
from py_straight_skeleton import compute_skeleton
src=json.load(open('fg17.json'))['r2627707'];p,s=src['p'],src['s']
lad=json.load(open('lados.json')).get('r2627707',{}).get('0',{});s=[lad.get(str(j),v) for j,v in enumerate(s)]
A,B=p[13],p[14];t=(-221.3-A[0])/(B[0]-A[0]);P=[-221.3,round(A[1]+t*(B[1]-A[1]),3)]
baja=([p[13],P]+p[6:13],[2,0]+s[6:13]);alta=([P]+p[14:]+p[:7],[2]+s[14:]+s[:6]+[0])
def ccw(pts): return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(pts,pts[1:]+pts[:1]))>0
def tejado(pts,h,hueco=None):
    o=pts if ccw(pts) else pts[::-1];H=[hueco if not ccw(hueco) else hueco[::-1]] if hueco else []
    sk=compute_skeleton(o,H);k=.28 if h>=4 else .37
    r=[[[round(sk.nodes[j].position.x,4),round(sk.nodes[j].position.y,4),round(sk.nodes[j].time*k,4)] for j in f[:-1]] for f in sk.get_faces()]
    a=sum(Polygon([v[:2] for v in f]).area for f in r);b=Polygon(o,H).area;assert abs(a-b)<.5,(a,b);return r
base={k:v for k,v in src.items() if k not in('p','s','h','r','hole')}
c=json.load(open('cuerpos39.json'))
c['r2627707']=[dict(base,p=baja[0],s=baja[1],h=5,r=tejado(baja[0],5)),dict(base,p=alta[0],s=alta[1],h=7,r=tejado(alta[0],7,src['hole']),hole=src['hole'])]
assert all(len(q['p'])==len(q['s']) for q in c['r2627707'])
json.dump(c,open('cuerpos39.json','w'),separators=(',',':'))
print([(q['h'],round(Polygon(q['p']).area,1),q['s']) for q in c['r2627707']],round(Polygon(p).area,1))
