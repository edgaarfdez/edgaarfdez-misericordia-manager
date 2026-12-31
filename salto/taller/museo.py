# Museo de la Cofradía: primera propuesta interior (FICTICIA, pendiente de aprobación) dentro de las dos naves contiguas a la vivienda.
# Envolvente: «talleres» (19,26 m de frente) y «naveBlanca» (9,15 m) de mise41/edificios41.js. X: a lo largo de la fachada, Y: hacia el fondo.
# No contiene patrimonio: las piezas se montan en el juego (museo46). La maqueta sale de city.json. La versión anterior del generador está en el commit f9cc0c4.
from casco import *
import json,os
ANCHO,FONDO,ALTO=28.4,26.6,6.
GRAF=(.10,.105,.11);TOPO=(.40,.37,.33);BURD=(.30,.075,.085);HUESO=(.93,.90,.84)
def peana(m,x,y,w,d,h,g=0,rot=None,luz=True,zl=4.6):
    o=m.o;o.pon('blanco',en(caja(w-.12,d-.12,.07,.003,1),x,y,0,g),(.05,.05,.05));o.pon('piedra' if min(w,d)>1.6 else 'granito',en(caja(w,d,h-.07,.012,1).mueve(0,0,.07),x,y,0,g),(1.08,1.06,1.02));o.pon('bombilla',en(junta([caja(w-.16,.012,.012,.002,1).mueve(0,q*(d/2-.075),.045) for q in(-1,1)]),x,y,0,g),lm=False);m.huella(x,y,g,w,d,h)
    if rot is not None:o.rotulos.append(dict(texto=rot,x=round(x,3),y=round(y,3),z=h,g=g,w=w,d=d))
    if luz:
        for sx in((-w*.3,w*.3) if w>1.6 else (0,)):
            a=np.radians(g);px,py=x+sx*np.cos(a)+1.7*np.sin(a),y+sx*np.sin(a)-1.7*np.cos(a);carril(m,px,py,zl,(x+sx*np.cos(a),y+sx*np.sin(a),h+.5),46)
def carril(m,x,y,z,mira,w=40,ang=38):
    v=np.subtract(mira,(x,y,z));v=v/np.linalg.norm(v);p=np.array([x,y,z-.10]);m.o.pon('metal',tubo([(x,y,z),(x,y,z-.10)],.008,6),NEG);m.o.pon('metal',tubo([p-v*.05,p+v*.13],.038,14),NEG);b=p+v*.132;u=np.cross(v,[0,0,1]);u/=np.linalg.norm(u);t=np.cross(u,v);k=np.linspace(0,2*np.pi,13)[:-1];q=[b+.032*(np.cos(a)*u+np.sin(a)*t) for a in k];m.o.pon('bombilla',P(np.vstack([b[None],q]),np.tile(v,(13,1)),[[0,1+(i+1)%12,1+i] for i in range(12)]),lm=False);m.o.luz(*(p+v*.16),w*2.3,3700,.03,'S',ang=ang,mira=tuple(float(c) for c in mira))
def vitrina(m,x,y,g,w=1.2,d=.6,h=2.15,base=.85,rot='Orfebrería · espacio reservado',estantes=2):
    o=m.o;o.pon('nogal',en(caja(w,d,base,.006,1),x,y,0,g),(.85,.82,.80));o.pon('terciopelo',en(caja(w-.05,d-.05,.02,.004,1).mueve(0,0,base),x,y,0,g),BURD);o.pon('metal',en(caja(w,d,.09,.004,1).mueve(0,0,h-.09),x,y,0,g),NEG)
    for a in(-1,1):
        for b in(-1,1):o.pon('metal',en(caja(.014,.014,h-base-.09,.002,1).mueve(a*(w/2-.007),b*(d/2-.007),base),x,y,0,g),NEG)
    for b in(-1,1):o.pon('cristal',en(caja(w-.02,.006,h-base-.09,.001,1).mueve(0,b*(d/2-.004),base),x,y,0,g),lm=False)
    for a in(-1,1):o.pon('cristal',en(caja(.006,d-.02,h-base-.09,.001,1).mueve(a*(w/2-.004),0,base),x,y,0,g),lm=False)
    for i in range(estantes):
        z=base+.02+(h-base-.1)*(i+1)/(estantes+1);o.pon('cristal',en(caja(w-.05,d-.12,.008,.002,1).mueve(0,0,z),x,y,0,g),lm=False)
        for q in(-.25,.25):o.pon('terciopelo',en(caja(.20,.20,.05,.004,1).mueve(q*w,0,z+.009),x,y,0,g),BURD)
    for q in(-.25,.25):o.pon('terciopelo',en(caja(.24,.24,.10,.004,1).mueve(q*w,0,base+.02),x,y,0,g),BURD)
    o.pon('bombilla',en(caja(w-.12,.03,.006,.002,1).mueve(0,-d/2+.06,h-.094),x,y,0,g),lm=False);a=np.radians(g);o.luz(x+(d/2-.06)*np.sin(a),y-(d/2-.06)*np.cos(a),h-.11,24*w,4000,.05,'A',lx=w-.12,ly=.03,g=g);m.huella(x,y,g,w,d,h);o.rotulos.append(dict(texto=rot,x=round(x,3),y=round(y,3),z=base-.14,g=g,w=w,d=d,frente=True))
def maniqui(m,x,y,g,rot=None):
    o=m.o;o.pon('nogal',en(cil(.22,.05,28),x,y,0,g));o.pon('laton',tubo([(x,y,.05),(x,y,.95)],.012,8));o.pon('lino',en(torno([(.0,.90),(.13,.92),(.165,1.0),(.135,1.17),(.165,1.36),(.175,1.44),(.12,1.52),(.05,1.555),(.048,1.62),(0,1.64)],26),x,y,0,g),HUESO);o.pon('nogal',en(cil(.045,.03,16).mueve(0,0,1.635),x,y,0,g));m.huella(x,y,g,.45,.45,1.6)
def panel(m,x,y,z,g,w,h,texto,sub='',claro=False):
    m.o.pon('metal',en(caja(w,.03,h,.004,1).mueve(0,-.03,-h/2),x,y,z,g),(.86,.83,.77) if claro else (.09,.095,.10));m.o.rotulos.append(dict(texto=texto,sub=sub,x=round(x,3),y=round(y,3),z=z,g=g,w=w,h=h,panel=True,claro=claro))
