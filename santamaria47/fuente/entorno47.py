#!/usr/bin/env python3
"""Santa María Real (0.47) · genera santamaria47/entorno47.json
  node santamaria47/fuente/volcar_mdt.mjs /tmp/mdt47.json && python3 santamaria47/fuente/entorno47.py /tmp/mdt47.json
Cotas: MDT50 del IGN (vuelo 2024). Trazas en planta: ortofoto PNOA. Forma (muro de sillería, imposta, pretil, peldaños):
Street View, jun 2016 y ago 2022, solo consultado. Unidades de juego, metros."""
import json,sys,numpy as np,shapely
from shapely.geometry import Polygon,Point,box,LineString
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
D=json.load(open(sys.argv[1]));X0,Z0,P,NX,NZ=(D[k] for k in('X0','Z0','P','NX','NZ'))
MDT=np.array(D['mdt']).reshape(NZ,NX);RED=np.array(D['red']).reshape(NZ,NX)
def lee(M,x,z):
    u=np.clip((np.asarray(x)-X0)/P,0,NX-1.001);v=np.clip((np.asarray(z)-Z0)/P,0,NZ-1.001);i=u.astype(int);j=v.astype(int);a=u-i;b=v-j
    return (M[j,i]*(1-a)+M[j,i+1]*a)*(1-b)+(M[j+1,i]*(1-a)+M[j+1,i+1]*a)*b
CAPA=.052                                             # grueso del enlosado de la villa sobre la rasante
C=json.load(open('city.json'));casas=[Polygon(b[1]) for b in C['buildings'] if -125<b[2]<-40 and 640<b[3]<740 and b[0]!='151228821']
templo=Polygon([b for b in C['buildings'] if b[0]=='151228821'][0][1])
convento=Polygon([(-67.8,719.99),(-108.59,719.67),(-113.7,719.6),(-113.7,745),(-67.8,745)])
# --- Obra: muro del norte (cara exterior e interior), retorno del oeste y pretil del suroeste ---
NO=(-68.5,673.35);N1=(-68.45,711.9);O1=(-77.25,674.8);SO0=(-97.5,677.45);SO1=(-103.45,678.6);SO2=(-103.15,682.95)
G=.56                                                 # grueso del pretil
# --- Peldaños: [línea alta, línea baja, cota alta, cota baja, nº de contrahuellas] ---
top=12.9
ESC=dict(
 noroeste=dict(alta=[(-74.64,674.3),(-74.56,665.7)],baja=[(-68.62,673.5),(-68.55,664.2)],y1=top,y0=10.47,n=15),
 atrio=dict(alta=[(-77.35,673.9),(-97.6,676.6)],baja=[(-77.55,672.45),(-97.8,675.25)],n=4),
 prieto=dict(alta=[(-102.08,668.6),(-102.08,678.4)],baja=[(-104.15,669.6),(-104.15,679)],n=4),
 victorio=dict(alta=[(-102.9,683.6),(-108.0,683.6)],baja=[(-103.3,679.35),(-108.0,679.35)],n=11))
