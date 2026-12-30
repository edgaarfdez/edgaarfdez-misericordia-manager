"""Huecos sin pavimentar entre acera, calzada y edificio (la «arena» que asomaba en la villa). Se rellenan con el pavimento de la acera
contigua solo si la ortofoto PNOA muestra ahí un suelo pavimentado. Salida: cero/fuente/huecos.json"""
import json,os,sys,numpy as np,cv2,math
from shapely.geometry import Polygon,Point,box
from shapely.ops import unary_union
from shapely import STRtree
R=os.path.dirname(os.path.abspath(__file__))+'/../../';J=lambda f:json.load(open(R+f))
def tris(v,n=2):return np.array(v,float).reshape(-1,3,n)[:,:,:2]/1000
V=J('viario20.json');A=J('fase2/aceras42.json');F=J('fase2/suelo42.json');C=J('city.json')
def L(l):return [Polygon(t).buffer(.02,join_style=2) for a in l for t in a if abs((t[1,0]-t[0,0])*(t[2,1]-t[0,1])-(t[1,1]-t[0,1])*(t[2,0]-t[0,0]))>1e-4]
AT=[(p,A['materiales'][m]) for m,_,v in A['pavimento'] for p in L([tris(v,3)])]
AC=unary_union([p for p,_ in AT]+L([tris(v,3) for v in F['suelos'].values()]))
RO=unary_union(L([tris(v) for n,c,h,v in V['surfaces'] if n in('asfalto','parking','plazas','pintura','borde','rua','praza','grada')]+[tris(v) for v in A['calzada']]+[tris(F['calzada'])]))
VE=unary_union(L([tris(v) for n,c,h,v in V['surfaces'] if n in('verde','jardin')]))
ED=unary_union([Polygon(b[1]).buffer(0) for b in C['buildings'] if len(b[1])>2])
PL=unary_union([Polygon(p).buffer(0) for p in J('cero/pavimentos44.json')['plataformas']]) if os.path.exists(R+'cero/pavimentos44.json') else Polygon()
im=cv2.imread(R+'infraestructura-viaria/fuente/ortofoto_pnoa.jpg');lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(int);K=1.0000035524
def px(x,z):e,n=612721.259+(.362*x+.93218*z)/K-612000,4835578.943+(.93218*x-.362*z)/K-4834000;return (e-620)/.15,(1844-n)/.15
T=unary_union([AC,RO,ED]);r=2.2;H=T.buffer(r,join_style=2).buffer(-r,join_style=2).difference(T.buffer(.02)).difference(VE);ar=STRtree([p for p,_ in AT]);o=[];n={}
RO_=RO.buffer(.01);ED_=ED.buffer(-.2);acl=list(getattr(AC,'geoms',[AC]));act=STRtree(acl);toca=lambda p:unary_union([acl[i].intersection(box(*p.buffer(1).bounds)) for i in act.query(p.buffer(1))])
for p in H.geoms:
    if p.area<.2 or p.representative_point().y<500 or p.intersection(PL).area>.3*p.area:continue
    borde=p.buffer(.12).boundary.intersection(toca(p)).length
    if borde<max(1.,.15*p.length):n['patio']=n.get('patio',0)+1;continue
    # junta de menos de 60 cm con acera a los dos lados: siempre es acera (la ortofoto no la resuelve)
    junta=p.buffer(-.3).is_empty and borde>.7*p.length
    q=np.int32([px(*c) for c in p.exterior.coords]);x,y,w,h=cv2.boundingRect(q)
    if x<0 or y<0 or x+w>=im.shape[1] or y+h>=im.shape[0]:continue
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[q-[x,y]],1);k=lab[y:y+h,x:x+w][m>0]
    if len(k)<4:continue
    l,a,b=np.median(k,0);a-=128;b-=128;t='verde' if a<-6 and b>3 else 'tierra' if b>9 and l>120 else 'pavimento';t='junta' if junta else t;n[t]=n.get(t,0)+1
    if t not in('pavimento','junta'):continue
    mat=AT[ar.nearest(p.representative_point())][1];g=p.buffer(.12,join_style=2).difference(RO_).difference(ED_).simplify(.02)
    for p in getattr(g,'geoms',[g]):
        if p.geom_type=='Polygon' and p.area>.2:o.append([mat,[[[round(a,2),round(b,2)] for a,b in g.coords[:-1]] for g in(p.exterior,*p.interiors)]])
