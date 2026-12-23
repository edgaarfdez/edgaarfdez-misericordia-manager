"""Revisa la clasificación de lados (0 medianera, 1 secundario, 2 a calle) contra huellas y viario.
Genera lados.json: solo las correcciones. Uso: python3 audit/urbano/lados.py [informe-auditoria.json]
Criterio: un lado marcado como medianera pero con calle libre delante (>= 2,5 m) y un eje a menos de 4,5 m es fachada;
un inmueble sin ninguna fachada a calle toma como principal el lado libre más largo entre los más próximos a un vial."""
import json,math,sys
from shapely.geometry import Polygon,LineString,Point,shape
from shapely.strtree import STRtree
c=json.load(open('city.json'));prot=Polygon(c['land'][0]).buffer(3)
F={}
for f in ['siete','centro15','f6','fg17','fg18','fg19','fg20']:
    for k,v in json.load(open(f+'.json')).items():F.setdefault(k,(f,v if isinstance(v,list) else [v]))
P=[];I=[]
def mete(k,p):
    if len(p)>2:P.append(Polygon(p).buffer(0));I.append(k)
for k,(f,L) in F.items():
    for n,q in enumerate(L):mete((k,n),q['p'])
for b in c['buildings']+json.load(open('volumes.json'))['models']:
    if b[0] not in F:mete((b[0],0),b[1])
T=STRtree(P)
R=[(LineString(r[3]),r[1],r[4]) for r in c['roads'] if len(r[3])>1];RT=STRtree([r[0] for r in R])
plaza=Polygon(c['plaza']).buffer(0)
def libre(m,o):
    d=0
    while d<8:
        q=Point(m[0]+o[0]*(d+.4),m[1]+o[1]*(d+.4))
        if any(P[k].contains(q) for k in T.query(q)):break
        d+=.5
    return d
out={};n0=n1=0
for k,(f,L) in F.items():
    if prot.contains(Polygon(L[0]['p']).buffer(0).representative_point()):continue
    cand=[];alguno=any(2 in q['s'] for q in L)
    for n,q in enumerate(L):
        if q['t'] in('muralla','valado','anexo') and len(L)==1 and q['t']!='anexo':continue
        p=q['p']
        for j in range(len(p)):
            (x,z),(u,v)=p[j],p[(j+1)%len(p)];l=math.hypot(u-x,v-z)
            if l<1.5:continue
            C,S=(u-x)/l,(v-z)/l;o=(S,-C);g=min(libre((x+(u-x)*t,z+(v-z)*t),o) for t in(.25,.5,.75))
            m=Point((x+u)/2+o[0]*.5,(z+v)/2+o[1]*.5);r=RT.nearest(m);d=R[r][0].distance(m)
            if plaza.distance(m)<1:d=min(d,1)
            if q['s'][j]==0 and g>=2.5 and d<=4.5 and R[r][1]!='track':
                out.setdefault(k,{}).setdefault(str(n),{})[str(j)]=2;alguno=True;n0+=1
            elif g>=2.5 and q['s'][j]==1:cand.append((round(d/3),-l,n,j,q['t']))
    if not alguno and cand and not all(c_[4]=='anexo' for c_ in cand):
        cand.sort()
        if cand[0][0]*3<=30:
            _,_,n,j,_=cand[0];out.setdefault(k,{}).setdefault(str(n),{})[str(j)]=2;n1+=1
# Comprobado a mano con foto de fachada: la escuela abre al patio (lado 1).
out['321487274']={'0':{'1':2}}
json.dump(out,open('lados.json','w'),separators=(',',':'))
print('inmuebles',len(out),'lados ciegos a calle',n0,'fachadas principales asignadas',n1)
print(list(out)[:80])