def banco(m,x,y,g,w=1.8):
    m.o.pon('nogal',en(caja(w,.46,.07,.010,2).mueve(0,0,.38),x,y,0,g))
    for q in(-1,1):m.o.pon('metal',en(caja(.05,.38,.38,.003,1).mueve(q*(w/2-.22),0,0),x,y,0,g),NEG)
    m.huella(x,y,g,w,.42,.45);a=np.radians(g)
    for q in(-.45,.45):m.o.sitio('banco',x+q*np.cos(a),y+q*np.sin(a),g,alto=.45)
def maqueta(m,x,y,w=3.3,d=2.5):
    """Viveiro a escala 1:330 aprox., con las huellas y alturas que usa el juego (Catastro y OpenStreetMap)."""
    o=m.o;c=json.load(open(os.path.join(os.path.dirname(__file__),'../../city.json')));x0,x1,z0,z1=-330,330,-40,820;k=min(w/(z1-z0),d/(x1-x0));t=lambda X,Z:(x+(Z-(z0+z1)/2)*k,y+(X-(x0+x1)/2)*k)
    o.pon('nogal',caja(w+.16,d+.16,.80,.01,2).mueve(x,y,0),(.8,.78,.76));o.pon('cemento',caja(w+.02,d+.02,.02,.003,1).mueve(x,y,.80),(1.35,1.33,1.28));m.huella(x,y,0,w+.16,d+.16,.9);zb=.822
    sea=c.get('sea');n=0
    for b in c['buildings']:
        p,cx,cz,h=b[1],b[2],b[3],b[4]
        if not(x0+8<cx<x1-8 and z0+8<cz<z1-8) or len(p)<3:continue
        q=[t(*v) for v in p]
        try:
            A=sum(q[i][0]*q[(i+1)%len(q)][1]-q[(i+1)%len(q)][0]*q[i][1] for i in range(len(q)));
            if A<0:q=q[::-1]
            esc=b[0] in('204520318','204520320');T=(.80,.62,.30) if esc else HUESO;H_=h*k*1.25;l=[]
            for i in range(len(q)):
                a,e=np.array(q[i]),np.array(q[(i+1)%len(q)]);v=(e-a)/max(np.linalg.norm(e-a),1e-9);l.append(P([[*a,zb],[*e,zb],[*e,zb+H_],[*a,zb+H_]],np.tile([v[1],-v[0],0],(4,1)),[[0,1,2],[0,2,3]]))
            from shapely.geometry import Polygon
            from shapely import constrained_delaunay_triangles as cdt
            for g_ in cdt(Polygon(q)).geoms:
                r=np.array(g_.exterior.coords)[:3]
                if (r[1]-r[0])[0]*(r[2]-r[0])[1]-(r[1]-r[0])[1]*(r[2]-r[0])[0]<0:r=r[::-1]
                l.append(P(np.c_[r,np.full(3,zb+H_)],np.tile([0,0,1.],(3,1)),[[0,1,2]]))
            o.pon('blanco',junta(l),T);n+=1
        except Exception as e:fallos=repr(e)
    for r in c['roads']:
        q=[t(*v) for v in r[3]];w_=max(.006,float(r[1] if isinstance(r[1],(int,float)) else 6)*k*.5) if False else .010
        for a,b in zip(q,q[1:]):
            a,b=np.array(a),np.array(b);L=np.linalg.norm(b-a)
            if L<1e-4 or not all(abs(v[0]-x)<w/2-.02 and abs(v[1]-y)<d/2-.02 for v in(a,b)):continue
            v=(b-a)/L;u=np.array([-v[1],v[0]])*w_/2;o.pon('blanco',P([[*(a-u),zb-.0005],[*(b-u),zb-.0005],[*(b+u),zb-.0005],[*(a+u),zb-.0005]],np.tile([0,0,1.],(4,1)),[[0,1,2],[0,2,3]]),(.42,.40,.37))
    o.pon('cristal',junta([caja(w+.14,.008,.32,.001,1).mueve(x,y+q*(d/2+.07),.80) for q in(-1,1)]+[caja(.008,d+.14,.32,.001,1).mueve(x+q*(w/2+.07),y,.80) for q in(-1,1)]),lm=False);print("maqueta",n,"edificios",locals().get("fallos"));soporte(o,'placa','maqueta',x,y,.62,0,.92,.15,d=d+.18)
# ---------------------------------------------------------------- 0.47 · Museo al detalle
# Misma envolvente, mismos pasos y mismas coordenadas de cada pieza. Cambian acabados, techos, luz, expositores, barreras y señalización.
# Los textos no van aquí: cada soporte lleva una clave y el juego escribe el contenido (museo46/textos47.mjs).
GRAFITO=(.205,.20,.195);PIEDRA_C=(.80,.775,.73);PETROL=(.105,.155,.17);GREIGE=(.30,.285,.265);MICRO=(.86,.83,.79);NEGRO=(.055,.055,.06);VINO=(.27,.055,.07);NOCHE=(.055,.105,.125)
def soporte(o,tipo,clave,x,y,z,g,w,h,**k):o.rotulos.append(dict(tipo=tipo,clave=clave,x=round(x,3),y=round(y,3),z=round(z,3),g=g,w=w,h=h,**k))
def atril(m,x,y,g,clave,w=.62):
    """Cartela de pie: columna de acero, placa inclinada 35° a la altura de lectura (0,95 m)."""
    o=m.o;o.pon('metal',en(caja(.30,.24,.012,.004,1),x,y,0,g),NEGRO);o.pon('metal',en(caja(.07,.022,.90,.004,1),x,y+0,.012,g),NEGRO);o.pon('metal',en(caja(w+.02,.40,.016,.004,1).mueve(0,0,0,rx=35).mueve(0,-.03,.91),x,y,0,g),NEGRO);m.huella(x,y,g,.30,.30,1.0);soporte(o,'atril',clave,x,y,.91,g,w,.38)
def barrera(m,pts,h=.42):
    """Barrera de museo: pies de acero y dos cables tensos. Baja: no tapa la pieza y frena el paso."""
    o=m.o
    for i,(a,b) in enumerate(zip(pts,pts[1:])):
        a,b=np.array(a,float),np.array(b,float);L=np.linalg.norm(b-a);n=max(1,int(round(L/1.65)));q=[a+(b-a)*k/n for k in range(n+1)]
        for k in q[0 if i==0 else 1:]:o.pon('metal',junta([cil(.085,.010,22).mueve(*k,0),cil(.0115,h,10).mueve(*k,.008),cil(.016,.022,12).mueve(*k,h-.006)]),NEGRO)
        for z in(h-.035,h*.52):o.pon('metal',tubo([(*a,z),(*b,z)],.0032,5,tapa=False),(.42,.42,.43))
        o.tope(min(a[0],b[0])-.05,min(a[1],b[1])-.05,max(a[0],b[0])+.05,max(a[1],b[1])+.05,.45)