# Juntas de menos de 60 cm entre dos paños de acera: se cierran siempre (la ortofoto no las resuelve)
def L1(l):return [Polygon(t).buffer(.001,join_style=2) for a in l for t in a if abs((t[1,0]-t[0,0])*(t[2,1]-t[0,1])-(t[1,1]-t[0,1])*(t[2,0]-t[0,0]))>1e-4]
A1=unary_union(L1([tris(v,3) for _,_,v in A['pavimento']]+[tris(v,3) for v in F['suelos'].values()]))
J2=A1.buffer(.3,join_style=2).buffer(-.3,join_style=2).difference(A1.buffer(.002)).difference(RO_).difference(ED_).difference(PL)
for p in getattr(J2,'geoms',[J2]):
    if p.geom_type!='Polygon' or p.area<.012 or p.representative_point().y<500:continue
    n['junta estrecha']=n.get('junta estrecha',0)+1;mat=AT[ar.nearest(p.representative_point())][1];g=p.buffer(.05,join_style=2).difference(RO_).simplify(.01)
    for p in getattr(g,'geoms',[g]):
        if p.geom_type=='Polygon' and p.area>.012:o.append([mat,[[[round(a,2),round(b,2)] for a,b in g.coords[:-1]] for g in(p.exterior,*p.interiors)]])
# La misma junta cuando cruza un paso rebajado: asfalto a la cota del vado
CZ=unary_union(L1([tris(v) for v in A['calzada']]));AZ=unary_union([A1,CZ]);jc=[]
J3=AZ.buffer(.1,join_style=2).buffer(-.1,join_style=2).difference(AZ.buffer(.002)).intersection(CZ.buffer(.12)).difference(A1.buffer(.03)).difference(PL)
for p in getattr(J3,'geoms',[J3]):
    if p.geom_type=='Polygon' and p.area>.01:p=p.buffer(.03,join_style=2).simplify(.01);jc.append([[[round(a,3),round(b,3)] for a,b in g.coords[:-1]] for g in(p.exterior,*p.interiors)])
# Cantos del viario antiguo que hoy quedan dentro de la acera nueva: hacían un escalón en mitad de la acera o del paso de peatones
from shapely import prepare,contains_xy
prepare(AZ);w=np.array(V['walls'],float).reshape(-1,6);M=(w[:,:2]+w[:,2:4])/2000;D=(w[:,2:4]-w[:,:2])/1000;Ln=np.maximum(np.hypot(*D.T),1e-6);Nn=np.c_[-D[:,1],D[:,0]]/Ln[:,None]
fuera=[];restos=[]
for k in np.flatnonzero((w[:,5]==198)&(M[:,1]>330)):
    a=w[k,:2]/1000;n_=max(1,int(np.ceil(Ln[k]/.4)));T_=(np.arange(n_)+.5)/n_;q=a+D[k]*T_[:,None]
    den=contains_xy(AZ,*(q+Nn[k]*.2).T)&contains_xy(AZ,*(q-Nn[k]*.2).T)
    if not den.any():continue
    fuera.append(int(k));i0=None
    for e in range(n_+1):
        if e<n_ and not den[e]:i0=e if i0 is None else i0
        elif i0 is not None:
            p0,p1=w[k,:2]+(w[k,2:4]-w[k,:2])*i0/n_,w[k,:2]+(w[k,2:4]-w[k,:2])*e/n_;restos.append([*map(int,[*p0.round(),*p1.round(),*w[k,4:]])]);i0=None
# Costado de la acera junto a un paso rebajado: 10 cm de canto que no se dibujaban y dejaban ver el terreno
from collections import Counter
prepare(A1);TT=np.concatenate([np.array(v,float).reshape(-1,3,3) for _,_,v in A['pavimento']]);cu=Counter();ar_={}
for t in TT:
    for a_,b_ in((0,1),(1,2),(2,0)):
        k=tuple(sorted((tuple(t[a_]),tuple(t[b_]))));cu[k]+=1;ar_[k]=t[3-a_-b_]
