# Kit de microdetalle urbano. Piezas normalizadas, no reproducen ninguna pieza singular de Viveiro.
# Origen: en el suelo (piezas de acera) o en el plano de pared z=0 (piezas de fachada). Frente +Z.
import sys,json,os; sys.path.insert(0,'/home/claude/mm/ng/lib')
from vehiculo import Pieza,MATS
from malla import *
from shapely.geometry import Polygon,Point,box
from shapely import affinity,ops
M=dict(GRANITO=dict(color='#8f8c86',rug=.88),GRANITO_OSCURO=dict(color='#6b6965',rug=.9),HORMIGON=dict(color='#a19e98',rug=.93),FUNDICION=dict(color='#4a4b4d',met=.35,rug=.7),HIERRO=dict(color='#17181a',met=.45,rug=.5),GALVANIZADO=dict(color='#9a9da0',met=.75,rug=.42),ALUMINIO_GRIS=dict(color='#5c6064',met=.5,rug=.4),ALUMINIO_BLANCO=dict(color='#e3e3df',met=0.,rug=.42),MADERA=dict(color='#5b3a22',rug=.62),MADERA_BLANCA=dict(color='#e9e7e0',rug=.55),MADERA_VERDE=dict(color='#2d4a3c',rug=.58),MADERA_CLARA=dict(color='#a87f52',rug=.7),PVC=dict(color='#d9d8d3',rug=.5),COBRE=dict(color='#7a4a33',met=.7,rug=.5),
 CRISTAL=dict(color='#10181b',rug=.05,alfa=.35),CRISTAL_OSCURO=dict(color='#121a1e',rug=.06),HUECO=dict(color='#060607',rug=1.),TELA=dict(color='#7e2b2a',rug=.95,doble=True),TELA_CRUDA=dict(color='#d8d0bf',rug=.95,doble=True),LADRILLO=dict(color='#9a5a42',rug=.92),TEJA=dict(color='#99543a',rug=.88),TIERRA=dict(color='#3a2a1e',rug=1.),HOJA=dict(color='#3f6231',rug=.8,doble=True),FLOR=dict(color='#b5283c',rug=.75,doble=True),CERAMICA=dict(color='#a4583a',rug=.75),
 PLASTICO_NEGRO=dict(color='#1c1d1f',rug=.6),PLASTICO_BLANCO=dict(color='#dcdcd8',rug=.45),PLASTICO_ROJO=dict(color='#a3262a',rug=.45),PLASTICO_VERDE=dict(color='#2f6a43',rug=.5),ROTULO=dict(color='#e8e4d8',rug=.5),PIZARRA=dict(color='#1d2322',rug=.85),LUZ_CALIDA=dict(color='#fff0cf',rug=.3),MIMBRE=dict(color='#8a6a45',rug=.85),FRUTA_ROJA=dict(color='#a92f25',rug=.4),FRUTA_VERDE=dict(color='#6f8f34',rug=.45),FRUTA_NARANJA=dict(color='#d27a20',rug=.5))
MATS.update(M)
KIT={}
def pieza(id,zona,nombre,apoyo='suelo',**ex):
    def d(f): KIT[id]=dict(f=f,zona=zona,nombre=nombre,apoyo=apoyo,**ex); return f
    return d