Z={}
Z['calle']=Polygon([(-68.9,664.35),(-63.75,663.95),(-62.4,671.7),(-63.3,676.3),(-63.3,713.0),(-68.45,713.0),(-68.45,673.6),(-71.6,674.1),(-71.6,664.9)])
Z['prieto']=Polygon([(-74.56,665.7),(-74.64,674.3),(-77.25,674.8),(-77.35,673.9),(-77.55,672.45),(-97.8,675.25),(-97.6,676.6),(-97.55,677.6),(-102.08,678.47),(-102.08,669.3),(-99.0,668.2),(-96.1,670.8),(-85.7,668.2)])
Z['rellano']=Polygon([(-104.15,674.3),(-108.55,674.55),(-108.55,679.35),(-103.3,679.35),(-103.4,678.4),(-104.15,678.6)])
Z['cuna']=Polygon([(-104.15,669.9),(-104.9,670.5),(-104.5,672),(-104.45,674.35),(-104.15,674.3)])
Z['atrio']=Polygon([(-68.7,673.6),(-68.7,713.0),(-63.3,713.0),(-63.8,714.2),(-63.8,719.95),(-108.15,719.9),(-108.15,683.6),(-102.9,683.6),(-103.3,678.7),(-97.5,677.42),(-97.6,676.6),(-77.35,673.9),(-77.3,674.78)])
NOTA=dict(cuna='Pie de los peldaños, junto a la casa',calle='Rúa Teodoro de Quirós',prieto='Rúa Felipe Prieto',rellano='Encuentro de Felipe Prieto y Fernández Victorio',atrio='Atrio de Santa María')
def campo(zona,paso,datos,peso_borde=(),lam=6.):
    """Superficie suave de mínimos cuadrados: datos [(x,z,y,w)], penalizando la curvatura."""
    x0,z0,x1,z1=zona.bounds;x0=np.floor(x0/paso)*paso-paso;z0=np.floor(z0/paso)*paso-paso;nx=int(np.ceil((x1-x0)/paso))+2;nz=int(np.ceil((z1-z0)/paso))+2
    f,c,v,r=[],[],[],[];n=0
    for x,z,y,w in datos:
        u=(x-x0)/paso;q=(z-z0)/paso;i=int(u);j=int(q);a=u-i;b=q-j
        if not(0<=i<nx-1 and 0<=j<nz-1):continue
        for di,dj,k in((0,0,(1-a)*(1-b)),(1,0,a*(1-b)),(0,1,(1-a)*b),(1,1,a*b)):f.append(n);c.append((j+dj)*nx+i+di);v.append(k*w)
        r.append(y*w);n+=1
    for j in range(nz):
        for i in range(nx):
            for o in((1,0),(0,1)):
                a=(i-o[0],j-o[1]);b=(i+o[0],j+o[1])
                if min(a)<0 or b[0]>=nx or b[1]>=nz:continue
                for p,k in((a,1),((i,j),-2),(b,1)):f.append(n);c.append(p[1]*nx+p[0]);v.append(k*lam)
                r.append(0);n+=1
    A=coo_matrix((v,(f,c)),shape=(n,nx*nz)).tocsr();h=spsolve((A.T@A).tocsc()+1e-9*__import__('scipy.sparse',fromlist=['eye']).eye(nx*nz),A.T@np.array(r))
    return dict(x0=float(x0),z0=float(z0),p=paso,nx=nx,nz=nz,h=h.reshape(nz,nx))
def en(F,x,z):
    u=(x-F['x0'])/F['p'];v=(z-F['z0'])/F['p'];i=min(F['nx']-2,max(0,int(u)));j=min(F['nz']-2,max(0,int(v)));a=u-i;b=v-j;h=F['h']
    return (h[j,i]*(1-a)+h[j,i+1]*a)*(1-b)+(h[j+1,i]*(1-a)+h[j+1,i+1]*a)*b
def muestras(zona,fuera,sep,w=1.,M=MDT,paso=1.):
    q=zona.buffer(-sep).difference(shapely.unary_union(fuera));x0,z0,x1,z1=zona.bounds;o=[]
    for x in np.arange(np.ceil(x0),x1,paso):
        for z in np.arange(np.ceil(z0),z1,paso):
            if q.contains(Point(x,z)):o.append((x,z,float(lee(M,x,z)),w))
    return o
def linea(a,b,M,w,n=None):
    L=np.hypot(b[0]-a[0],b[1]-a[1]);n=n or max(2,int(L)+1);return [(x,z,float(lee(M,x,z)),w) for x,z in zip(np.linspace(a[0],b[0],n),np.linspace(a[1],b[1],n))]