def rail(m,p,q,z):
    o=m.o;p,q=np.array(p,float),np.array(q,float);c=(p+q)/2;d=np.abs(q-p);o.pon('metal',caja(max(.036,d[0]),max(.036,d[1]),.034,.003,1).mueve(*c,z-.034),NEGRO)
    for k in(.12,.5,.88):r=p+(q-p)*k;o.pon('metal',cil(.004,.33,6).mueve(*r,z),NEGRO)
def proyector(m,x,y,z,mira,w=40,ang=30,k=3500):
    """Proyector de carril con visera: cuerpo cilíndrico, horquilla y lente."""
    o=m.o;v=np.subtract(mira,(x,y,z-.13)).astype(float);v/=np.linalg.norm(v);p=np.array([x,y,z-.13]);o.pon('metal',caja(.12,.035,.045,.003,1).mueve(x,y,z-.075),NEGRO);o.pon('metal',tubo([p-v*.07,p+v*.10],.046,16),NEGRO);o.pon('metal',tubo([p+v*.10,p+v*.135],.050,16,tapa=False),NEGRO);u=np.cross(v,[0,0,1]);u/=max(np.linalg.norm(u),1e-6);t=np.cross(u,v);b=p+v*.102;a=np.linspace(0,2*np.pi,15)[:-1];q=[b+.040*(np.cos(c)*u+np.sin(c)*t) for c in a];o.pon('bombilla',P(np.vstack([b[None],q]),np.tile(v,(15,1)),[[0,1+(i+1)%14,1+i] for i in range(14)]),lm=False);o.luz(*(p+v*.15),w*2.3,k,.035,'S',ang=ang,mira=tuple(float(c) for c in mira))
def bano(m,x0,x1,y,z,n,w=30,k=3500,d=.05,ly=.05):m.o.luz((x0+x1)/2,y,z,w,k,.05,'A',lx=abs(x1-x0),ly=ly)
def tarima(m,x,y,w,d,h,mat='cemento',t=MICRO,filete=True):
    """Tarima con rehundido en la base y línea de luz: parece despegada del suelo."""
    o=m.o;o.pon('metal',caja(w-.16,d-.16,.06,.003,1).mueve(x,y,0),NEGRO);o.pon(mat,caja(w,d,h-.06,.008,2).mueve(x,y,.06),t)
    o.pon('bombilla',junta([caja(w-.22,.010,.012,.002,1).mueve(x,y+q*(d/2-.10),.045) for q in(-1,1)]+[caja(.010,d-.22,.012,.002,1).mueve(x+q*(w/2-.10),y,.045) for q in(-1,1)]),lm=False);o.luz(x,y-d/2+.04,.035,5*w,3000,.02,'A',lx=w-.2,ly=.02);o.luz(x,y+d/2-.04,.035,5*w,3000,.02,'A',lx=w-.2,ly=.02)
    if filete:
        for q in(-1,1):o.pon('laton',caja(w+.004,.004,.012,.001,1).mueve(x,y+q*d/2,h-.045));o.pon('laton',caja(.004,d+.004,.012,.001,1).mueve(x+q*w/2,y,h-.045))
    m.huella(x,y,0,w,d,h)
def pano(m,x,y,g,w,h,z0,color,mat='lino',laton=True):
    """Fondo entelado sobre bastidor, separado 4 cm de la pared, con perfil de latón."""
    o=m.o;K=lambda p,mt,*t:o.pon(mt,en(p,x,y,0,g),*t);K(caja(w,.04,h,.004,1).mueve(0,-.055,z0),mat,color);K(caja(w-.12,.035,h-.12,.003,1).mueve(0,-.018,z0+.06),'metal',NEGRO)
    if laton:
        for q in(-1,1):K(caja(.014,.052,h+.004,.002,1).mueve(q*(w/2+.007),-.055,z0),'laton')
def urna(m,x,y,g=0,w=.9,d=.9,h=2.12,base=.85,clave=None,cojin_=None):
    """Urna: pedestal lacado, campana de vidrio de una pieza sin montantes y luz en la tapa."""
    o=m.o;K=lambda p,mt,*t,**k:o.pon(mt,en(p,x,y,0,g),*t,**k);K(caja(w-.10,d-.10,.05,.003,1),'metal',NEGRO);K(caja(w,d,base-.05,.006,2).mueve(0,0,.05),'cemento',(.30,.30,.31));K(caja(w+.012,d+.012,.018,.003,1).mueve(0,0,base-.018),'laton');K(caja(w-.05,d-.05,.02,.004,1).mueve(0,0,base),'terciopelo',(.10,.10,.11))
    H=h-base-.05
    for q in(-1,1):K(caja(w-.012,.008,H,.001,1).mueve(0,q*(d/2-.006),base+.02),'cristal',lm=False);K(caja(.008,d-.012,H,.001,1).mueve(q*(w/2-.006),0,base+.02),'cristal',lm=False)
    K(caja(w,d,.035,.004,1).mueve(0,0,h-.035),'metal',NEGRO);K(caja(w-.16,.02,.004,.001,1).mueve(0,-d/2+.07,h-.040),'bombilla',lm=False);K(caja(w-.16,.02,.004,.001,1).mueve(0,d/2-.07,h-.040),'bombilla',lm=False);o.luz(x,y,h-.06,16,4000,.05,'A',lx=w-.2,ly=d-.2)
    if cojin_:K(caja(*cojin_,.02,3).mueve(0,0,base+.02),'terciopelo',(.30,.075,.085))
    m.huella(x,y,g,w,d,h)
    if clave:soporte(o,'placa',clave,x,y,base-.16,g,.46,.11,d=d)
def mesa_vitrina(m,x,y,g,w,d,clave):
    o=m.o;K=lambda p,mt,*t,**k:o.pon(mt,en(p,x,y,0,g),*t,**k);K(caja(w,d,.10,.006,2).mueve(0,0,.76),'cemento',(.30,.30,.31));K(caja(w-.06,d-.06,.012,.003,1).mueve(0,0,.86),'lino',(.55,.53,.50))
    for a in(-1,1):
        for b in(-1,1):K(caja(.045,.045,.76,.003,1).mueve(a*(w/2-.05),b*(d/2-.05),0),'metal',NEGRO)
        K(caja(w-.004,.008,.24,.001,1).mueve(0,a*(d/2-.006),.86),'cristal',lm=False);K(caja(.008,d-.004,.24,.001,1).mueve(a*(w/2-.006),0,.86),'cristal',lm=False)
    K(caja(w,d,.008,.001,1).mueve(0,0,1.10),'cristal',lm=False);m.huella(x,y,g,w,d,1.1);soporte(o,'mesa',clave,x,y,.876,g,w-.30,d-.26)
