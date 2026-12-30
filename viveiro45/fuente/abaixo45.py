"""Microdetalle de la Calle de Abaixo (rúa Pastor Díaz), rúa Díaz Freijo y rúa Irmáns Vilar Ponte: faroles de brazo, cableado grapado a
fachada, registros y sumideros. Existencia y tipo: Street View (jun 2016, solo consulta), certeza A. Posición a lo largo de la calle: C.
python3 viveiro45/fuente/abaixo45.py → viveiro45/abaixo45.json"""
import json,os,math
import shapely
from shapely.geometry import Polygon,LineString,Point
from shapely.strtree import STRtree
R=os.path.dirname(os.path.abspath(__file__))+'/../../';d=json.load(open(R+'city.json'));B=[Polygon(b[1]) for b in d['buildings']];T=STRtree(B)
def muro(x,z,nx,nz,m=6.5):
    l=LineString([(x,z),(x+nx*m,z+nz*m)]);h=[B[i].exterior.intersection(l).distance(Point(x,z)) for i in T.query(l) if B[i].intersects(l)];return min(h) if h else None
CALLES=['Rúa Pastor Díaz','Rúa Díaz Freijo','Rúa Irmáns Vilar Ponte'];o=dict(faroles=[],cables=[],registros=[],sumideros=[])
for c in CALLES:
    s0=0
    for r in d['roads']:
        if r[4]!=c:continue
        L=LineString(r[3]);n=int(L.length/1.0);lado={-1:[],1:[]}
        for i in range(n):
            p=L.interpolate(i+.5);q=L.interpolate(min(L.length,i+1.1));w=math.hypot(q.x-p.x,q.y-p.y) or 1;t=((q.x-p.x)/w,(q.y-p.y)/w)
            for e in (-1,1):
                N=(-t[1]*e,t[0]*e);h=muro(p.x,p.y,*N);lado[e].append((i,None if h is None else (p.x+N[0]*(h-.13),p.y+N[1]*(h-.13)),N,h))
            if i%17==8:o['registros'].append([round(p.x+t[1]*.35,2),round(p.y-t[0]*.35,2),i%2])
            if i%14==5:
                h=lado[1 if i%28==5 else -1][-1][3]
                if h and h<3.5:N=lado[1 if i%28==5 else -1][-1][2];o['sumideros'].append([round(p.x+N[0]*(h-.55),2),round(p.y+N[1]*(h-.55),2),round(math.atan2(t[1],t[0]),3)])
        for e in (-1,1):   # farol cada 24 m, al tresbolillo
            for i,q,N,h in lado[e]:
                if (i+(0 if e>0 else 12))%24==9 and q and h<4.5:o['faroles'].append([round(q[0]+N[0]*.13,2),round(q[1]+N[1]*.13,2),round(-N[0],3),round(-N[1],3)])
            tr=[]
            for i,q,N,h in lado[e]+[(0,None,0,None)]:
                if q and h<5 and (not tr or math.hypot(q[0]-tr[-1][0],q[1]-tr[-1][1])<1.35):tr.append((round(q[0],2),round(q[1],2)))
                else:
                    if len(tr)>5:o['cables'].append(tr[::2]+([tr[-1]] if len(tr)%2==0 else []))
                    tr=[(round(q[0],2),round(q[1],2))] if q and h<5 else []
json.dump(o,open(R+'viveiro45/abaixo45.json','w'),separators=(',',':'));print({k:len(v) for k,v in o.items()})
