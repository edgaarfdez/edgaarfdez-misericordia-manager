"""Convierte la digitalización en polígonos métricos (e,n). Sin dependencias del juego."""
import math
from shapely.geometry import Polygon, LineString, Point, MultiPolygon, box
from shapely import affinity
from shapely.ops import unary_union
import digitalizacion as D
K=1.0000035524
def juego(e,n):
    a,b=e+612000-612721.259,n+4834000-4835578.943
    return .362*a+.93218*b,.93218*a-.362*b
def plano(x,z):
    return 612721.259+(.362*x+.93218*z)/K-612000,4835578.943+(.93218*x-.362*z)/K-4834000
def uni(v):
    h=math.hypot(*v);return v[0]/h,v[1]/h
def rect(c,u,L,W):
    u=uni(u);v=(-u[1],u[0]);a,b=L/2,W/2
    return Polygon([(c[0]+s*a*u[0]+t*b*v[0],c[1]+s*a*u[1]+t*b*v[1]) for s,t in ((-1,-1),(1,-1),(1,1),(-1,1))])
def rejilla(a,b,n):
    return [(a[0]+(b[0]-a[0])*i/max(1,n-1),a[1]+(b[1]-a[1])*i/max(1,n-1)) for i in range(n)]
def grado(g):return math.cos(math.radians(g)),math.sin(math.radians(g))
def franjas(bandas,ancho=.5):
    return [rect(c,d,L,ancho) for a,b,n,L,d in bandas for c in rejilla(a,b,n)]
def paso(p):
    id,lugar,bandas,cert,nota=p
    a=bandas[0][0];b=bandas[-1][1];u=uni((b[0]-a[0],b[1]-a[1]));m=.6
    A=(a[0]-u[0]*m,a[1]-u[1]*m);B=(b[0]+u[0]*m,b[1]+u[1]*m)
    d=uni(bandas[0][4]);L=max(k[3] for k in bandas);W=abs(d[0]*-u[1]+d[1]*u[0])*L
    return dict(id=id,lugar=lugar,cert=cert,nota=nota,A=A,B=B,u=u,ancho=W,largo=math.dist(A,B),trafico=d,barras=franjas(bandas),nfranjas=sum(k[2] for k in bandas))
def a_lo_largo(tr,n):
    l=LineString(tr);r=[]
    for i in range(n):
        s=l.length*i/max(1,n-1);p=l.interpolate(s);q=l.interpolate(min(l.length,s+.3));o=l.interpolate(max(0,s-.3))
        r.append(((p.x,p.y),math.degrees(math.atan2(q.y-o.y,q.x-o.x))))
    return r
def plazas():
    out=[]
    for id,zona,clase,tr,n,g,L,W,cert,base in D.FILAS:
        k=0
        for c,t in a_lo_largo(tr,n):
            if any(math.dist(c,q)<2.4 for q in D.ALCORQUES) and id=='GD-A':continue
            k+=1
            if id=='NV-B':g=35+3*k/n
            if id=='NV-A':g=19+7*k/n
            out.append(dict(id=f'{id}-{k:02d}',fila=id,zona=zona,clase=clase,uso='motocicleta' if id=='RC-M' else 'turismo',c=c,g=(t if clase=='linea' else g),t=t,L=L,W=W,cert=cert,base=base,nota='Uso deducido del ancho: hay coches estacionados encima. Confirmar en la calle.' if id=='RC-M' else ''))
    for id,zona,uso,e,n,g,L,W,cert,nota in D.SINGULARES:
        out.append(dict(id=id,fila=id,zona=zona,clase='singular',uso=uso,c=(e,n),g=g,t=g,L=L,W=W,cert=cert,base='recuadro propio',nota=nota))
    return out
def marca_plaza(p):
    """Contorno pintado. En línea: separadores y borde exterior; en batería: dos costados."""
    u=grado(p['g']);v=(-u[1],u[0]);L,W,c=p['L'],p['W'],p['c'];o=[]
    if p['clase']=='singular':
        r=rect(c,u,L,W);return [r.difference(rect(c,u,L-.2,W-.2))]
    if p['clase']=='linea':
        for s in(-1,1):o.append(rect((c[0]+s*L/2*u[0],c[1]+s*L/2*u[1]),v,W,.1))
        return o
    for s in(-1,1):o.append(rect((c[0]+s*W/2*v[0],c[1]+s*W/2*v[1]),u,L,.1))
    return o
def pol(pts,e,n,g,s=1):
    c,k=grado(g)
    return Polygon([(e+s*(x*c-y*k),n+s*(x*k+y*c)) for x,y in pts])
FLECHA=[(-2,-.08),(.6,-.08),(.6,-.38),(2,0),(.6,.38),(.6,.08),(-2,.08)]
def flecha_giro(l):
    k=1 if l else -1
    o=[(-2,-.08),(.1,-.08),(.9,.45),(1.0,.2),(1.9,1.0),(.45,1.05),(.72,.72),(0,.08),(-2,.08)]
    return [(x,k*y) for x,y in o]