def banqueta(m,x,y,g,w=1.8):
    o=m.o;o.pon('cuero',en(caja(w,.48,.09,.028,3).mueve(0,0,.37),x,y,0,g),(.20,.17,.15));o.pon('nogal',en(caja(w-.06,.42,.03,.004,1).mueve(0,0,.342),x,y,0,g))
    for q in(-1,1):o.pon('metal',en(junta([caja(.012,.36,.335,.002,1).mueve(q*(w/2-.30),0,.008),caja(.10,.40,.008,.002,1).mueve(q*(w/2-.30),0,0)]),x,y,0,g),NEGRO)
    m.huella(x,y,g,w,.44,.45);a=np.radians(g)
    for q in(-.45,.45):o.sitio('banco',x+q*np.cos(a),y+q*np.sin(a),g,alto=.46)
def listones(m,x0,x1,y,z0,z1,g=0,paso=.085,an=.045,f=.032):
    """Revestimiento de listones de nogal sobre fieltro negro. Cada listón, tres caras."""
    o=m.o;L=x1-x0;n=int(L/paso);l=[]
    for i in range(n):
        u=x0+(i+.5)*L/n;a,b=u-an/2,u+an/2;l+=[cuadro((a,y-f,z0),(b,y-f,z0),(b,y-f,z1),(a,y-f,z1)),cuadro((a,y,z0),(a,y-f,z0),(a,y-f,z1),(a,y,z1)),cuadro((b,y-f,z0),(b,y,z0),(b,y,z1),(b,y-f,z1))]
    o.pon('nogal',junta(l),(1.0,.97,.93),veta=2);o.pon('metal',cuadro((x0,y-.004,z0),(x1,y-.004,z0),(x1,y-.004,z1),(x0,y-.004,z1)),(.03,.03,.032))
def seguridad(m,x,y,g):
    """Extintor con su soporte y placa."""
    o=m.o;K=lambda p,mt,*t:o.pon(mt,en(p,x,y,0,g),*t);K(torno([(0,0),(.062,0),(.066,.012),(.066,.40),(.050,.455),(.020,.485),(.020,.51),(0,.51)],20).mueve(0,-.085,.62),'metal',(.52,.028,.03));K(caja(.05,.05,.05,.006,1).mueve(0,-.085,1.13),'metal',NEGRO);K(tubo([(.02,-.085,1.15),(.09,-.10,1.12),(.085,-.11,.92),(.07,-.11,.72)],.008,6),'metal',NEGRO);K(caja(.09,.02,.05,.003,1).mueve(0,-.01,.95),'metal',NEGRO);soporte(o,'pictograma','extintor',x,y,1.72,g,.20,.20)