muros=[c.buffer(1.4) for c in casas]+[templo.buffer(1.6),convento.buffer(1.2)]
F={}
# Atrio: se descartan las muestras junto al muro, los edificios y las escaleras (el MDT las promedia con la cota de abajo)
F['atrio']=campo(Z['atrio'],2.,muestras(Z['atrio'],muros,1.7)+linea((-63.8,714),(-63.8,719.9),RED,8)+linea((-108.1,714.5),(-108.1,719.6),RED,8)+linea((-66,713),(-66,717),MDT,3))
f=F['atrio']
# Calle inferior: el eje (x=-63,5 a -66) es terreno limpio; el resto de la sección se prolonga hasta el pie del muro
eje=[]
for z in np.arange(664,713.1,1.):
    y=float(lee(MDT,-66.0,z));eje+=[(-66.,z,y,2.),(-67.6,z,y+.02,1.),(-63.5,z,float(lee(RED,-63.5,z)),3.)]
for x in(-69.,-70.5,-71.5):eje+=[(x,z,float(lee(MDT,-66.,z)),.6) for z in np.arange(664.5,674,1.5)]
eje+=linea((-68.8,664.35),(-63.8,663.95),RED,8,8)+linea((-62.5,671.8),(-63.3,676.2),RED,8)+[(x,713.,en(f,x,713.),10.) for x in(-63.5,-65,-66.5,-68.)]
F['calle']=campo(Z['calle'],2.,eje,lam=3.)
# Felipe Prieto: perfil del eje según el MDT (x, cota); a los lados manda la rasante de las casas, sin el escalón del atrio
eje=[(-74.6,12.9),(-77,12.96),(-80,13.0),(-84,13.13),(-88,13.22),(-92,13.26),(-96,13.25),(-99,13.18),(-102,13.1)]
F['prieto']=campo(Z['prieto'],2.,[(x,z0+(-75.6-x)*.17+d,y,2.) for x,y in eje for z0 in(670.2,) for d in(-4,-2,0,2,4)],lam=6.)
F['rellano']=campo(Z['rellano'],2.,[(x,z,12.47,.9) for x in(-103,-104,-106,-108) for z in(675.5,677,678.5,679.4)]+linea((-104.2,674.3),(-108.5,674.5),RED,8)+linea((-108.5,674.6),(-108.5,678.4),RED,8),lam=3.)
F['cuna']=campo(Z['cuna'],1.,[(x,z,float(lee(RED,x,z)),1.) for x in(-104.1,-104.6,-105) for z in np.arange(669.5,674.6,.5)],lam=1.)
def cota(k,x,z):return en(F[k],x,z)+CAPA
# Tramos cuya cota sale de las superficies que unen (varía a lo largo de la línea)
ESC['noroeste'].update(y1=top+CAPA)
for k,a,b in(('atrio','atrio','prieto'),('prieto','prieto','rellano'),('victorio','atrio','rellano')):
    e=ESC[k];e['ya']=[round(cota(a,*q),3) for q in e['alta']];e['yb']=[round(cota(b,*q),3) for q in e['baja']]