LETRA={'S':['111','100','111','001','111'],'T':['111','010','010','010','010'],'O':['111','101','101','101','111'],'P':['111','101','111','100','100']}
def simbolo(s):
    id,t,e,n,g,cert=s
    if t=='recto':return [pol(FLECHA,e,n,g)]
    if t in('izquierda','derecha'):return [pol(flecha_giro(t=='izquierda'),e,n,g)]
    if t in('recto_derecha','recto_izquierda'):return [unary_union([pol(FLECHA,e,n,g).buffer(0),pol(flecha_giro(t=='recto_izquierda'),e,n,g).buffer(0)])]
    if t=='ceda': # triángulo hueco con el vértice hacia el conductor
        a=pol([(-1.35,0),(1.0,-.62),(1.0,.62)],e,n,g);return [a.difference(pol([(-.75,0),(.82,-.42),(.82,.42)],e,n,g))]
    if t=='STOP':
        o=[]
        for i,ch in enumerate('STOP'):
            for f,row in enumerate(LETRA[ch]):
                for c,b in enumerate(row):
                    if b=='1':
                        y=1.02-(i*.55+c*.15);x=1.0-f*.4
                        o.append(pol([(x-.4,y-.15),(x,y-.15),(x,y),(x-.4,y)],e,n,g).buffer(.004))
        return [unary_union(o)]
def cebreado(z):
    id,P,g,col,cert=z
    p=Polygon(P).buffer(0);u=grado(g);v=(-u[1],u[0]);c=p.centroid;o=[]
    for k in range(-40,41):
        q=(c.x+k*1.15*v[0],c.y+k*1.15*v[1]);r=rect(q,u,60,.42).intersection(p.buffer(-.12))
        if r.area>.05:o.append(r)
    borde=p.difference(p.buffer(-.12))
    return [unary_union(o+[borde])]
def linea(l):
    id,tr,cl,w,cert=l;s=LineString(tr)
    if cl=='continua':return [s.buffer(w/2,cap_style=2,join_style=2)]
    from shapely.ops import substring
    return [substring(s,a,min(s.length,a+2)).buffer(w/2,cap_style=2) for a in [i*5 for i in range(int(s.length/5)+1)] if s.length-a>.4]
def detencion(d):
    id,a,b,h,cl,ref,cert=d
    if cl!='ceda':return [LineString([a,b]).buffer(.2,cap_style=2)]
    s=LineString([a,b]);u=uni((b[0]-a[0],b[1]-a[1]));o=[];k=.4
    while k<s.length:
        p=s.interpolate(k);o.append(rect((p.x,p.y),u,.6,.3));k+=1.05
    return o
def dientes(p):
    """Dientes de aviso del paso sobreelevado PP03."""
    o=[]
    for c,g in (((901.9,1538.0),-70),((906.6,1532.0),110)):
        for k in(-1,0,1):
            u=grado(g);v=(-u[1],u[0]);q=(c[0]+k*.75*v[0],c[1]+k*.75*v[1]);o.append(pol([(-.8,-.3),(.8,0),(-.8,.3)],q[0],q[1],g))
    return o
def zigzag(z):
    id,tr,w,col,cert,nota=z;l=LineString(tr);n=int(l.length/.75);pts=[]
    for i in range(n+1):
        p=l.interpolate(i*l.length/n);u=uni((tr[1][0]-tr[0][0],tr[1][1]-tr[0][1]));s=w/2*(1 if i%2 else -1);pts.append((p.x-u[1]*s,p.y+u[0]*s))
    return [LineString(pts).buffer(.06,cap_style=2)]
def todas():
    """[(id, capa, color, [polígonos], cert)]"""
    r=[]
    for p in map(paso,D.PASOS):
        r.append((p['id'],'paso','blanco',p['barras']+(dientes(p) if p['id']=='PP03' else []),p['cert']))
    for id,lug,(a,b),n,L,d,cert in D.SENDAS:r.append((id,'senda','blanco',franjas([(a,b,n,L,d)],.45),cert))
    for d in D.DETENCION:r.append((d[0],'ceda' if d[4]=='ceda' else 'detencion','blanco',detencion(d),d[6]))
    for s in D.SIMBOLOS:r.append((s[0],'simbolo','blanco',simbolo(s),s[5]))
    for z in D.CEBREADOS:r.append((z[0],'cebreado',z[3],cebreado(z),z[4]))
    for l in D.LINEAS:r.append((l[0],'linea','blanco',linea(l),l[4]))
    for z in D.ZIGZAG:r.append((z[0],'zigzag',z[3],zigzag(z),z[4]))
    for p in plazas():
        r.append((p['id'],'plaza',{'pmr':'blanco','carga_descarga':'amarillo'}.get(p['uso'],'blanco'),marca_plaza(p),p['cert']))
        if p['uso']=='pmr':r.append((p['id']+'-F','fondo_pmr','azul',[rect(p['c'],grado(p['g']),p['L']-.2,p['W']-.2)],p['cert']))
    return r