def camara(m,x,y,z):m.o.pon('blanco',cil(.055,.03,20).mueve(x,y,z-.03),(.9,.9,.9));m.o.pon('negro',torno([(.0,-.045),(.026,-.036),(.040,-.012),(.042,0)],18).mueve(x,y,z-.03),(.03,.03,.035))
def museo():
    o=Obra();o.rotulos=[];Z=4.25;c=Casco(o,Z);m=c.m;I=.30;L=19.26;X1=ANCHO-I;Y0,Y1=I,FONDO-I;S=6.05;SOMBRA=(.05,.05,.053)
    def nave(x0,y0,x1,y1,zt,mats,tint,huecos={},junq=SOMBRA):
        c.zt=zt
        for (p,q),k in zip([((x0,y0),(x1,y0)),((x1,y0),(x1,y1)),((x1,y1),(x0,y1)),((x0,y1),(x0,y0))],'fdbi'):c.cara(p,q,huecos.get(k,[]),mats.get(k,mats['*']),tint.get(k,tint['*']),z1=zt,junq=junq)
    def muro(x0,y0,x1,y1,z=0,zt=9):o.muros.append([0,round(x0,3),round(y0,3),round(x1,3),round(y1,3),z,zt])
    def techo(x0,y0,x1,y1,z,t=(.98,.97,.95)):o.pon('enlucido',cuadro((x0,y0,z),(x0,y1,z),(x1,y1,z),(x1,y0,z)),t,desvio=False)
    def paso(e0,e1,x0,x1,h,eje='y',t=(.115,.11,.105)):
        """Jambas y dintel de acero pavonado de un paso entre salas."""
        if eje=='y':
            for e,n in((e0,1),(e1,-1)):o.pon('metal',P_([(x0,e,0),(x1,e,0),(x1,e,h),(x0,e,h)],(0,n,0)),t);[o.pon('metal',caja(.012,.09,h+.09,.003,1).mueve(x+q*.006,e-n*.045,0),t) for x,q in((x0,-1),(x1,1))]
            o.pon('metal',P_([(x0,e0,h),(x1,e0,h),(x1,e1,h),(x0,e1,h)],(0,0,-1)),t);[o.pon('metal',caja(.012,e1-e0,.09,.003,1).mueve(x+q*.006,(e0+e1)/2,h),t) for x,q in((x0,-1),(x1,1))]
        else:
            for e,n in((e0,1),(e1,-1)):o.pon('metal',P_([(e,x0,0),(e,x1,0),(e,x1,h),(e,x0,h)],(n,0,0)),t);[o.pon('metal',caja(.09,.012,h+.09,.003,1).mueve(e-n*.045,y+q*.006,0),t) for y,q in((x0,-1),(x1,1))]
            o.pon('metal',P_([(e0,x0,h),(e1,x0,h),(e1,x1,h),(e0,x1,h)],(0,0,-1)),t);[o.pon('metal',caja(e1-e0,.012,.09,.003,1).mueve((e0+e1)/2,y+q*.006,h),t) for y,q in((x0,-1),(x1,1))]
    for r in((0,0,ANCHO,Y0),(0,Y1,ANCHO,FONDO),(0,0,I,FONDO),(X1,0,ANCHO,FONDO)):muro(*r)
    # ================= Acogida
    a=L+.20;rec=9.2;con=17.4;ue=L+6.5
    nave(a,Y0,X1,rec-.08,Z,{'*':'enlucido'},{'*':HUESO},{'f':[(ue-1.0-a,ue+1.0-a,0,2.6)],'i':[(rec-.08-5.72,rec-.08-2.52,0,3.0)],'b':[(X1-26.9,X1-25.9,0,2.2)]})
    muro(L-.12,Y0,a,2.52);muro(L-.12,5.72,a,Y1);muro(a,rec-.08,25.9,rec+.08);muro(26.9,rec-.08,X1,rec+.08);muro(L-.12,2.52,a,5.72,3.0)
    for u in(ue-1.0,ue,ue+1.0):o.pon('metal',caja(.05,.06,2.6,.004,1).mueve(u,.16,0),NEGRO)
    o.pon('metal',caja(2.05,.06,.06,.004,1).mueve(ue,.16,2.56),NEGRO);o.pon('cristal',cuadro((ue-1,.16,0),(ue+1,.16,0),(ue+1,.16,2.6),(ue-1,.16,2.6)),lm=False);c.suelo(ue-1,0,ue+1,Y0,'granito')
    for q in(-1,1):o.pon('enlucido',P_([(ue+q*1.0,0,0),(ue+q*1.0,Y0,0),(ue+q*1.0,Y0,2.6),(ue+q*1.0,0,2.6)],(-q,0,0)),HUESO);o.pon('metal',tubo([(ue+q*.10,.23,.85),(ue+q*.10,.23,1.35)],.013,10),(.55,.55,.56))
    o.ventanas=[dict(planta=0,x=ue,y=.02,z=1.3,g=180,w=1.9,h=2.5)]
    c.suelo(a-.32,Y0,X1,rec,'losa',tinte=(1.34,1.32,1.28));techo(a,Y0,X1,rec,Z,(.95,.945,.93));o.pon('lana',caja(1.9,1.3,.012,.004,1).mueve(ue,1.05,.001),(.13,.13,.135))
    # Mostrador con frente de listones y rótulo
    mx,my=22.3,6.9;o.pon('metal',caja(3.3,.52,.08,.003,1).mueve(mx,my,0),NEGRO);o.pon('nogal',caja(3.4,.62,.98,.006,2).mueve(mx,my,.08),(.55,.53,.51));listones(m,mx-1.7,mx+1.7,my-.312,.08,1.055,paso=.068,an=.036,f=.026);o.pon('marmol',caja(3.6,.80,.045,.008,2).mueve(mx,my-.04,1.06));o.pon('marmol',caja(.045,.80,1.06,.006,1).mueve(mx-1.78,my-.04,0));m.huella(mx,my,0,3.6,.80,1.1);o.luz(mx,my-.36,1.03,9,3000,.02,'A',lx=3.2,ly=.02);o.pon('bombilla',caja(3.3,.010,.010,.002,1).mueve(mx,my-.36,1.048),lm=False)
    o.pon('metal',caja(.46,.022,.29,.004,1).mueve(mx-.9,my+.06,1.17),NEGRO);o.pon('metal',tubo([(mx-.9,my+.08,1.11),(mx-.9,my+.08,1.22)],.014,8),NEGRO);o.pon('metal',cil(.09,.008,18).mueve(mx-.9,my+.08,1.105),NEGRO)
    for i in range(3):                                                        # folletero de metacrilato
        u=mx+.55+i*.17;o.pon('cristal',caja(.15,.05,.17,.002,1).mueve(u,my-.12,1.107),lm=False);o.pon('papel',caja(.105,.022,.20,.002,1).mueve(0,0,0,rx=8).mueve(u,my-.115,1.112),((.42,.09,.10),(.10,.13,.15),(.72,.66,.55))[i])
    m.jarron(mx+1.35,my+.02,1.105,.27,(.16,.16,.17),True,3);m.sillon_oficina(mx-.2,my+.95,180,(.16,.16,.17))
    listones(m,19.62,25.0,rec-.082,0,3.30);o.pon('metal',caja(4.3,.03,.86,.004,1).mueve(mx,rec-.135,2.20),NEGRO);soporte(o,'letrero','museo',mx,rec-.151,2.63,0,4.2,.80);o.luz(mx,rec-.42,3.62,34,3300,.05,'A',lx=4.6,ly=.05);o.pon('metal',caja(4.7,.06,.05,.003,1).mueve(mx,rec-.42,3.63),NEGRO)
    # Muro cronológico, a la derecha según se entra
    pano(m,X1,4.35,-90,7.5,2.45,.55,(.115,.12,.125),'cemento',True)
    for i in range(9):soporte(o,'hito',str(i),X1-.078,.98+i*.843,1.78,-90,.80,2.2)
    rail(m,(26.75,.9),(26.75,7.9),3.75)
    for y in(1.4,2.95,4.5,6.05,7.6):proyector(m,26.75,y,3.75,(X1-.08,y+.05,1.65),20,56,3300)
    banqueta(m,24.9,3.6,90);m.planta(19.98,1.0,1.9,5);m.planta(27.55,8.35,1.75,6)
    for u in(20.8,22.3,23.8):m.colgante(u,my-.10,Z,1.72,.12,22,GRAF)
    for x,y in((21.2,2.0),(24.,2.0),(21.2,4.4),(24.,4.9)):m.foco(x,y,Z,18,105)
    soporte(o,'direccional','salas',L-.11+.32,7.25,2.0,90,.9,1.25);camara(m,19.9,8.6,Z);camara(m,27.7,.75,Z);seguridad(m,X1-.0,8.78,-90)
    paso(2.52,5.72,L-.12,a,3.0);c.suelo(L-.12,2.52,a,5.72,'metal',tinte=(.12,.12,.12));soporte(o,'numero','1',L+.215,6.32,2.35,90,.62,.62)
    soporte(o,'salida','salida',ue,Y0+.012,2.86,180,.44,.17)
    # ================= Conservación (sin tareas inventadas: mesas, armarios, extracción y luz de trabajo)
    c.zt=Z;nave(a,rec+.08,X1,con-.08,Z,{'*':'enlucido'},{'*':(.90,.90,.89)},{'f':[(25.9-a,26.9-a,0,2.2)],'b':[(X1-26.9,X1-25.9,0,2.2)]},(.55,.55,.55));muro(a,con-.08,25.9,con+.08);muro(26.9,con-.08,X1,con+.08);c.suelo(a,rec-.08,X1,con+.08,'cemento',tinte=(1.15,1.13,1.10));techo(a,rec+.08,X1,con-.08,Z)
    for y in(11.6,14.6):
        m.mesa(22.6,y,0,2.6,1.1,.86,'roble');o.pon('blanco',caja(2.2,.8,.006,.002,1).mueve(22.6,y,.861),(.95,.95,.93));m.taburete(22.6,y+.95,0,(.30,.31,.32));o.pon('metal',tubo([(23.7,y+.45,.86),(23.7,y+.45,1.35),(23.2,y+.1,1.62)],.010,8),NEGRO);o.pon('metal',torno([(.10,0),(.04,.10),(.0,.10)],18).mueve(23.15,y+.06,1.55),NEGRO);o.luz(23.15,y+.06,1.54,14,4000)
        o.pon('metal',tubo([(21.75,y,Z),(21.75,y,2.55),(21.95,y-.05,2.15)],.045,12),(.62,.63,.64));o.pon('metal',torno([(.14,0),(.05,.13),(.045,.16)],20).mueve(21.95,y-.05,2.0),(.62,.63,.64))
        for i,(u,v) in enumerate(((21.8,.25),(21.95,.27),(22.08,.24))):o.pon('ceramica',cil(.032,.10+.02*i,14).mueve(u,y+v,.867),(.80,.79,.76))
        for i in range(6):o.pon('nogal',tubo([(22.9+i*.035,y-.18,.875),(22.9+i*.035,y+.02,.875)],.0035,5),(1.1,1.0,.9))
    m.armario(a+.33,11.5,90,3.0,2.5,.6,5,'blanco',(.72,.74,.73),'metal');m.armario(a+.33,14.9,90,3.0,2.5,.6,5,'blanco',(.72,.74,.73),'metal');seguridad(m,X1,10.2,-90)
    for x in(21.4,23.8):o.pon('bombilla',caja(.10,6.2,.02,.002,1).mueve(x,13.2,3.05),lm=False);o.pon('metal',caja(.14,6.3,.05,.003,1).mueve(x,13.2,3.07),(.75,.75,.75));o.luz(x,13.2,3.02,120,4200,.05,'A',lx=.10,ly=6.0);[o.pon('metal',cil(.003,Z-3.1,5).mueve(x,y,3.1),(.5,.5,.5)) for y in(10.8,15.6)]
    # ================= Almacén y administración
    nave(a,con+.08,X1,Y1,Z,{'*':'enlucido'},{'*':(.86,.85,.82)},{'f':[(25.9-a,26.9-a,0,2.2)]},(.55,.55,.55));c.suelo(a,con-.08,X1,Y1,'cemento');techo(a,con+.08,X1,Y1,Z)
    for y in(19.2,21.6,24.0):
        for q in(-1,1):
            for u in(20.2,23.6):o.pon('metal',caja(.05,.05,2.8,.003,1).mueve(u,y+q*.38,0),(.20,.22,.24))
        for z in(.12,1.0,1.9,2.75):o.pon('roble',caja(3.5,.80,.03,.004,1).mueve(21.9,y,z),(.95,.93,.90))
        r=np.random.default_rng(int(y*10))
        for z in(.15,1.03,1.93):
            u=20.35
            while u<23.0:
                w=r.uniform(.4,.8);h=r.uniform(.3,.62)
                if r.random()<.75:o.pon('papel',caja(w,.62,h,.006,1).mueve(u+w/2,y,z),np.array([.66,.52,.36])*r.uniform(.85,1.1))
                u+=w+.08
        o.tope(20.1,y-.42,23.7,y+.42,2.8)
    m.escritorio(26.3,24.9,0,1.7);m.sillon_oficina(26.3,25.6,0,(.16,.16,.17));m.silla(26.0,23.9,180,(.30,.31,.32),'nogal');m.estanteria(X1-.18,21.4,-90,2.6,2.3,.34,4,6,'nogal',13);m.lampara_mesa(25.7,24.95,.756,.42)
    for x,y in((21.9,20.4),(21.9,22.8),(26.2,19.3),(26.2,22.),(26.2,25.)):m.foco(x,y,Z,20,115)
    # ================= 1 · Gran sala de tronos
    g1=6.4;H1=Y1;xc=(g1+L)/2;xe=L-.12
    nave(g1+.1,Y0,xe,H1,S,{'*':'enlucido','b':'piedra'},{'*':GRAFITO,'b':(.92,.90,.86)},{'d':[(2.52-Y0,5.72-Y0,0,3.0)],'i':[(H1-22.4,H1-19.6,0,3.0),(H1-14.6,H1-11.8,0,3.0),(H1-5.6,H1-2.8,0,3.0)]})
    c.suelo(g1-.1,Y0,xe,H1,'losa',tinte=(.60,.585,.57))
    for y0,y1 in((2.8,5.6),(11.8,14.6),(19.6,22.4)):paso(y0,y1,g1-.1,g1+.1,3.0);muro(g1-.1,y0,g1+.1,y1,3.0)
    for u0,u1 in((Y0,2.8),(5.6,11.8),(14.6,19.6),(22.4,Y1)):muro(g1-.1,u0,g1+.1,u1)
    techo(g1+.1,Y0,xe,H1,S+.35,(.10,.10,.105))
    for (p,q,n) in(((g1+.1,Y0),(xe,Y0),(0,1,0)),((xe,H1),(g1+.1,H1),(0,-1,0)),((g1+.1,H1),(g1+.1,Y0),(1,0,0)),((xe,Y0),(xe,H1),(-1,0,0))):o.pon('enlucido',P_([(*p,S),(*q,S),(*q,S+.35),(*p,S+.35)],n),(.10,.10,.105))
    for i in range(9):o.pon('roble',caja(xe-g1-.1,.18,.34,.010,1).mueve((g1+.1+xe)/2,1.9+i*2.9,S-.02),(.50,.46,.42),veta=0)
    zr=5.62
    for u in(8.0,xc,17.66):rail(m,(u,.9),(u,H1-.6),zr)
    for u in(9.7,15.96):                                                      # conductos de climatización
        o.pon('metal',tubo([(u,Y0,S-.24),(u,H1,S-.24)],.17,18,tapa=False),(.085,.085,.09))
        for i in range(9):o.pon('metal',tubo([(u,1.2+i*2.9,S-.24),(u,1.24+i*2.9,S-.24)],.177,18,tapa=False),(.14,.14,.145))
    # Baño de luz suave en las dos paredes largas y en la de piedra
    for u,q in((g1+.40,1),(xe-.30,-1)):
        o.pon('metal',caja(.09,H1-Y0-1.2,.07,.003,1).mueve(u,(Y0+H1)/2,S-.32),NEGRO);o.pon('bombilla',caja(.035,H1-Y0-1.3,.008,.001,1).mueve(u-q*.01,(Y0+H1)/2,S-.327),lm=False)
        for y in(5.,11.,17.,23.):o.luz(u,y,S-.36,58,3200,.05,'A',lx=.08,ly=5.5)
    o.luz(xc,H1-.55,S-.36,70,3300,.05,'A',lx=11.5,ly=.08);o.pon('metal',caja(11.6,.09,.07,.003,1).mueve(xc,H1-.55,S-.32),NEGRO);o.pon('bombilla',caja(11.5,.035,.008,.001,1).mueve(xc,H1-.55,S-.327),lm=False)
    # Tarimas, barreras, atriles y proyectores. Las piezas miran a +X (tronos) y a la entrada (Ecce-Homo)
    for y,k,t in((9.2,'trono_ecce',1),(15.6,'trono_clemencia',1),(22.0,'ecce',0)):
        tarima(m,xc,y,5.2,3.0,.42)
        r=2.15 if t else 2.05;barrera(m,[(xc-3.45,y-r),(xc+3.45,y-r),(xc+3.45,y+r),(xc-3.45,y+r),(xc-3.45,y-r)] if t else [(xc-3.1,y-r),(xc+3.1,y-r),(xc+3.1,y+r),(xc-3.1,y+r),(xc-3.1,y-r)])
        for sx in(-2.0,0,2.0):
            for u,q in((8.0,-1),(17.66,1)):
                if abs(sx)>1 or q>0:proyector(m,u,y+sx*.95,zr,(xc+sx*.55,y+sx*.18,1.15),62,34)
        for q in(-1,1):proyector(m,xc,y+q*2.75,zr,(xc-.4*q,y-q*.2,1.25),50,40)
        if t:atril(m,xc+3.95,y-1.55,90,k);atril(m,xc-3.95,y+1.55,-90,k+'_2')
        else:atril(m,xc+1.75,y-r-.45,0,k)
    o.pon('cemento',caja(1.24,1.76,.55,.010,2).mueve(12.68,22.0,.42),(.42,.41,.40));o.pon('laton',caja(1.248,1.768,.012,.001,1).mueve(12.68,22.0,.90))
    pano(m,xc,H1,0,5.4,4.7,.35,VINO,'lino');proyector(m,xc-1.6,24.2,zr,(xc-1.2,H1,2.8),34,60);proyector(m,xc+1.6,24.2,zr,(xc+1.2,H1,2.8),34,60)
    maqueta(m,xc,3.75)
    for sx in(-1.4,0,1.4):proyector(m,xc+sx*.3,1.3,zr,(xc+sx*.8,3.75,.9),44,46)
    for sx in(-1,1):proyector(m,xc,5.95,zr,(xc+sx*.9,3.75,.9),34,46)
    for y,k in((9.2,'sala_tronos'),(15.6,'llevar'),(22.0,'cuidar')):
        o.pon('metal',en(caja(1.9,.03,1.45,.004,1).mueve(0,-.03,0),xe-.0,y,1.05,-90),(.13,.135,.14));soporte(o,'panel',k,xe-.048,y,1.775,-90,1.86,1.41);proyector(m,17.66,y,zr,(xe,y,1.75),20,30)
    for y in(12.4,18.8):banqueta(m,17.6,y,90)
    for y,k,n in((4.2,'imagenes','2'),(13.2,'habitos','3'),(21.0,'cortejo','4')):soporte(o,'dintel',k,g1+.112,y,3.45,90,2.6,.42,num=n)
    for y in(7.6,17.1):seguridad(m,xe,y,-90)
    camara(m,6.9,.8,5.3);camara(m,18.7,25.9,5.3)
    # ================= Galería: 2 imágenes, 3 hábitos, 4 insignias y orfebrería
    G=4.0;s1,s2=8.8,17.2;xi=g1-.1
    for y0,y1,t,ro,hu in((Y0,s1-.08,GREIGE,(.76,.77,.80),{'d':[(2.8-Y0,5.6-Y0,0,3.0)],'b':[(xi-4.2,xi-2.6,0,2.6)]}),(s1+.08,s2-.08,PIEDRA_C,(.80,.80,.82),{'d':[(11.8-s1-.08,14.6-s1-.08,0,3.0)],'f':[(2.6-I,4.2-I,0,2.6)],'b':[(xi-4.2,xi-2.6,0,2.6)]}),(s2+.08,Y1,PETROL,(.72,.73,.76),{'d':[(19.6-s2-.08,22.4-s2-.08,0,3.0)],'f':[(2.6-I,4.2-I,0,2.6)]})):
        nave(I,y0,xi,y1,G,{'*':'enlucido'},{'*':t},hu);techo(I,y0,xi,y1,G,(.13,.13,.135));c.suelo(I,y0,xi,y1,'roble_suelo',tinte=ro)
        for u in(2.95,4.9):rail(m,(u,y0+.5),(u,y1-.5),3.66)
        # foseado perimetral: línea de luz junto al techo, muy tenue
        for u,q in((I+.10,1),(xi-.10,-1)):o.pon('metal',caja(.10,y1-y0-.6,.05,.003,1).mueve(u,(y0+y1)/2,G-.20),NEGRO);o.pon('bombilla',caja(.012,y1-y0-.7,.006,.001,1).mueve(u+q*.02,(y0+y1)/2,G-.148),lm=False);o.luz(u+q*.12,(y0+y1)/2,G-.24,17,3300,.05,'A',lx=.06,ly=y1-y0-1.2)
        camara(m,5.9,y1-.4,G)
    for y in(s1,s2):muro(I,y-.08,2.6,y+.08);muro(4.2,y-.08,xi,y+.08);muro(2.6,y-.08,4.2,y+.08,2.6);c.suelo(2.6,y-.08,4.2,y+.08,'metal',tinte=(.12,.12,.12));paso(2.6,4.2,y-.08,y+.08,2.6,'x')
    # 2 · Imágenes: tres hornacinas enteladas
    for i,(y,k) in enumerate(((2.1,'san_juan'),(4.5,'clemencia'),(6.9,'magdalena'))):
        pano(m,I,y,90,1.72,3.25,.20,NOCHE,'lino');o.pon('metal',caja(.80,.80,.06,.003,1).mueve(.95,y,0),NEGRO);o.pon('cemento',caja(.92,.92,.99,.008,2).mueve(.95,y,.06),MICRO);o.pon('laton',caja(.928,.928,.012,.001,1).mueve(.95,y,.985));o.pon('bombilla',junta([caja(.7,.01,.012,.002,1).mueve(.95,y+q*.39,.04) for q in(-1,1)]),lm=False);m.huella(.95,y,0,.92,.92,1.05)
        proyector(m,2.95,y-.75,3.66,(.95,y+.05,1.95),30,30);proyector(m,2.95,y+.75,3.66,(.95,y-.05,1.75),22,32);atril(m,2.02,y+.98,90,k,.50)
    barrera(m,[(1.72,.95),(1.72,8.0)])
    banqueta(m,4.75,7.35,0,1.7);pano(m,3.4,Y0,180,2.3,1.75,.95,(.13,.135,.14),'cemento');soporte(o,'panel','sacra',3.4,Y0+.078,1.83,180,2.1,1.55);proyector(m,3.4,2.4,3.66,(3.4,Y0,1.85),20,46)
    # 3 · Hábitos: tarima corrida y fondo claro
    tarima(m,.95,12.45,1.15,6.3,.10,'cemento',(.50,.49,.47));pano(m,I,12.45,90,6.3,3.1,.22,(.92,.885,.82),'lino')
    for y,k in((10.2,'penitente'),(11.7,'portador'),(13.2,'capuz_negro'),(14.7,'cruz_guia')):
        o.pon('metal',cil(.17,.012,26).mueve(.95,y,.10),(.30,.30,.31));o.pon('metal',tubo([(.95,y,.11),(.95,y,1.30)],.012,8),(.30,.30,.31));proyector(m,2.95,y-.35,3.66,(.95,y,1.25),24,32);proyector(m,2.95,y+.5,3.66,(.95,y,1.35),16,34);atril(m,1.84,y+.62,90,k,.40)
    pano(m,xi,10.3,-90,2.3,1.75,.95,(.13,.135,.14),'cemento');soporte(o,'panel','habitos',xi-.078,10.3,1.83,-90,2.1,1.55);proyector(m,4.9,10.3,3.66,(xi,10.3,1.85),16,60)
    banqueta(m,4.1,12.9,90)
    # 4 · Insignias y orfebrería: cruz de guía entre faroles, corona en urna y mesa de documentos reservada
    tarima(m,.95,22.6,1.15,4.9,.14,'cemento',(.42,.41,.40));pano(m,I,22.6,90,4.9,3.2,.24,(.17,.045,.055),'lino')
    for y,w in((21.0,18),(22.2,26),(23.0,26),(24.2,18)):proyector(m,2.95,y,3.66,(.95,22.6+(y-22.6)*.9,1.5),w,34)
    for y in(21.1,22.6,24.1):o.pon('metal',cil(.16,.05,24).mueve(.95,y,.14),NEGRO)
    atril(m,1.9,22.6-1.0,90,'cruz');atril(m,1.9,22.6+1.55,90,'farol',.46)
    urna(m,3.3,20.6,0,.95,.95,2.15,.85,None,(.40,.40,.09));atril(m,4.35,19.9,0,'corona',.52);proyector(m,2.95,19.0,3.66,(3.3,20.6,1.25),20,24);proyector(m,4.9,21.6,3.66,(3.3,20.6,1.25),16,26)
    mesa_vitrina(m,4.1,24.6,0,1.9,.85,'reservado');proyector(m,4.9,23.4,3.66,(4.1,24.6,.95),16,46)
    pano(m,3.35,Y1,0,2.3,1.75,.95,(.13,.135,.14),'cemento');soporte(o,'panel','orfebreria',3.35,Y1-.078,1.83,0,2.1,1.55);proyector(m,2.95,24.4,3.66,(3.35,Y1,1.85),18,50);seguridad(m,xi,17.9,-90);seguridad(m,xi,1.6,-90)
    return o
