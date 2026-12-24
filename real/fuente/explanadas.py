# Aparcamiento del supermercado y dársena de la estación: rellena con su pavimento real los huecos del viario donde
# asomaba el terreno natural. Contornos leídos en la ortofoto PNOA máxima actualidad (IGN, CC BY 4.0 scne.es), 24-12-2026.
import json
from shapely.geometry import Polygon,box
from shapely.ops import unary_union,triangulate
from shapely import constrained_delaunay_triangles as cdt
def G(e0,n0):
    def f(px,py):
        e=e0+px*.18333-612721.259;n=n0-(py-180)*.18333-4835578.943
        return (.362*e+.93218*n,.93218*e-.362*n)
    return f
S=G(613203.39,4835658.0);E=G(613177.33,4835590.89)
P=lambda g,q:Polygon([g(*p) for p in q]).buffer(0)
zonas={
 'asfalto':[P(S,[(98,285),(125,266),(290,237),(470,226),(470,400),(400,690),(40,702),(30,640),(28,560),(62,400)]),P(E,[(215,345),(540,328),(540,430),(300,425),(300,612),(262,668),(118,682),(148,560),(158,440),(172,400)])],
 'hormigon':[P(E,[(178,412),(200,350),(238,341),(272,392)]),P(E,[(262,424),(300,424),(300,612),(340,612),(340,664),(262,668)]),P(E,[(258,392),(300,392),(300,424),(262,424)]),P(E,[(300,392),(536,392),(536,425),(300,425)])],
 'arbusto':[P(E,[(172,400),(186,345),(205,342),(158,440),(146,560),(118,640),(118,684),(110,688),(112,640),(130,590),(146,470)])]}
d=json.load(open('viario20.json'));T=[]
for s in d['surfaces']:
    if s[0] in('acera','borde','pintura'):continue
    v=s[3]
    for i in range(0,len(v),6):
        t=Polygon([(v[i+j]/1000,v[i+j+1]/1000) for j in(0,2,4)])
        if t.area>1e-4 and t.intersects(box(90,420,280,540)):T.append(t)
hay=unary_union(T).buffer(.01)
sal={};usado=hay
for k in('arbusto','hormigon','asfalto'):
    # el hormigón de los andenes se ve sobre el asfalto ya dibujado: solo se descuenta lo de otras capas propias
    z=unary_union(zonas[k]);z=z if k=='hormigon' else z.difference(usado)
    usado=usado.union(z)
    out=[]
    x0,y0,x1,y1=z.bounds
    for a in range(int(x0)//6*6,int(x1)+6,6):
        for b in range(int(y0)//6*6,int(y1)+6,6):
            q=z.intersection(box(a,b,a+6,b+6))
            for p in getattr(q,'geoms',[q]):
                if p.geom_type!='Polygon' or p.area<.02:continue
                for t in cdt(p).geoms:
                    c=list(t.exterior.coords)[:3]
                    if t.area<1e-3:continue
                    s=(c[1][0]-c[0][0])*(c[2][1]-c[0][1])-(c[1][1]-c[0][1])*(c[2][0]-c[0][0])
                    if s>0:c=[c[0],c[2],c[1]]
                    out+=[round(v,2) for p in c for v in p]
    sal[k]=out;print(k,round(z.area),'m2',len(out)//6)
json.dump(sal,open('real/explanadas41.json','w'),separators=(',',':'))