class K(Pieza):
    def __init__(s,k): super().__init__(); s.k=k; s.nodo('PIEZA')
    def n(s,a,b=None,c=None): return [a,b or max(6,a//2),c or max(5,a//4)][min(s.k,2)]
    def c(s,m,a,b,c,x=0,y=0,z=0,r=0,rot=None,n='PIEZA'): s.pon(n,m,mueve(caja(a,b,c,r if s.k<2 else 0,[2,1,1][min(s.k,2)]),(x,y,z),rot))
    def t(s,m,pts,r,seg=10,n='PIEZA',ang=50): s.pon(n,m,tubo(pts,r,s.n(seg)),ang)
    def l(s,m,p,x=0,y=0,z=0,seg=24,eje='y',rot=None,n='PIEZA',ang=40): s.pon(n,m,mueve(torno(p,s.n(seg),eje),(x,y,z),rot),ang)
    def e(s,m,pol,h,x=0,y=0,z=0,eje='z',rot=None,n='PIEZA'): s.pon(n,m,mueve(extr(pol,h,eje),(x,y,z),rot))
    def h(s,id,piv,padre='PIEZA',**ex): s.nodo(id,piv,padre,**ex); return id
def rejilla(w,h,nb,ab,marco=.03):
    P=box(-w/2,-h/2,w/2,h/2); p=(w-2*marco)/nb; H=[box(-w/2+marco+p*i+(p-ab)/2,-h/2+marco,-w/2+marco+p*i+(p+ab)/2,h/2-marco) for i in range(nb)]; return P.difference(ops.unary_union(H))
# ===== SUELO =====
@pieza('TAPA_REGISTRO_RED','alcantarillas','Tapa de registro redonda 60 cm','suelo')
def _(s):
    s.l('FUNDICION',[(.42,-.03),(.42,.004),(.40,.006),(.335,.006),(.33,-.004)][::1],seg=48); s.l('FUNDICION',[(.326,-.004),(.324,.004),(.315,.0055),(0,.0055)],seg=48); s.l('HUECO',[(.34,-.006),(.30,-.006)],seg=32)
    if s.k<2:
        for r in(.09,.17,.25): s.l('FUNDICION',[(r+.018,.005),(r+.014,.0095),(r-.014,.0095),(r-.018,.005)],seg=40)
    if s.k==0:
        for i in range(24): t=i*np.pi/12; s.c('FUNDICION',.05,.005,.012,.288*np.cos(t),.0075,.288*np.sin(t),rot=(0,-np.degrees(t),0))
        for a in(0,np.pi): s.c('HUECO',.045,.003,.02,.21*np.cos(a),.0085,.21*np.sin(a))
@pieza('TAPA_REGISTRO_CUAD','alcantarillas','Tapa de registro cuadrada 60 cm','suelo')
def _(s):
    s.e('FUNDICION',box(-.36,-.36,.36,.36).difference(box(-.305,-.305,.305,.305)),.03,y=-.009,eje='y'); s.c('FUNDICION',.60,.03,.60,0,-.010,0)
    if s.k==0:
        for i in range(9):
            for j in range(9): s.c('FUNDICION',.036,.005,.012,-.25+.0625*i,.007,-.25+.0625*j,rot=(0,45 if (i+j)%2 else -45,0))
    s.c('HUECO',.05,.003,.02,0,.0055,.285) if s.k<2 else 0
@pieza('TAPA_ACOMETIDA','alcantarillas','Tapa de acometida 20 cm','suelo')
def _(s): s.e('FUNDICION',box(-.13,-.13,.13,.13).difference(box(-.102,-.102,.102,.102)),.02,y=-.005,eje='y'); s.c('FUNDICION',.20,.02,.20,0,-.006,0); s.l('FUNDICION',[(.06,.003),(.055,.007),(0,.007)],seg=20)
@pieza('SUMIDERO_REJA','alcantarillas','Sumidero de reja 75 × 30 cm','suelo')
def _(s):
    s.c('HUECO',.74,.01,.29,0,-.075,0); s.e('FUNDICION',rejilla(.75,.30,14 if s.k==0 else 9,.028 if s.k==0 else .045,.03),.035,y=-.0135,eje='y',rot=(0,90,0)) if s.k<2 else s.c('FUNDICION',.75,.03,.30,0,-.011,0)
    for sg in(1,-1): s.c('HUECO',.74,.07,.008,0,-.04,sg*.147); s.c('HUECO',.008,.07,.29,sg*.37,-.04,0)
@pieza('SUMIDERO_BUZON','alcantarillas','Sumidero de buzón en bordillo, 80 cm','suelo')
def _(s):
    P=box(-.5,-.15,.5,.14).difference(box(-.37,-.01,.37,.09)); s.e('GRANITO',P,.10,z=.05); s.c('HUECO',.76,.12,.01,0,.04,.012); s.c('FUNDICION',.78,.018,.14,0,.098,.055,.004)
    for x in(-.185,0,.185) if s.k<2 else (): s.c('FUNDICION',.02,.10,.02,x,.04,.088)
@pieza('CANALETA_1M','alcantarillas','Canaleta de desagüe, tramo de 1 m','suelo',modulo=1.)
def _(s): s.e('GALVANIZADO',rejilla(1.,.16,26 if s.k==0 else 12,.018 if s.k==0 else .04,.014),.018,y=-.007,eje='y',rot=(0,90,0)) if s.k<2 else s.c('GALVANIZADO',1,.018,.16,0,-.007,0); s.c('HUECO',1,.004,.15,0,-.06,0)
@pieza('BORDILLO_1M','bordillos','Bordillo de granito, tramo de 1 m','suelo',modulo=1.)
def _(s): s.e('GRANITO',[(0,-.12),(.15,-.12),(.15,.135),(.135,.14),(.025,.14),(.0,.115)],.994,z=0,eje='x') if s.k<2 else s.c('GRANITO',1,.26,.15,0,.01,.075)
@pieza('BORDILLO_CURVO','bordillos','Bordillo curvo de 90°, radio exterior 1 m','suelo')
def _(s): s.l('GRANITO',[(.85,-.12),(1.,-.12),(1.,.115),(.975,.14),(.865,.14),(.85,.135)],seg=24) if 0 else s.pon('PIEZA','GRANITO',torno([(.85,-.12),(1.,-.12),(1.,.115),(.975,.14),(.865,.14),(.85,.135),(.85,-.12)],s.n(12),'y',90),40)
@pieza('BORDILLO_REBAJE','bordillos','Bordillo de transición a vado, 1 m','suelo',modulo=1.)
def _(s):
    V,T=caja(1,.26,.15); V=V+[0,.01,.075]; V[(V[:,1]>.1)&(V[:,0]>0),1]=.02; s.pon('PIEZA','GRANITO',(V,T))
@pieza('RIGOLA_1M','bordillos','Rigola de hormigón, tramo de 1 m','suelo',modulo=1.)
def _(s): s.e('HORMIGON',[(0,-.08),(.25,-.08),(.25,.004),(.12,-.012),(0,.002)],.994,eje='x')
@pieza('ALCORQUE','bordillos','Alcorque con reja de fundición, 1 m','suelo')
def _(s):
    q=box(-.5,-.5,.5,.5); s.e('GRANITO',q.difference(box(-.43,-.43,.43,.43)),.10,y=-.045,eje='y'); s.c('TIERRA',.86,.02,.86,0,-.06,0); L=[Point(0,0).buffer(.17,10)]
    if s.k<2:
        for i in range(20 if s.k==0 else 12):
            n=20 if s.k==0 else 12; L.append(affinity.rotate(box(.215,-.009 if s.k==0 else -.02,.40,.009 if s.k==0 else .02),i*360/n,origin=(0,0)))
    s.e('FUNDICION',box(-.425,-.425,.425,.425).difference(ops.unary_union(L)),.018,y=-.012,eje='y')
@pieza('APARCABICIS','mobiliario','Aparcabicis en U','suelo')
def _(s):
    a=np.linspace(0,np.pi/2,s.n(8,4,3)); R=.14; q=[(0,-.05,.40),(0,.62,.40)]+[(0,.62+R*np.sin(t),.26+R*np.cos(t)) for t in a[1:]]; q=q+[(x,y,-z) for x,y,z in q[::-1]]; s.t('GALVANIZADO',q,.024,14)
    for z in(.4,-.4): s.l('GALVANIZADO',[(.07,0),(.07,.008),(.026,.010)],z=z,seg=20)
# ===== CUBIERTA Y AGUAS =====
def canal(g=.0025,R=.065):
    t=np.linspace(np.pi,2*np.pi,11); e=[(R*np.cos(a),R*np.sin(a)) for a in t]; return e+[(R+.008,.004),(R+.008,.008),(R-.002,.008)]+[((R-g)*np.cos(a),(R-g)*np.sin(a)) for a in t[::-1]]+[(-R,.012)]
@pieza('CANALON_1M','canalones','Canalón semicircular, tramo de 1 m','fachada',modulo=1.)
def _(s):
    p=canal() if s.k<2 else [(-.065,0),(-.045,-.05),(.045,-.05),(.065,0),(.06,0),(.04,-.045),(-.04,-.045),(-.06,0)]
    s.e('GALVANIZADO',p,1.,z=.09,eje='x')
    if s.k<2: 
        for x in(-.25,.25): s.t('GALVANIZADO',[(x,.03,.005),(x,.012,.02)]+[(x,.0695*np.sin(a),.09+.0695*np.cos(a)) for a in np.linspace(np.pi,2*np.pi,s.n(9,5))],.005,6)
@pieza('CANALON_ESQUINA','canalones','Canalón, ángulo exterior de 90°','fachada')
def _(s):
    p=[(.09+z,y) for z,y in canal()]; X=np.array(p); n=len(X); A=np.stack([np.full(n,-.25),X[:,1],X[:,0]],1); B=np.stack([X[:,0],X[:,1],X[:,0]],1); C=np.stack([X[:,0],X[:,1],np.full(n,-.25)],1); V=np.vstack([A,B,C]); T=[]
    for i in(0,1):
        for j in range(n): a,b=i*n+j,i*n+(j+1)%n; T+=[(a,b,a+n),(b,b+n,a+n)]
    T=np.array(T); s.pon('PIEZA','GALVANIZADO',(V,T)); s.pon('PIEZA','GALVANIZADO',(V,T[:,::-1])) if 0 else 0
@pieza('BAJANTE_1M','canalones','Bajante Ø 80 mm, tramo de 1 m','fachada',modulo=1.)
def _(s):
    s.l('GALVANIZADO',[(.04,0),(.04,.94),(.044,.945),(.044,1.0)],z=.065,seg=20)
    if s.k<2: s.l('GALVANIZADO',[(.041,.47),(.047,.475),(.047,.505),(.041,.51)],z=.065,seg=20); s.c('GALVANIZADO',.02,.03,.03,0,.49,.012)
@pieza('BAJANTE_CODO','canalones','Codo de unión canalón–bajante','fachada')
def _(s): s.t('GALVANIZADO',[(0,-.05,.09),(0,-.11,.09),(0,-.17,.082),(0,-.25,.070),(0,-.32,.065),(0,-.40,.065)],.040,20); s.l('GALVANIZADO',[(.041,-.06),(.052,-.05),(.052,-.04)],z=.09,seg=20)
@pieza('BAJANTE_PIE','canalones','Protección de bajante en fundición, 2 m','fachada')
def _(s):
    s.l('FUNDICION',[(.052,.16),(.052,1.9),(.062,1.91),(.062,1.985),(.05,2.0)],z=.072,seg=20); s.t('FUNDICION',[(0,.20,.072),(0,.12,.076),(0,.07,.105),(0,.045,.16)],.052,18)
    for y in(.55,1.45) if s.k<2 else (): s.l('FUNDICION',[(.053,y-.02),(.06,y-.015),(.06,y+.015),(.053,y+.02)],z=.072,seg=20); s.c('FUNDICION',.15,.03,.012,0,y,.008)
@pieza('CHIMENEA','cubierta','Chimenea de ladrillo con sombrerete','cubierta')
def _(s):
    s.c('LADRILLO',.62,1.15,.48,0,.575,0); s.c('HORMIGON',.76,.07,.62,0,1.185,0,.012)
    for x in(-.24,.24):
        for z in(-.17,.17): s.c('LADRILLO',.10,.20,.10,x,1.32,z)
    s.c('HORMIGON',.74,.06,.60,0,1.45,0,.012); s.c('HUECO',.40,.004,.26,0,1.223,0)
@pieza('SHUNT_VENTILACION','cubierta','Salida de ventilación giratoria','cubierta')
def _(s):
    s.l('GALVANIZADO',[(.10,-.1),(.10,.34),(.125,.35)],seg=24); n=s.h('ASPIRADOR',(0,.35,0),giro='Y'); s.l('GALVANIZADO',[(.115,.35),(.165,.42),(.175,.50),(.15,.58),(.08,.63),(0,.645)],seg=24,n=n)
    if s.k<2:
        for i in range(16 if s.k==0 else 8): t=i*2*np.pi/(16 if s.k==0 else 8); s.t('ALUMINIO_GRIS',[(.118*np.cos(t),.36,.118*np.sin(t)),(.172*np.cos(t+.2),.44,.172*np.sin(t+.2)),(.178*np.cos(t+.4),.51,.178*np.sin(t+.4)),(.11*np.cos(t+.7),.61,.11*np.sin(t+.7))],.006,5,n=n)
@pieza('CLARABOYA','cubierta','Ventana de tejado 78 × 118 cm','cubierta')
def _(s):
    s.e('ALUMINIO_GRIS',box(-.39,-.59,.39,.59).difference(box(-.31,-.50,.31,.50)),.11,y=.04,eje='y',rot=(0,0,0)) if 0 else s.e('ALUMINIO_GRIS',box(-.59,-.39,.59,.39).difference(box(-.50,-.31,.50,.31)),.11,y=.04,eje='y'); h=s.h('HOJA',(0,.08,-.55),giro='X',abre=-40); s.e('MADERA_CLARA',box(-.51,-.32,.51,.32).difference(box(-.45,-.26,.45,.26)),.05,y=.06,eje='y',n=h); s.c('CRISTAL',.54,.012,.92,0,.07,0,n=h)
@pieza('ANTENA_TV','antenas','Antena de televisión con mástil de 2,4 m','cubierta')
def _(s):
    s.t('GALVANIZADO',[(0,0,0),(0,2.4,0)],.019,10); s.t('ALUMINIO_GRIS',[(0,2.2,-.25),(0,2.2,.95)],.010,6); n=[15,9,5][min(s.k,2)]
    for i in range(n): t=i/(n-1); w=.17-.07*t; s.t('ALUMINIO_GRIS',[(-w,2.215,-.02+.93*t),(w,2.215,-.02+.93*t)],.004,5)
    for sg in(1,-1): s.e('ALUMINIO_GRIS',rejilla(.44,.24,8,.035,.008),.004,y=2.2+sg*.14,z=-.17-.03,rot=(sg*38,0,0)) if s.k<2 else 0
    s.c('PLASTICO_NEGRO',.06,.05,.09,0,2.18,-.05,.01); s.c('GALVANIZADO',.05,.06,.05,0,2.2,0)
    if s.k<2: s.t('ALUMINIO_GRIS',[(-.5,1.75,0),(.5,1.75,0)],.008,6); s.t('PLASTICO_NEGRO',[(.012,2.16,-.05),(.026,2.0,-.01),(.022,.1,.0)],.004,5)
@pieza('ANTENA_PARABOLICA','antenas','Antena parabólica de 80 cm','fachada')
def _(s):
    a=[(r,.16*(r/.4)**2) for r in np.linspace(.4,0,s.n(9,5,4))]; pl=[(.405,.16)]+a
    V,T=torno([(r,h) for r,h in a],s.n(36,18),'y'); R=rot(62,0,0); o=np.array([0,.05,.42]); s.pon('PIEZA','PLASTICO_BLANCO',(V@R.T+o,T)); s.pon('PIEZA','PLASTICO_BLANCO',(V@R.T+o,T[:,::-1])); s.t('GALVANIZADO',[(0,0,.0),(0,0,.24),(0,.05,.36)],.022,10); s.c('GALVANIZADO',.14,.18,.012,0,0,.006)
    f=R@np.array([0,.52,-.16])+o; g=R@np.array([0,.14,-.36])+o; s.t('GALVANIZADO',[g,f],.010,6); s.c('PLASTICO_BLANCO',.05,.05,.11,*f,.015,rot=(-28,0,0))
# ===== FACHADA: HUECOS =====
def marco(w,h,a): return box(-w/2,0,w/2,h).difference(box(-w/2+a,a,w/2-a,h-a))
@pieza('VENTANA_2H','ventanas','Ventana de dos hojas 1,20 × 1,30 m','fachada')
def _(s):
    s.e('MADERA_BLANCA',marco(1.2,1.3,.05),.09,z=.0); s.c('MADERA_BLANCA',1.3,.035,.16,0,-.018,.06,.008)
    for sg in(1,-1):
        h=s.h('HOJA_'+('I' if sg>0 else 'D'),(sg*.55,.65,.01),giro='Y',abre=sg*-95); s.e('MADERA_BLANCA',affinity.translate(marco(.552,1.2,.055),sg*.275,.05),.045,z=.015,n=h); s.c('CRISTAL',.45,1.10,.006,sg*.275,.65,.012,n=h)
        if s.k<2: s.c('MADERA_BLANCA',.45,.022,.03,sg*.275,.45,.015,n=h); s.c('MADERA_BLANCA',.45,.022,.03,sg*.275,.85,.015,n=h)
    s.c('GALVANIZADO',.016,.10,.03,.0,.62,-.02) if s.k==0 else 0
@pieza('VENTANA_GUILLOTINA','ventanas','Ventana de guillotina con cuarterones 1,00 × 1,50 m','fachada')
def _(s):
    s.e('MADERA_BLANCA',marco(1.,1.5,.055),.12,z=0)
    for i,(y,z,id) in enumerate(((.05,.02,'HOJA_BAJA'),(.735,-.02,'HOJA_ALTA'))):
        h=s.h(id,(0,y,z),giro='traslacion',desliza=[0,.55 if i==0 else 0,0]); s.e('MADERA_BLANCA',marco(.90,.715,.045),.035,y=y,z=z,n=h); s.c('CRISTAL',.81,.63,.005,0,y+.357,z,n=h)
        if s.k<2:
            for x in(-.135,.135): s.c('MADERA_BLANCA',.022,.63,.025,x,y+.357,z,n=h)
            s.c('MADERA_BLANCA',.81,.022,.025,0,y+.357,z,n=h)
@pieza('CONTRAVENTANA','persianas','Par de contraventanas de madera 1,20 × 1,30 m','fachada')
def _(s):
    for sg in(1,-1):
        h=s.h('HOJA_'+('I' if sg>0 else 'D'),(sg*.61,.65,.02),giro='Y',abre=sg*170); s.e('MADERA_VERDE',affinity.translate(marco(.595,1.3,.075),sg*.305,0),.038,z=.025,n=h); s.c('MADERA_VERDE',.45,.07,.036,sg*.305,.65,.025,n=h)
        if s.k==0:
            for i in range(26):
                y=.10+.0432*i
                if abs(y-.65)>.05: s.c('MADERA_VERDE',.45,.040,.008,sg*.305,y,.025,rot=(38,0,0),n=h)
        else: s.c('MADERA_VERDE',.45,1.15,.012,sg*.305,.65,.022,n=h)
        for y in(.18,1.12) if s.k<2 else (): s.c('HIERRO',.12,.03,.008,sg*.56,y,.047,n=h)
@pieza('PERSIANA_ENROLLABLE','persianas','Persiana enrollable con cajón y guías, 1,20 × 1,40 m','fachada')
def _(s):
    s.c('ALUMINIO_BLANCO',1.26,.18,.17,0,1.49,.045,.02)
    for sg in(1,-1): s.c('ALUMINIO_BLANCO',.03,1.40,.035,sg*.615,.70,.02)
    h=s.h('LAMAS',(0,1.4,.02),giro='escala_y',recorrido=1.4); n=[31,1,1][min(s.k,2)]
    if n==1: s.c('PVC',1.20,1.40,.012,0,.70,.02,n=h)
    else:
        pr=[]
        for i in range(n): y=1.4*i/n; d=1.4/n; pr+=[(.012,y+.001),(.026,y+d*.3),(.026,y+d*.7),(.012,y+d*.96)]
        s.e('PVC',pr+[(.004,1.4),(.004,0)],1.20,eje='x',n=h) 
@pieza('GALERIA_MODULO','galerias','Módulo de galería acristalada 1,10 × 2,60 m','fachada',modulo=1.1)
def _(s):
    w,h=1.10,2.60; s.c('MADERA_BLANCA',w,.10,.86,0,.05,.42); s.c('MADERA_BLANCA',w,.09,.90,0,h-.045,.44)
    for x in(-w/2+.03,w/2-.03): s.c('MADERA_BLANCA',.06,h-.18,.07,x,h/2,.815)
    s.c('MADERA_BLANCA',w-.12,.60,.03,0,.40,.815); 
    if s.k<2:
        for x in(-.245,.245): s.e('MADERA_BLANCA',affinity.translate(marco(.44,.50,.05),x,.15),.05,z=.82)
    s.c('MADERA_BLANCA',w-.1,.05,.09,0,.72,.82,.01 if s.k==0 else 0); s.c('MADERA_BLANCA',w-.1,.06,.08,0,2.08,.815)
    for x,id in((-.255,'HOJA_D'),(.255,'HOJA_I')):
        n=s.h(id,(x,.745,.80),giro='traslacion',desliza=[0,.55,0]); s.e('MADERA_BLANCA',affinity.translate(marco(.47,1.30,.04),x,.745),.035,z=.81,n=n); s.c('CRISTAL',.39,1.22,.005,x,1.395,.808,n=n)
        if s.k<2:
            s.c('MADERA_BLANCA',.018,1.22,.022,x,1.395,.81,n=n)
            for y in(1.05,1.395,1.74): s.c('MADERA_BLANCA',.39,.018,.022,x,y,.81,n=n)
    s.c('CRISTAL',w-.12,.36,.005,0,2.30,.808); s.c('MADERA_BLANCA',.03,.38,.03,0,2.30,.81)
@pieza('GALERIA_LATERAL','galerias','Cierre lateral de galería 0,85 × 2,60 m','fachada')
def _(s):
    h=2.6
    for z in(.03,.82): s.c('MADERA_BLANCA',.07,h,.06,0,h/2,z)
    s.c('MADERA_BLANCA',.035,.62,.76,0,.41,.42); s.c('CRISTAL',.005,1.74,.74,0,1.60,.42)
    for y in(.05,.74,2.08,2.55): s.c('MADERA_BLANCA',.06,.07,.76,0,y,.42)
    if s.k<2:
        for y in(1.07,1.40,1.73): s.c('MADERA_BLANCA',.022,.018,.76,0,y,.42)
        s.c('MADERA_BLANCA',.022,1.74,.02,0,1.6,.42)
def baranda(s,w,z,y0,alto=1.0,paso=.115,volutas=True,lados=True,d=.55):
    s.c('HIERRO',w,.012,.045,0,y0+alto,z,.004); s.c('HIERRO',w,.012,.025,0,y0+.10,z); s.c('HIERRO',w,.010,.022,0,y0+alto-.13,z); n=int(round(w/paso))
    for i in range(n+1): x=-w/2+w*i/n; s.t('HIERRO',[(x,y0,z),(x,y0+alto,z)],.0075 if i not in(0,n) else .012,6)
    if volutas and s.k==0:
        for i in range(n): x=-w/2+w*(i+.5)/n; s.pon('PIEZA','HIERRO',mueve(toro(.038,.004,14,5,'z'),(x,y0+alto-.066,z)))
    if lados:
        for sg in(1,-1):
            s.c('HIERRO',.045,.012,d,sg*w/2,y0+alto,z-d/2); s.c('HIERRO',.025,.012,d,sg*w/2,y0+.10,z-d/2); m=int(d/paso)
            for j in range(1,m+1): s.t('HIERRO',[(sg*w/2,y0,z-d*j/(m+.5)),(sg*w/2,y0+alto,z-d*j/(m+.5))],.0075,6)
@pieza('BALCON_FORJA','balcones','Balcón de losa de granito y forja, 1,80 m','fachada')
def _(s):
    s.c('GRANITO',1.9,.13,.68,0,-.065,.34,.018)
    for x in(-.62,.62): s.e('GRANITO',[(0,-.13),(.52,-.13),(.50,-.18),(.30,-.24),(.14,-.36),(.0,-.44)],.16,x=x,eje='x')
    baranda(s,1.76,.61,0)
@pieza('BALCON_CORRIDO_1M','balcones','Barandilla de balcón corrido, tramo de 1 m','fachada',modulo=1.)
def _(s): s.c('GRANITO',1.,.13,.68,0,-.065,.34); baranda(s,1.,.61,0,lados=False)
@pieza('BALCON_VIDRIO','balcones','Balcón moderno de vidrio, 2,40 m','fachada')
def _(s):
    s.c('HORMIGON',2.4,.18,1.0,0,-.09,.5); s.c('ALUMINIO_GRIS',2.4,.04,.06,0,1.05,.95,.008)
    for x in(-1.17,-.39,.39,1.17): s.c('ALUMINIO_GRIS',.04,1.04,.04,x,.52,.95)
    for x in(-.78,0,.78): s.c('CRISTAL',.72,.88,.012,x,.52,.95)
    for sg in(1,-1): s.c('ALUMINIO_GRIS',.05,.04,.95,sg*1.17,1.05,.475); s.c('CRISTAL',.012,.88,.86,sg*1.17,.52,.47)
@pieza('PORTAL_MADERA','portales','Portal de madera de dos hojas con montante 1,40 × 2,70 m','fachada')
def _(s):
    s.e('GRANITO',box(-.92,0,.92,2.98).difference(box(-.70,-.01,.70,2.70)),.16,z=.02); s.c('GRANITO',1.9,.14,.36,0,.0,.16,.01); s.e('MADERA',marco(1.4,2.7,.07).union(box(-.7,2.2,.7,2.27)),.09,z=-.02); s.c('CRISTAL_OSCURO',1.26,.37,.01,0,2.44,-.02)
    if s.k<2:
        for i in range(7): x=-.54+.18*i; s.t('HIERRO',[(x,2.27,.0),(x,2.63,.0)],.007,5)
    for sg in(1,-1):
        h=s.h('HOJA_'+('I' if sg>0 else 'D'),(sg*.63,1.1,-.02),giro='Y',abre=sg*90); s.c('MADERA',.622,2.10,.05,sg*.314,1.14,-.03,n=h)
        for y0,al in((.18,.55),(.82,.55),(1.46,.62)) if s.k<2 else (): s.c('MADERA',.42,al,.03,sg*.314,y0+al/2,.0,.012,n=h); s.e('MADERA',affinity.translate(marco(.50,al+.08,.025),sg*.314,y0-.04),.02,z=.0,n=h)
    s.l('COBRE',[(.032,0),(.034,.012),(.02,.02),(.018,.03),(.030,.045),(.022,.062),(0,.066)],x=.07,y=1.12,z=.0,eje='z',seg=16,n='HOJA_I') if s.k<2 else 0
@pieza('PORTAL_ALUMINIO','portales','Portal de aluminio y vidrio 1,60 × 2,40 m','fachada')
def _(s):
    s.e('ALUMINIO_GRIS',marco(1.6,2.4,.06).union(box(.27,0,.33,2.4)),.08); s.c('CRISTAL',.42,2.26,.01,.54,1.2,0); h=s.h('HOJA',(-.74,1.2,0),giro='Y',abre=-90); s.e('ALUMINIO_GRIS',affinity.translate(marco(.99,2.28,.09),-.235,.055),.05,n=h); s.c('CRISTAL',.81,2.1,.01,-.235,1.2,0,n=h); s.t('GALVANIZADO',[(.16,.85,.03),(.16,.85,.075),(.16,1.45,.075),(.16,1.45,.03)],.014,8,n=h); s.c('GRANITO',1.7,.04,.4,0,-.01,.12)
@pieza('PUERTA_GARAJE','portales','Puerta de garaje seccional 2,50 × 2,20 m','fachada')
def _(s):
    s.e('ALUMINIO_GRIS',box(-1.31,0,1.31,2.26).difference(box(-1.25,-.1,1.25,2.2)),.10); h=s.h('HOJA',(0,2.2,0),giro='traslacion',desliza=[0,2.1,0])
    for i in range(4): s.c('ALUMINIO_BLANCO',2.49,.543,.04,0,.275+.55*i,-.01,.006 if s.k==0 else 0,n=h); s.c('ALUMINIO_BLANCO',2.49,.008,.05,0,.275+.55*i,-.012,n=h) if s.k<2 else 0
    s.c('PLASTICO_NEGRO',.16,.05,.03,0,.42,.02,.008,n=h) if s.k<2 else 0
# ===== COMERCIO =====
@pieza('ESCAPARATE_MODULO','escaparates','Módulo de escaparate 2,00 × 2,60 m','fachada')
def _(s):
    s.c('GRANITO_OSCURO',2.,.45,.20,0,.225,-.02,.008 if s.k==0 else 0); s.e('ALUMINIO_GRIS',affinity.translate(marco(2.,2.15,.05),0,.45),.09); s.c('CRISTAL',1.9,2.05,.012,0,1.525,.01); s.c('MADERA_CLARA',1.9,.03,.60,0,.47,-.36)
    s.nodo('ANCLA_EXPOSICION',(0,.49,-.35),'PIEZA',tipo='exposicion',medidas=[1.8,1.9,.5])
    if s.k<2:
        for x in(-.6,0,.6): s.l('LUZ_CALIDA',[(.03,-.005),(.03,.005),(0,.005)][::1],x=x,y=2.53,z=-.2,seg=14)
        s.t('ALUMINIO_GRIS',[(-.95,2.54,-.2),(.95,2.54,-.2)],.012,6)
@pieza('PUERTA_COMERCIO','escaparates','Puerta de comercio 0,95 × 2,60 m','fachada')
def _(s):
    s.e('ALUMINIO_GRIS',marco(.95,2.6,.05).union(box(-.475,2.12,.475,2.17)),.09); s.c('CRISTAL',.85,.38,.01,0,2.36,0); h=s.h('HOJA',(-.42,1.05,0),giro='Y',abre=-90); s.e('ALUMINIO_GRIS',affinity.translate(marco(.84,2.06,.07),0,.055),.045,n=h); s.c('CRISTAL',.70,1.92,.01,0,1.085,0,n=h); s.t('GALVANIZADO',[(.33,.9,.025),(.33,.9,.07),(.33,1.3,.07),(.33,1.3,.025)],.012,8,n=h); s.nodo('ANCLA_CARTEL',(0,1.5,.03),'HOJA',tipo='cartel',medidas=[.25,.18])
@pieza('CIERRE_METALICO','escaparates','Cierre metálico enrollable 2,00 × 2,60 m','fachada')
def _(s):
    s.c('GALVANIZADO',2.06,.28,.26,0,2.74,.05,.015)
    for sg in(1,-1): s.c('GALVANIZADO',.05,2.6,.06,sg*1.01,1.3,.03)
    h=s.h('LAMAS',(0,2.6,.03),giro='escala_y',recorrido=2.6)
    if s.k<2:
        n=34 if s.k==0 else 14; pr=[]
        for i in range(n): d=2.6/n; y=d*i; pr+=[(.020,y),(.036,y+d*.35),(.036,y+d*.65),(.020,y+d*.99)]
        s.e('GALVANIZADO',pr+[(.012,2.6),(.012,0)],1.98,eje='x',n=h)
    else: s.c('GALVANIZADO',1.98,2.6,.02,0,1.3,.03,n=h)
    s.c('HIERRO',.05,.08,.03,0,.06,.045) if s.k<2 else 0
def lona(s,pts,w,m,n,g=.004):
    V,T=[],[]; k=len(pts)
    for x in(-w/2,w/2): V+=[(x,y,z) for z,y in pts]
    for i in range(k-1): T+=[(i,i+k,i+1),(i+k,i+k+1,i+1)]
    V=np.array(V,float);T=np.array(T); fn=np.cross(V[T[0,1]]-V[T[0,0]],V[T[0,2]]-V[T[0,0]]); T=T if fn[1]>0 else T[:,::-1]; s.pon(n,m,(V,T),60)
@pieza('TOLDO_RECTO','comercio','Toldo de brazos extensibles 2,40 m','fachada')
def _(s):
    s.c('ALUMINIO_BLANCO',2.5,.14,.14,0,0,.08,.03); h=s.h('LONA',(0,.02,.12),giro='escala_z',recorrido=1.4); lona(s,[(.10,.03),(.55,-.08),(1.05,-.22),(1.5,-.36)],2.4,'TELA',h); s.t('ALUMINIO_BLANCO',[(-1.21,-.37,1.51),(1.21,-.37,1.51)],.022,10,n=h)
    t=np.linspace(-1.2,1.2,49); pol=[(x,0) for x in(-1.2,1.2)]+[(x,-.20-.025*abs(np.sin((x+1.2)*np.pi/.2))) for x in t[::-1]]
    s.e('TELA',pol,.004,y=-.375,z=1.525,n=h) if s.k<2 else s.c('TELA',2.4,.2,.004,0,-.475,1.525,n=h)
    for sg in(1,-1): s.t('ALUMINIO_GRIS',[(sg*1.05,-.08,.12),(sg*.62,-.23,.80),(sg*1.0,-.38,1.48)],.016,8,n=h)
@pieza('TOLDO_CAPOTA','comercio','Toldo de capota 1,60 m','fachada')
def _(s):
    a=np.linspace(0,np.pi/2,s.n(9,5,4)); p=[(.75*np.sin(t),.62*np.cos(t)) for t in a]; lona(s,p,1.6,'TELA','PIEZA'); 
    for sg in(1,-1): s.e('TELA',[(0,0)]+p[::-1],.004,x=sg*.80,eje='x'); s.t('GALVANIZADO',[(sg*.79,y,z) for z,y in p],.009,6); s.t('GALVANIZADO',[(sg*.79,0,.0),(sg*.79,0,.75)],.009,6)
    s.t('GALVANIZADO',[(-.79,0,.75),(.79,0,.75)],.009,6); s.c('TELA',1.6,.16,.004,0,-.08,.752)
@pieza('BANDEROLA','señalizacion','Rótulo en banderola, sin texto ni marca','fachada')
def _(s):
    s.t('HIERRO',[(0,.36,0),(0,.36,.70)],.012,8); s.c('HIERRO',.08,.22,.012,0,.30,.006); n=s.h('ROTULO',(0,.36,.40),giro='X',balanceo=4); s.c('ROTULO',.05,.44,.56,0,.08,.40,.012,n=n); s.e('HIERRO',affinity.translate(marco(.60,.48,.02),.40,-.16),.06,eje='x',n=n)
    for z in(.18,.62): s.t('HIERRO',[(0,.36,z),(0,.31,z)],.005,5,n=n)
    s.nodo('ANCLA_ROTULO_I',(.027,.08,.40),'ROTULO',tipo='rotulo',medidas=[.52,.40]); s.nodo('ANCLA_ROTULO_D',(-.027,.08,.40),'ROTULO',tipo='rotulo',medidas=[.52,.40])
    a=np.linspace(np.pi/2,np.pi,s.n(8,4)); s.t('HIERRO',[(0,.36-.22*(1-np.sin(t)),.24+.24*np.cos(t)) for t in a],.006,5) if s.k<2 else 0
@pieza('ROTULO_FRONTAL','señalizacion','Bastidor de rótulo frontal 2,40 m, sin texto ni marca','fachada')
def _(s): s.c('ROTULO',2.4,.46,.07,0,.23,.05,.01); s.e('ALUMINIO_GRIS',marco(2.44,.50,.02),.09,y=-.02,z=.05); s.nodo('ANCLA_ROTULO',(0,.23,.09),'PIEZA',tipo='rotulo',medidas=[2.3,.4]); [ (s.t('HIERRO',[(x,.50,.05),(x,.58,.12),(x,.56,.30)],.008,6),s.l('HIERRO',[(.05,-.05),(.03,.02),(0,.03)],x=x,y=.54,z=.32,seg=14)) for x in(-.8,0,.8)] if s.k<2 else 0
@pieza('FAROL_PARED','iluminacion','Farol de pared','fachada')
def _(s):
    s.c('HIERRO',.10,.30,.015,0,0,.008); s.t('HIERRO',[(0,.08,.01),(0,.14,.18),(0,.13,.34),(0,.06,.40)],.011,8); a=np.linspace(-np.pi/2,np.pi,s.n(12,6)); s.t('HIERRO',[(0,-.02+.06*np.sin(t),.10+.06*np.cos(t)) for t in a],.007,6) if s.k<2 else 0
    y=-.40; s.l('HIERRO',[(.16,.40),(.10,.45),(.03,.48),(.018,.50),(0,.505)],y=y-.04,z=.40,seg=4,rot=(0,45,0),ang=20) ; s.l('HIERRO',[(.05,.0),(.075,.01),(.075,.03),(.05,.03)],y=y,z=.40,seg=4,rot=(0,45,0),ang=20)
    for sx in(1,-1):
        for sz in(1,-1): s.t('HIERRO',[(sx*.05,y+.03,.40+sz*.05),(sx*.10,y+.36,.40+sz*.10)],.006,5)
    s.nodo('LUZ',(0,y+.18,.40),'PIEZA',tipo='luz',temperatura=2700); s.l('LUZ_CALIDA',[(.022,.10),(.03,.16),(.022,.24),(0,.26)],y=y,z=.40,seg=12,n='LUZ')
    V,T=torno([(.068,.03),(.138,.36)],4,'y'); s.pon('PIEZA','CRISTAL',mueve((V,T),(0,y,.40),(0,45,0)),10)
@pieza('BUZONES','portales','Panel de buzones de portal (8)','fachada')
def _(s):
    s.c('ALUMINIO_GRIS',1.16,.68,.03,0,0,.015)
    for i in range(4):
        for j in range(2): x,y=-.42+.28*i,-.16+.32*j; s.c('ALUMINIO_GRIS',.26,.30,.12,x,y,.07,.006 if s.k==0 else 0); (s.c('HUECO',.18,.018,.004,x,y+.10,.131),s.l('GALVANIZADO',[(.009,0),(.009,.006),(0,.006)],x=x+.08,y=y-.02,z=.13,eje='z',seg=10),s.c('ROTULO',.10,.025,.003,x-.04,y-.02,.131)) if s.k<2 else 0
@pieza('PORTERO_AUTOMATICO','portales','Placa de portero automático','fachada')
def _(s):
    s.c('GALVANIZADO',.13,.30,.014,0,0,.007,.004)
    if s.k<2:
        for i in range(5):
            for j in(-1,1): s.l('PLASTICO_NEGRO',[(.009,0),(.009,.005),(0,.006)],x=j*.028,y=-.11+.035*i,z=.014,eje='z',seg=10)
        for i in range(6): s.c('HUECO',.07,.004,.002,0,.085+.008*i,.0145)
@pieza('ARMARIO_CONTADOR','fachada','Armario de contador','fachada')
def _(s): s.c('PLASTICO_BLANCO',.42,.55,.10,0,0,.04,.012); s.c('PLASTICO_BLANCO',.36,.47,.012,0,0,.094,.004); s.c('CRISTAL_OSCURO',.12,.09,.004,0,.12,.101) if s.k<2 else 0; s.l('PLASTICO_NEGRO',[(.012,0),(.012,.006),(0,.006)],x=.14,y=0,z=.10,eje='z',seg=10)
@pieza('CAJA_CABLES','fachada','Caja de derivación con cables, 1 m','fachada',modulo=1.)
def _(s):
    s.c('PLASTICO_BLANCO',.16,.22,.07,0,-.02,.035,.01)
    for i,y in enumerate((.06,.045,.075)): s.t('PLASTICO_NEGRO',[(-.5,y,.012+.006*i),(-.2,y-.008,.014+.006*i),(.2,y-.008,.014+.006*i),(.5,y,.012+.006*i)],.006,5)
    for x in(-.35,.35) if s.k==0 else (): s.c('GALVANIZADO',.012,.06,.03,x,.055,.014)
@pieza('AIRE_ACONDICIONADO','fachada','Unidad exterior de climatización','fachada')
def _(s):
    s.c('PLASTICO_BLANCO',.80,.55,.28,0,.275,.20,.02); s.l('PLASTICO_NEGRO',[(.225,0),(.225,.006),(0,.006)],x=-.12,y=.28,z=.338,eje='z',seg=30)
    for sg in(1,-1): s.c('GALVANIZADO',.035,.035,.40,sg*.30,-.018,.20); s.c('GALVANIZADO',.035,.25,.02,sg*.30,-.12,.01)
    if s.k<2:
        for r in(.06,.11,.16,.21): s.pon('PIEZA','PLASTICO_BLANCO',mueve(toro(r,.004,s.n(24),5,'z'),(-.12,.28,.347)))
        v=s.h('VENTILADOR',(-.12,.28,.342),giro='Z'); [s.c('ALUMINIO_GRIS',.19,.05,.002,-.12+.10*np.cos(t),.28+.10*np.sin(t),.3445,rot=(0,0,np.degrees(t)),n=v) for t in(0,2.094,4.189)]
    s.t('PLASTICO_BLANCO',[(.39,.12,.16),(.45,.12,.12),(.46,.0,.05),(.46,-.4,.03)],.016,8)
@pieza('REJILLA_VENTILACION','fachada','Rejilla de ventilación 30 × 20 cm','fachada')
def _(s):
    s.e('ALUMINIO_BLANCO',affinity.translate(marco(.30,.20,.02),0,-.10),.02,z=.01); s.c('HUECO',.26,.16,.004,0,0,.002)
    for i in range([7,4,0][min(s.k,2)]): s.c('ALUMINIO_BLANCO',.26,.02,.003,0,-.066+.022*i*(7/[7,4,1][min(s.k,2)]),.010,rot=(40,0,0))
@pieza('TENDEDERO','fachada','Tendedero de ventana 1,20 m','fachada')
def _(s):
    for sg in(1,-1): s.t('GALVANIZADO',[(sg*.6,0,0),(sg*.6,0,.55)],.010,8); s.t('GALVANIZADO',[(sg*.6,-.22,0),(sg*.6,0,.42)],.007,6)
    for i in range(5): s.t('PLASTICO_VERDE',[(-.6,.006,.13+.10*i),(0,-.012,.13+.10*i),(.6,.006,.13+.10*i)],.0025,4)
# ===== PLANTAS =====
def planta(s,c,R,n,al,flor=True,sem=1,node='PIEZA'):
    g=np.random.default_rng(sem); V=[];T=[];VF=[];TF=[]; n=int(n*[1,.45,.18][min(s.k,2)]); e=[1,1.45,2.2][min(s.k,2)]
    for i in range(n):
        a=g.uniform(0,2*np.pi); r=np.sqrt(g.uniform())*1; p=np.array([r*np.cos(a)*R[0],al*g.uniform(.25,1)*(1-.35*r*r),r*np.sin(a)*R[1]]); L=g.uniform(.05,.09)*e; d=np.array([np.cos(a),g.uniform(-.1,.9),np.sin(a)]); d/=np.linalg.norm(d); u=np.cross(d,[0,1,0]); u/=np.linalg.norm(u); w=L*.36; k=len(V); V+=[p,p+d*L*.5+u*w,p+d*L-[0,L*.18,0],p+d*L*.5-u*w]; T+=[(k,k+1,k+2),(k,k+2,k+3)]
    s.pon(node,'HOJA',mueve((np.array(V),np.array(T)),c),20)
    if flor:
        for i in range(max(n//9,3)):
            a=g.uniform(0,2*np.pi); r=np.sqrt(g.uniform()); p=np.array([r*np.cos(a)*R[0],al*(1.02-.35*r*r)+.01,r*np.sin(a)*R[1]]); q=.022*e; k=len(VF)
            for j in range(5): t=j*1.2566; VF+=[p,p+[q*np.cos(t),.008,q*np.sin(t)],p+[q*np.cos(t+1.0),.008,q*np.sin(t+1.0)]]; TF+=[(k+3*j,k+3*j+2,k+3*j+1)]
        s.pon(node,'FLOR',mueve((np.array(VF),np.array(TF)),c),20)
@pieza('JARDINERA_BALCON','jardineras','Jardinera de balcón con geranios, 80 cm','fachada')
def _(s): s.e('CERAMICA',[(.01,0),(.17,0),(.20,.17),(.215,.17),(.215,.20),(-.0,.20),(-.0,.17)],.80,eje='x'); s.c('TIERRA',.76,.01,.17,0,.201,.105); planta(s,(0,.20,.11),(.38,.10),420,.20)
@pieza('MACETA_GRANDE','jardineras','Macetón con arbusto','suelo')
def _(s): s.l('CERAMICA',[(0,0),(.20,0),(.215,.02),(.29,.42),(.32,.43),(.32,.50),(.29,.50),(.28,.45),(0,.45)],seg=32); s.l('TIERRA',[(.28,.455),(0,.46)],seg=16); planta(s,(0,.44,0),(.34,.34),620,.62,False,3)
@pieza('JARDINERA_GRANITO','jardineras','Jardinera de granito 1,20 m','suelo')
def _(s): s.e('GRANITO',box(-.25,-.6,.25,.6).difference(box(-.18,-.53,.18,.53)),.50,y=.25,eje='y') if 0 else (s.e('GRANITO',box(-.25,-.6,.25,.6).difference(box(-.18,-.53,.18,.53)),.5,y=.25,eje='y')); s.c('TIERRA',1.06,.02,.36,0,.44,0); planta(s,(0,.44,0),(.52,.19),700,.30,True,5)
# ===== TERRAZA =====
@pieza('MESA_TERRAZA','terrazas','Mesa de terraza Ø 60 cm','suelo')
def _(s):
    s.l('ALUMINIO_GRIS',[(0,.725),(.29,.725),(.30,.733),(.30,.742),(.29,.75),(0,.75)],seg=36); s.l('ALUMINIO_GRIS',[(.022,.03),(.022,.725)],seg=12)
    for i in range(4): t=i*np.pi/2+.785; s.t('ALUMINIO_GRIS',[(.02*np.cos(t),.09,.02*np.sin(t)),(.16*np.cos(t),.05,.16*np.sin(t)),(.27*np.cos(t),.012,.27*np.sin(t))],.013,8)
@pieza('SILLA_TERRAZA','terrazas','Silla de terraza apilable','suelo')
def _(s):
    for sg in(1,-1): x=sg*.22; s.t('ALUMINIO_GRIS',[(x,.0,.22),(x,.44,.20),(x,.65,.17),(x*1.03,.665,.05),(x,.655,-.18)],.0115,8); s.t('ALUMINIO_GRIS',[(x,.0,-.27),(x,.44,-.20),(x*.98,.86,-.29)],.0115,8)
    s.t('ALUMINIO_GRIS',[(-.215,.86,-.29),(0,.885,-.295),(.215,.86,-.29)],.0115,8); s.c('MIMBRE',.42,.022,.42,0,.445,.0,.008); s.c('MIMBRE',.41,.34,.016,0,.68,-.248,.006,rot=(-12,0,0)); s.nodo('ANCLA_ASIENTO',(0,.46,.0),'PIEZA',tipo='asiento')
@pieza('SOMBRILLA','terrazas','Sombrilla de terraza de 2,5 m','suelo')
def _(s):
    s.c('HORMIGON',.50,.07,.50,0,.035,0,.012); s.l('ALUMINIO_GRIS',[(.024,.07),(.024,2.55)],seg=12); h=s.h('LONA',(0,2.5,0),giro='pliega'); R=1.25; n=8; V=[(0,2.62,0)]; T=[]
    for i in range(n): t=i*2*np.pi/n; V+=[(R*np.cos(t),2.18,R*np.sin(t)),(R*np.cos(t),2.02,R*np.sin(t))]
    for i in range(n): a,b=1+2*i,1+2*((i+1)%n); T+=[(0,b,a),(a,b,a+1),(b,b+1,a+1)]
    s.pon(h,'TELA_CRUDA',(np.array(V,float),np.array(T)),10)
    if s.k<2: [s.t('ALUMINIO_GRIS',[(0,2.59,0),(R*.98*np.cos(i*np.pi/4),2.17,R*.98*np.sin(i*np.pi/4))],.007,5,n=h) for i in range(8)]
@pieza('PIZARRA_MENU','terrazas','Pizarra de caballete, sin texto','suelo')
def _(s):
    for sg in(1,-1): s.e('MADERA_CLARA',affinity.translate(marco(.60,1.0,.045),0,0),.025,z=0,rot=(sg*-12,0,0)) if 0 else s.pon('PIEZA','MADERA_CLARA',mueve(mueve(extr(marco(.60,1.0,.045),.025),(0,-1.0,0)),(0,.985,sg*.012),(sg*-12,0,0))); s.pon('PIEZA','PIZARRA',mueve(mueve(caja(.52,.90,.008),(0,-.5,0)),(0,.985,sg*.012),(sg*-12,0,0)))
    s.nodo('ANCLA_CARTEL',(0,.52,.125),'PIEZA',tipo='cartel',medidas=[.48,.8])
@pieza('BARRIL_MESA','terrazas','Barril alto de terraza','suelo')
def _(s):
    s.l('MADERA_CLARA',[(0,0),(.25,0),(.29,.18),(.315,.45),(.29,.72),(.25,.90),(.235,.90),(.23,.88),(0,.88)],seg=30); [s.l('HIERRO',[(r,y-.022),(r+.006,y-.02),(r+.007,y+.02),(r-.001,y+.022)],seg=30) for y,r in((.10,.274),(.29,.303),(.61,.303),(.80,.274))]; s.l('MADERA_CLARA',[(0,.90),(.34,.90),(.35,.91),(.35,.93),(.34,.94),(0,.94)],seg=30)
@pieza('MAMPARA_TERRAZA','terrazas','Mampara cortavientos 1,50 m','suelo',modulo=1.5)
def _(s): s.c('ALUMINIO_GRIS',1.5,.50,.05,0,.32,0,.008); s.c('CRISTAL',1.42,.88,.010,0,1.02,0); [s.c('ALUMINIO_GRIS',.05,1.50,.06,x,.75,0) for x in(-.725,.725)]; s.c('ALUMINIO_GRIS',1.5,.04,.06,0,1.48,0); [s.c('ALUMINIO_GRIS',.10,.05,.45,x,.03,0,.01) for x in(-.55,.55)]
# ===== SUPERMERCADO SIN MARCA =====
@pieza('CARRO_COMPRA','supermercado','Carro de la compra','suelo')
def _(s):
    B=[(-.21,.52,.40),(.21,.52,.40),(.25,.50,-.38),(-.25,.50,-.38)]; U=[(-.23,.92,.46),(.23,.92,.46),(.29,.98,-.42),(-.29,.98,-.42)]; B,U=np.array(B),np.array(U)
    for Q in(B,U): [s.t('GALVANIZADO',[Q[i],Q[(i+1)%4]],.006,6) for i in range(4)]
    n=[11,6,0][min(s.k,2)]
    for i in range(4):
        a,b,c,d=B[i],B[(i+1)%4],U[i],U[(i+1)%4]
        if n==0: V=np.array([a,b,d,c]); s.pon('PIEZA','GALVANIZADO',(np.vstack([V,V]),np.array([[0,1,2],[0,2,3],[6,5,4],[7,6,4]]))); continue
        for j in range(n+1): t=j/n; s.t('GALVANIZADO',[a+(b-a)*t,c+(d-c)*t],.0028,4)
        for j in(1,2,3): t=j/4; s.t('GALVANIZADO',[a+(c-a)*t,b+(d-b)*t],.0035,4)
    for j in range(n+1) if n else (): t=j/n; s.t('GALVANIZADO',[B[0]+(B[1]-B[0])*t,B[3]+(B[2]-B[3])*t],.0028,4)
    for sg in(1,-1):
        s.t('GALVANIZADO',[(sg*.27,1.0,-.46),(sg*.25,.55,-.36),(sg*.24,.20,-.36),(sg*.19,.16,.40)],.011,8); w=.04
        for z,x in((.36,.19),(-.34,.24)): s.l('PLASTICO_NEGRO',[(0,-.014),(.052,-.014),(.06,-.008),(.06,.008),(.052,.014),(0,.014)],x=sg*x,y=.06,z=z,eje='x',seg=18); s.c('GALVANIZADO',.036,.09,.03,sg*x,.115,z)
    s.t('PLASTICO_ROJO',[(-.28,1.0,-.47),(.28,1.0,-.47)],.016,12); s.nodo('ANCLA_MANOS',(0,1.0,-.47),'PIEZA',tipo='mano')
@pieza('CESTA_COMPRA','supermercado','Cesta de la compra','suelo')
def _(s):
    for (x,z,a,c) in((0,.14,.40,.012),(0,-.14,.40,.012)): s.c('PLASTICO_ROJO',a,.21,c,x,.11,z,.004)
    for sg in(1,-1): s.c('PLASTICO_ROJO',.012,.21,.28,sg*.20,.11,0,.004)
    s.c('PLASTICO_ROJO',.40,.01,.28,0,.008,0); s.e('PLASTICO_ROJO',box(-.16,-.225,.16,.225).difference(box(-.14,-.195,.14,.195)),.018,y=.218,eje='y'); [s.t('PLASTICO_NEGRO',[(-.15,.22,z),(-.13,.36,z*.3),(.13,.36,z*.3),(.15,.22,z)],.006,6) for z in(.14,-.14)]
@pieza('EXPOSITOR_FRUTA','supermercado','Expositor de fruta de tres cajas','suelo')
def _(s):
    s.e('MADERA_CLARA',[(-.40,0),(.40,0),(.40,.55),(-.40,.92)],.03,x=-.83,eje='x'); s.e('MADERA_CLARA',[(-.40,0),(.40,0),(.40,.55),(-.40,.92)],.03,x=.83,eje='x'); g=np.random.default_rng(2); R=rot(24.8)
    for i,m in enumerate(('FRUTA_ROJA','FRUTA_VERDE','FRUTA_NARANJA')):
        x=-.55+.55*i; c=np.array([x,.735,0]); s.pon('PIEZA','MADERA',mueve(caja(.52,.02,.84),c,(24.8,0,0))); [s.pon('PIEZA','MADERA',mueve(caja(*d),c+R@np.array(o),(24.8,0,0))) for d,o in(((.52,.12,.015),(0,.06,.41)),((.52,.12,.015),(0,.06,-.41)),((.015,.12,.84),(.253,.06,0)),((.015,.12,.84),(-.253,.06,0)))]
        nx,nz=[(6,9),(4,6),(0,0)][min(s.k,2)]
        for a in range(nx):
            for b in range(nz): p=np.array([-.205+.41*a/(nx-1)+g.uniform(-.008,.008),.085+g.uniform(0,.02),-.365+.73*b/(nz-1)]); s.pon('PIEZA',m,mueve(torno([(0,-.042),(.03,-.03),(.044,0),(.032,.032),(0,.038)],8 if s.k==0 else 6),c+R@p),70)
        if nx==0: s.pon('PIEZA',m,mueve(caja(.49,.05,.80),c+R@np.array([0,.09,0]),(24.8,0,0)))
@pieza('ESTANTERIA_SUPER','supermercado','Góndola de supermercado de 1 m','suelo',modulo=1.)
def _(s):
    s.c('ALUMINIO_BLANCO',1.,1.9,.03,0,.95,-.22); s.c('ALUMINIO_BLANCO',1.,.14,.46,0,.07,.0)
    for i,(y,d) in enumerate(((.16,.46),(.55,.38),(.92,.38),(1.29,.38),(1.62,.38))): s.c('ALUMINIO_BLANCO',.99,.025,d,0,y,-.21+d/2); s.c('PLASTICO_ROJO',.99,.035,.006,0,y,-.21+d+.003); s.nodo(f'ANCLA_BALDA_{i+1}',(0,y+.013,-.21+d/2),'PIEZA',tipo='producto',medidas=[.95,.30,round(d-.03,2)])
@pieza('CAJA_COBRO','supermercado','Mueble de caja con cinta','suelo')
def _(s):
    s.c('ALUMINIO_GRIS',.60,.78,2.1,0,.39,0,.02); s.c('ALUMINIO_BLANCO',.66,.05,2.16,0,.805,0,.012); c=s.h('CINTA',(0,.835,.45),giro='desplaza_z'); s.c('PLASTICO_NEGRO',.42,.012,1.05,0,.836,.45,n=c); s.c('CRISTAL_OSCURO',.26,.006,.26,0,.834,-.27); s.t('GALVANIZADO',[(-.26,.83,-.55),(-.26,1.25,-.55)],.016,8); s.c('PLASTICO_NEGRO',.30,.22,.03,-.26,1.33,-.55,.01,rot=(0,90,0)); s.c('PLASTICO_NEGRO',.09,.05,.18,.20,.86,-.62,.012); s.nodo('ANCLA_CAJERO',(-.62,0,-.45),'PIEZA',tipo='pie'); s.nodo('ANCLA_CLIENTE',(.75,0,-.3),'PIEZA',tipo='pie')
@pieza('PUERTA_AUTOMATICA','supermercado','Puerta corredera automática 3,20 × 2,50 m','fachada')
def _(s):
    s.c('ALUMINIO_GRIS',3.2,.22,.18,0,2.39,0); [s.c('ALUMINIO_GRIS',.06,2.28,.10,x,1.14,0) for x in(-1.57,1.57)]
    for sg in(1,-1):
        s.e('ALUMINIO_GRIS',affinity.translate(marco(.76,2.26,.045),sg*1.16,.01),.04,z=-.03); s.c('CRISTAL',.67,2.17,.01,sg*1.16,1.14,-.03); h=s.h('HOJA_'+('I' if sg>0 else 'D'),(sg*.4,1.14,.03),giro='traslacion',desliza=[sg*.74,0,0]); s.e('ALUMINIO_GRIS',affinity.translate(marco(.80,2.26,.045),sg*.40,.01),.04,z=.03,n=h); s.c('CRISTAL',.71,2.17,.01,sg*.40,1.14,.03,n=h)
    s.c('PLASTICO_NEGRO',.24,.06,.06,0,2.44,.11,.015)
# ===== ESTACIÓN =====
@pieza('BANCADA_ESTACION','estacion','Bancada de espera de cuatro plazas','suelo')
def _(s):
    s.c('ALUMINIO_GRIS',2.2,.05,.08,0,.34,0)
    for x in(-.85,.85): s.c('ALUMINIO_GRIS',.06,.32,.06,x,.17,0); s.c('ALUMINIO_GRIS',.07,.03,.56,x,.015,0,.008)
    for i in range(4): x=-.825+.55*i; s.pon('PIEZA','GALVANIZADO',mueve(caja(.48,.02,.44,.008 if s.k<2 else 0,1),(x,.42,.03),(-5,0,0))); s.pon('PIEZA','GALVANIZADO',mueve(caja(.48,.44,.02,.008 if s.k<2 else 0,1),(x,.65,-.225),(-14,0,0))); s.c('ALUMINIO_GRIS',.05,.08,.10,x,.385,0); s.nodo(f'ANCLA_ASIENTO_{i+1}',(x,.44,.02),'PIEZA',tipo='asiento')
@pieza('PANEL_HORARIOS','estacion','Panel de información de andén, sin texto','suelo')
def _(s): [s.c('ALUMINIO_GRIS',.07,2.6,.07,x,1.3,0) for x in(-.72,.72)]; s.c('PLASTICO_NEGRO',1.5,.80,.12,0,2.15,0,.02); s.c('PIZARRA',1.40,.70,.006,0,2.15,.062); s.c('ROTULO',1.3,.90,.03,0,1.15,.0); s.nodo('ANCLA_PANTALLA',(0,2.15,.068),'PIEZA',tipo='pantalla',medidas=[1.36,.66]); s.nodo('ANCLA_CARTEL',(0,1.15,.02),'PIEZA',tipo='cartel',medidas=[1.2,.84])
@pieza('POSTE_DARSENA','estacion','Poste de dársena, sin número','suelo')
def _(s): s.l('ALUMINIO_GRIS',[(.10,0),(.10,.012),(.045,.02),(.045,2.7),(0,2.71)],seg=18); s.c('ROTULO',.42,.42,.05,.0,2.42,.06,.02); s.nodo('ANCLA_NUMERO',(0,2.42,.087),'PIEZA',tipo='rotulo',medidas=[.34,.34])
@pieza('TOPE_DARSENA','estacion','Tope de aparcamiento de autobús, 1,80 m','suelo')
def _(s): s.e('HORMIGON',[(-.10,0),(.10,0),(.06,.14),(-.06,.14)],1.8,eje='x'); [s.e('PINTURA_AMARILLA',[(-.102,0),(.102,0),(.061,.1415),(-.061,.1415)],.18,x=x,eje='x') for x in(-.7,-.35,0,.35,.7)] if s.k<2 else 0
MATS['PINTURA_AMARILLA']=dict(color='#cfa324',rug=.7)
def genera(sal,niv=(0,1,2)):
    os.makedirs(sal,exist_ok=True); R={}
    for id,d in KIT.items():
        R[id]=dict(nombre=d['nombre'],zona=d['zona'],apoyo=d['apoyo'],modulo=d.get('modulo'),lod=[])
        for k in niv:
            p=K(k); d['f'](p); g,tri=p.glb({},dict(id='MM-URB-'+id,lod=k,unidad='m',frente='+Z')); f=f'MM-URB-{id}_LOD{k}.glb'; b=g.guarda(f'{sal}/{f}'); R[id]['lod'].append(dict(archivo=f,tri=int(tri),kb=round(b/1024,1),prims=sum(len(m['primitives']) for m in g.j['meshes'])))
            if k==0: V=np.vstack([a for n in p.g for l in p.g[n].values() for a,_,_ in l]); R[id]['medidas']=np.round(np.ptp(V,axis=0),3).tolist(); R[id]['min']=np.round(V.min(0),3).tolist(); R[id]['nodos']=[n for n in p.orden]; R[id]['materiales']=sorted({m for n in p.g for m in p.g[n]})
    return R
if __name__=='__main__':
    R=genera('/home/claude/mm/ng/urbano/glb'); json.dump(R,open('/home/claude/mm/ng/urbano/kit.json','w'),ensure_ascii=False,indent=1); print(len(R),'piezas; triángulos LOD0:',sum(r['lod'][0]['tri'] for r in R.values())); print(sorted([(r['lod'][0]['tri'],r['lod'][1]['tri'],r['lod'][2]['tri'],k) for k,r in R.items()])[::-1][:12])