from casa import P_
VISTAS=[('recepcion',0,(26.9,.9,1.65),(21.0,8.4,1.5),85),('cronologia',0,(20.6,3.0,1.65),(28,5.2,1.5),80),('gran_sala',0,(18.3,1.2,1.75),(10.8,16,1.3),85),('gran_sala2',0,(7.4,25.4,1.7),(15,8,1.2),85),('trono',0,(18.2,12.4,1.65),(12.8,9.0,1.4),75),('ecce',0,(14.8,17.9,1.65),(12.4,22.6,1.7),80),('imagenes',0,(5.8,1.2,1.65),(1.0,5.6,1.5),85),('habitos',0,(5.4,16.2,1.65),(1.2,11.4,1.3),85),('orfebreria',0,(5.8,17.9,1.65),(1.2,23.4,1.4),85),('conservacion',0,(27.6,16.6,1.65),(21,10.6,1.1),85),('almacen',0,(27.6,18.2,1.65),(21.5,24.5,1.2),85)]
def piezas():
    """Volúmenes del patrimonio, solo para que den sombra y rebote al hornear. No se exportan. MUS: carpeta con *.v.bin, *.f.bin y *.json"""
    import json;D=os.environ.get('MUS','/home/claude/mus');r=[]
    C={'trono_ecce':((12.83,9.2,.42),90,(0,0,0),(.55,.38,.14)),'trono_clemencia':((12.83,15.6,.46),90,(0,0,0),(.6,.6,.62)),'ecce':((12.83,21.62,.97),0,(0,0,0),(.5,.4,.33)),'clemencia':((1.0,4.5,1.05),135,(3.069,1.1213,-6.594),(.12,.03,.035)),'corona':((3.3,20.6,1.05),0,(0,0,0),(.7,.52,.25)),
     **{'tunicas:'+k:((.98 if k!='cruz_guia' else 1.0,y,.10),90,(0,0,0),(.03,.03,.03)) for k,y in(('penitente',10.2),('portador',11.7),('capuz_negro',13.2),('cruz_guia',14.7))}}
    for k,(pos,g,c0,col) in C.items():
        f,_,nodo=k.partition(':')
        if not os.path.exists(f'{D}/{f}.v.bin'):continue
        V=np.fromfile(f'{D}/{f}.v.bin','f4').reshape(-1,3).astype(float);F=np.fromfile(f'{D}/{f}.f.bin','u4').reshape(-1,3);G=json.load(open(f'{D}/{f}.json'))
        if nodo:
            q=[];a=0
            for n,b in G:
                if n==nodo:q.append(F[a:b])
                a=b
            F=np.vstack(q)
        t=np.radians(g);s,c=np.sin(t),np.cos(t);W=V-c0;X=np.c_[pos[0]+W[:,0]*c+W[:,2]*s,pos[1]+W[:,0]*s-W[:,2]*c,pos[2]+W[:,1]];r.append((k,X,F,col))
    return r
if __name__=='__main__':
    o=museo();t=o.total();print('triángulos',sum(t.values()),'materiales',len(t),'muros',len(o.muros),'topes',len(o.topes),'sitios',len(o.sitios),'luces',len(o.luces),'rótulos',len(o.rotulos))