CB=CZ.buffer(.3);prepare(CB);faldas=[]
for (p0,p1),c in cu.items():
    if c>1:continue
    p0,p1=np.array(p0),np.array(p1);d=p1[:2]-p0[:2];l=np.hypot(*d)
    if l<30:continue
    m_=(p0[:2]+p1[:2])/2000;nn=np.array([-d[1],d[0]])/l;
    if (ar_[tuple(sorted((tuple(p0),tuple(p1))))][:2]/1000-m_)@nn<0:p0,p1,nn=p1,p0,-nn   # la acera queda a la izquierda: el canto mira hacia fuera
    if contains_xy(CB,*m_) and not contains_xy(A1,*(m_-nn*.03)):faldas.append([int(v) for v in (*p0,*p1)])
json.dump(dict(juntas=jc,cantos=fuera,restos=restos,faldas=faldas),open(R+'cero/fuente/juntas.json','w'),separators=(',',':'));print('juntas de paso',len(jc),'cantos antiguos',len(fuera),'restos',len(restos),'faldas',len(faldas))
# Zonas sueltas que el viario pintaba de arena y en la ortofoto son enlosado (isletas, atrios y plazuelas)
Zs=unary_union(L([tris(v) for n_,c,h,v in V['surfaces'] if n_=='zona' and c==0xcdbb9e])).difference(unary_union([AC,RO,ED,PL]))
for p in getattr(Zs,'geoms',[Zs]):
    if p.geom_type!='Polygon' or p.area<8 or p.representative_point().y<500:continue
    q=np.int32([px(*c) for c in p.exterior.coords]);x,y,w,h=cv2.boundingRect(q)
    if x<0 or y<0 or x+w>=im.shape[1] or y+h>=im.shape[0]:continue
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[q-[x,y]],1)
    for i in p.interiors:cv2.fillPoly(m,[np.int32([px(*c) for c in i.coords])-[x,y]],0)
    l,a,b=np.median(lab[y:y+h,x:x+w][m>0],0)
    if a-128<-5.5 and b-128>2 or b-128>8:continue
    n['zona']=n.get('zona',0)+1;g=p.buffer(.1,join_style=2).difference(RO_).difference(ED_).simplify(.02);mat=AT[ar.nearest(p.representative_point())][1]
    for p in getattr(g,'geoms',[g]):
        if p.geom_type=='Polygon' and p.area>.2:o.append([mat,[[[round(a,2),round(b,2)] for a,b in g.coords[:-1]] for g in(p.exterior,*p.interiors)]])
# Plazuelas y márgenes sin superficie propia, elegidos uno a uno sobre la ortofoto: Praza de Lugo, parque infantil, ábside y accesos
ELEGIDOS=[(-329,595),(155,644),(98,677),(170,530),(187,542),(409,510),(418,507)]
ZO=unary_union(L([tris(v) for n_,c,h,v in V['surfaces'] if n_ in('zona','paseo','muelle','patio','prado') and c!=0xcdbb9e]))
libre=box(-420,505,500,900).difference(unary_union([AC,RO,ED,VE,ZO,PL]+[Polygon(g[0],g[1:]).buffer(0) for _,g in o]).buffer(.03))
for p in libre.geoms:
    if p.area>5 and any(p.buffer(.3).contains(Point(*c)) for c in ELEGIDOS):
        n['elegida']=n.get('elegida',0)+1;g=p.buffer(.12,join_style=2).difference(RO_).difference(ED_).simplify(.02);mat=AT[ar.nearest(p.representative_point())][1]
        for p in getattr(g,'geoms',[g]):
            if p.geom_type=='Polygon' and p.area>.2:o.append([mat,[[[round(a,2),round(b,2)] for a,b in g.coords[:-1]] for g in(p.exterior,*p.interiors)]])
json.dump(o,open(R+'cero/fuente/huecos.json','w'),separators=(',',':'));print(n,'rellenados',len(o),round(sum(Polygon(g[0],g[1:]).area for _,g in o)),'m2')