ESC['noroeste'].update(ya=[round(cota('prieto',*q),3) for q in ESC['noroeste']['alta']]);ESC['noroeste']['yb']=[round(y-2.55,3) for y in ESC['noroeste']['ya']]
for k,e in ESC.items():e.pop('y1',0);e.pop('y0',0);print(k,e['ya'],e['yb'],'contrahuella',[round((a-b)/e['n'],3) for a,b in zip(e['ya'],e['yb'])])
# Mallas: celdas de 2 m recortadas con la zona, sin el templo
sal=dict(nota='Generado por santamaria47/fuente/entorno47.py. x,z en cm; cotas en mm',capa=CAPA,zonas=[],escaleras=ESC,muro=dict(NO=NO,N1=N1,O1=O1,SO0=SO0,SO1=SO1,SO2=SO2,G=G))
hueco=templo.buffer(-.35)
for k,p in Z.items():
    assert p.is_valid,k
    q=p.difference(hueco) if k=='atrio' else p
    V={};T=[]
    def vert(x,z):
        c=(round(x*100),round(z*100))
        if c not in V:V[c]=len(V)
        return V[c]
    x0,z0,x1,z1=q.bounds
    for i in range(int(x0//2),int(x1//2)+1):
        for j in range(int(z0//2),int(z1//2)+1):
            r=q.intersection(box(i*2,j*2,i*2+2,j*2+2))
            for g in getattr(r,'geoms',[r]):
                if g.geom_type!='Polygon' or g.area<1e-4:continue
                for t in shapely.constrained_delaunay_triangles(g).geoms:
                    a,b,c=list(t.exterior.coords)[:3]
                    if (b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])<0:b,c=c,b
                    T+=[vert(*a),vert(*b),vert(*c)]
    v=[]
    for (x,z) in V:v+=[x,z,round(cota(k,x/100,z/100)*1000)]
    g=F[k];sal['zonas'].append(dict(id=k,nombre=NOTA[k],borde=[[round(a,2),round(b,2)] for a,b in p.exterior.coords[:-1]],campo=dict(x0=g['x0'],z0=g['z0'],p=g['p'],nx=g['nx'],nz=g['nz'],h=[round(a*1000) for a in g['h'].ravel()]),v=v,t=T))
    print(k,round(q.area),'m²',len(T)//3,'triángulos')
huella=shapely.unary_union([p.buffer(.02) for p in Z.values()]+[Polygon(e['alta']+e['baja'][::-1]).buffer(.02) for e in ESC.values()]+[LineString([N1,NO,O1]).buffer(G/2),LineString([SO0,SO1,SO2]).buffer(G/2)]).buffer(.05,join_style=2).buffer(-.05,join_style=2)
huella=Polygon(huella.exterior).simplify(.02);assert huella.geom_type=='Polygon'
sal['huella']=[[round(a,2),round(b,2)] for a,b in huella.exterior.coords[:-1]]
h3=[]                                                 # bajo el templo se conserva el terreno de siempre
for t in shapely.constrained_delaunay_triangles(Polygon(sal['huella']).difference(templo.buffer(-.6))).geoms:h3.append([[round(a,2),round(b,2)] for a,b in list(t.exterior.coords)[:3]])
sal['recorte']=h3;sal['templo']=[[round(a,2),round(b,2)] for a,b in templo.buffer(-.05).exterior.coords[:-1]]
json.dump(sal,open('santamaria47/entorno47.json','w'),separators=(',',':'),ensure_ascii=False)
if len(sys.argv)>2:
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as m
    fg,ax=m.subplots(figsize=(15,15))
    for zz in sal['zonas']:
        v=np.array(zz['v']).reshape(-1,3);t=np.array(zz['t']).reshape(-1,3);ax.tripcolor(v[:,1]/100,v[:,0]/100,t,v[:,2]/1000,vmin=10,vmax=16,cmap='terrain',edgecolors='#0003',lw=.2);cs=ax.tricontour(v[:,1]/100,v[:,0]/100,t,v[:,2]/1000,levels=np.arange(10,16,.25),colors='k',linewidths=.6);ax.clabel(cs,fontsize=7)
    for c in casas:ax.plot(*np.array(c.exterior.coords)[:,::-1].T,'r')
    ax.plot(*np.array(templo.exterior.coords)[:,::-1].T,'m')
    for e in ESC.values():
        for l in('alta','baja'):ax.plot(*np.array(e[l])[:,::-1].T,'b',lw=2)
    ax.plot([a[1] for a in(N1,NO,O1)],[a[0] for a in(N1,NO,O1)],'k',lw=5);ax.plot([a[1] for a in(SO0,SO1,SO2)],[a[0] for a in(SO0,SO1,SO2)],'k',lw=5)
    ax.set_xlim(660,722);ax.set_ylim(-112,-60);ax.set_aspect('equal');fg.tight_layout();fg.savefig(sys.argv[2],dpi=70)
