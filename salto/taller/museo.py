# Museo de la Cofradía: primera propuesta interior (FICTICIA, pendiente de aprobación) dentro de las dos naves contiguas a la vivienda.
# Envolvente: «talleres» (19,26 m de frente) y «naveBlanca» (9,15 m) de mise41/edificios41.js. X: a lo largo de la fachada, Y: hacia el fondo.
# No contiene patrimonio: peanas, vitrinas y maniquíes están vacíos y rotulados como espacio reservado. La maqueta sale de city.json.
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
    o.pon('cristal',junta([caja(w+.14,.008,.32,.001,1).mueve(x,y+q*(d/2+.07),.80) for q in(-1,1)]+[caja(.008,d+.14,.32,.001,1).mueve(x+q*(w/2+.07),y,.80) for q in(-1,1)]),lm=False);print("maqueta",n,"edificios",locals().get("fallos"));o.rotulos.append(dict(texto='Maqueta de Viveiro',x=round(x,3),y=round(y,3),z=.62,g=0,w=w,d=d+.18,frente=True))
def museo():
    o=Obra();o.rotulos=[];Z=4.25;c=Casco(o,Z);m=c.m;I=.30;L=19.26;X1=ANCHO-I;Y0,Y1=I,FONDO-I;S=6.05
    def nave(x0,y0,x1,y1,zt,mats,tint,huecos={}):                    # sala con techo propio
        c.zt=zt
        for (p,q),k in zip([((x0,y0),(x1,y0)),((x1,y0),(x1,y1)),((x1,y1),(x0,y1)),((x0,y1),(x0,y0))],'fdbi'):c.cara(p,q,huecos.get(k,[]),mats.get(k,mats['*']),tint.get(k,tint['*']),z1=zt,junq=(.12,.12,.12))
    def muro(x0,y0,x1,y1,z=0,zt=9):o.muros.append([0,round(x0,3),round(y0,3),round(x1,3),round(y1,3),z,zt])
    def techo(x0,y0,x1,y1,z,t=(.98,.97,.95)):o.pon('enlucido',cuadro((x0,y0,z),(x0,y1,z),(x1,y1,z),(x1,y0,z)),t,desvio=False)
    for r in((0,0,ANCHO,Y0),(0,Y1,ANCHO,FONDO),(0,0,I,FONDO),(X1,0,ANCHO,FONDO)):muro(*r)
    # ---------------- ala de acogida (nave baja): recepción, taller-conservación y almacén
    a=L+.20;rec=9.2;con=17.4
    # portón de entrada: el de la derecha de la nave baja, con cancel de vidrio
    ue=L+6.5;c.zt=Z
    nave(a,Y0,X1,rec-.08,Z,{'*':'enlucido','b':'nogal'},{'*':HUESO,'b':(.95,.92,.90)},{'f':[(ue-1.0-a,ue+1.0-a,0,2.6)],'i':[(rec-.08-6.6,rec-.08-3.4,0,3.0)],'b':[(X1-26.9,X1-25.9,0,2.2)]})
    muro(L-.12,Y0,a,rec-6.6+.0-.0 if False else 2.52);muro(L-.12,5.72,a,Y1);muro(a,rec-.08,25.9,rec+.08);muro(26.9,rec-.08,X1,rec+.08)
    for u in(ue-1.0,ue,ue+1.0):o.pon('metal',caja(.05,.06,2.6,.004,1).mueve(u,.16,0),NEG)
    o.pon('metal',caja(2.05,.06,.06,.004,1).mueve(ue,.16,2.56),NEG);o.pon('cristal',cuadro((ue-1,.16,0),(ue+1,.16,0),(ue+1,.16,2.6),(ue-1,.16,2.6)),lm=False);c.suelo(ue-1,0,ue+1,Y0,'granito')
    for q in(-1,1):o.pon('enlucido',P_([(ue+q*1.0,0,0),(ue+q*1.0,Y0,0),(ue+q*1.0,Y0,2.6),(ue+q*1.0,0,2.6)],(-q,0,0)),HUESO)
    o.ventanas=[dict(planta=0,x=ue,y=.02,z=1.3,g=180,w=1.9,h=2.5)]
    c.suelo(a-.32,Y0,X1,rec,'porcelanico',tinte=(.92,.90,.87));techo(a,Y0,X1,rec,Z)
    # mostrador
    mx,my=22.3,6.9;o.pon('nogal',caja(3.4,.62,1.02,.008,2).mueve(mx,my,.04));o.pon('marmol',caja(3.6,.78,.045,.008,2).mueve(mx,my-.04,1.06));o.pon('bombilla',caja(3.3,.012,.014,.002,1).mueve(mx,my-.318,.05),lm=False);m.huella(mx,my,0,3.6,.78,1.1);o.pon('metal',caja(.46,.03,.30,.004,1).mueve(mx-.9,my+.05,1.16),NEG);o.pon('metal',cil(.09,.05,16).mueve(mx-.9,my+.08,1.105),NEG);m.jarron(mx+1.3,my,1.105,.30,(.86,.84,.80),True,3);m.sillon_oficina(mx-.2,my+.85,180,(.16,.16,.17));o.luz(mx,my-.42,.10,10,3000,.02,'A',lx=3.2,ly=.02)
    panel(m,mx,rec-.09,3.35,0,4.2,1.0,'MUSEO DE LA COFRADÍA','Propuesta interior provisional');banco(m,24.9,3.3,90 if False else 0,1.8);m.planta(27.55,.95,1.9,5);m.planta(19.95,.95,1.7,6)
    for i,(t,s) in enumerate((('Exposición','Salas 1 a 4'),('Conservación','Acceso restringido'))):panel(m,X1-.01,6.6+i*1.25,2.05,-90,1.0,1.35,t,s,True)
    for u in(20.6,22.3,24.0):m.colgante(u,my-.1,Z,1.75,.17,34,GRAF)
    for x,y in((21.2,2.2),(24.,2.2),(26.8,2.2),(26.8,5.6),(20.6,4.6)):m.foco(x,y,Z,20,110)
    # conservación (sin tareas inventadas: mesas, armarios y luz de trabajo)
    c.zt=Z;nave(a,rec+.08,X1,con-.08,Z,{'*':'enlucido'},{'*':HUESO},{'f':[(25.9-a,26.9-a,0,2.2)],'b':[(X1-26.9,X1-25.9,0,2.2)]});muro(a,con-.08,25.9,con+.08);muro(26.9,con-.08,X1,con+.08);c.suelo(a,rec-.08,X1,con+.08,'cemento',tinte=(1.15,1.13,1.10));techo(a,rec+.08,X1,con-.08,Z)
    for y in(11.6,14.6):m.mesa(22.6,y,0,2.6,1.1,.86,'roble');m.o.pon('blanco',caja(2.2,.8,.006,.002,1).mueve(22.6,y,.861),(.95,.95,.93));m.taburete(22.6,y+.95,0,(.30,.31,.32));o.pon('metal',tubo([(23.7,y+.45,.86),(23.7,y+.45,1.35),(23.2,y+.1,1.62)],.010,8),NEG);o.pon('metal',torno([(.10,0),(.04,.10),(.0,.10)],18).mueve(23.15,y+.06,1.55),NEG);o.luz(23.15,y+.06,1.54,14,3600)
    m.armario(a+.33,11.5,90,3.0,2.5,.6,5,'blanco',(.72,.74,.73),'metal');m.armario(a+.33,14.9,90,3.0,2.5,.6,5,'blanco',(.72,.74,.73),'metal')
    for x,y in((21.,10.6),(24.,10.6),(21.,13.),(24.,13.),(21.,15.6),(24.,15.6),(26.6,13.)):m.foco(x,y,Z,20,115)
    # almacén y administración
    adm=22.2;nave(a,con+.08,X1,Y1,Z,{'*':'enlucido'},{'*':(.86,.85,.82)},{'f':[(25.9-a,26.9-a,0,2.2)]});c.suelo(a,con-.08,X1,Y1,'cemento');techo(a,con+.08,X1,Y1,Z)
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
        m.o.tope(20.1,y-.42,23.7,y+.42,2.8)
    m.escritorio(26.3,24.9,0,1.7);m.sillon_oficina(26.3,25.6,0,(.16,.16,.17));m.silla(26.0,23.9,180,(.30,.31,.32),'nogal');m.estanteria(X1-.18,21.4,-90,2.6,2.3,.34,4,6,'nogal',13);m.lampara_mesa(25.7,24.95,.756,.42)
    for x,y in((21.9,20.4),(21.9,22.8),(26.2,19.3),(26.2,22.),(26.2,25.)):m.foco(x,y,Z,20,115)
    # ---------------- nave alta: gran sala de tronos (doble altura), galería de imágenes, bordados y orfebrería
    g1=6.4;H0,H1=8.6,Y1                                                        # galería izquierda | gran sala
    nave(g1+.1,Y0,L-.12,H1,S,{'*':'enlucido','b':'piedra'},{'*':TOPO,'b':(1.05,1.03,1.0)},{'d':[(2.52-Y0,5.72-Y0,0,3.0)],'i':[(H1-22.4,H1-19.6,0,3.0),(H1-14.6,H1-11.8,0,3.0),(H1-5.6,H1-2.8,0,3.0)]})
    c.suelo(g1-.1,Y0,L-.12,H1,'granito',tinte=(1.12,1.09,1.05));c.suelo(L-.12,2.52,a,5.72,'granito',tinte=(1.12,1.09,1.05))
    for y0,y1 in((2.8,5.6),(11.8,14.6),(19.6,22.4)):
        for e,n in((y0,1),(y1,-1)):o.pon('piedra',P_([(g1-.1,e,0),(g1+.1,e,0),(g1+.1,e,3.0),(g1-.1,e,3.0)],(0,n,0)))
        o.pon('piedra',P_([(g1-.1,y0,3.0),(g1+.1,y0,3.0),(g1+.1,y1,3.0),(g1-.1,y1,3.0)],(0,0,-1)))
    for u0,u1 in((Y0,2.8),(5.6,11.8),(14.6,19.6),(22.4,Y1)):muro(g1-.1,u0,g1+.1,u1)
    for y0,y1 in((2.8,5.6),(11.8,14.6),(19.6,22.4)):muro(g1-.1,y0,g1+.1,y1,3.0)
    for e,n in((2.52,1),(5.72,-1)):o.pon('piedra',P_([(L-.12,e,0),(a,e,0),(a,e,3.0),(L-.12,e,3.0)],(0,n,0)))
    o.pon('piedra',P_([(L-.12,2.52,3.0),(a,2.52,3.0),(a,5.72,3.0),(L-.12,5.72,3.0)],(0,0,-1)))
    # techo con cerchas de madera y lucernario corrido entre las dos naves de cubierta
    techo(g1+.1,Y0,L-.12,H1,S+.35,(.48,.46,.44))
    for (p,q,n) in(((g1+.1,Y0),(L-.12,Y0),(0,1,0)),((L-.12,H1),(g1+.1,H1),(0,-1,0)),((g1+.1,H1),(g1+.1,Y0),(1,0,0)),((L-.12,Y0),(L-.12,H1),(-1,0,0))):o.pon('enlucido',P_([(*p,S),(*q,S),(*q,S+.35),(*p,S+.35)],n),(.30,.29,.28))
    xc=(g1+L)/2
    for i in range(9):
        y=1.9+i*2.9;o.pon('roble',caja(L-g1-.22,.18,.34,.010,1).mueve(xc,y,S-.02),(.72,.68,.64),veta=0)
    for u in(9.2,12.8,16.4):o.pon('metal',caja(.05,H1-Y0-.6,.05,.003,1).mueve(u,(Y0+H1)/2,S-.16),NEG)
    o.pon('bombilla',caja(.10,H1-Y0-2,.03,.004,1).mueve(g1+.45,(Y0+H1)/2,S-.10),lm=False);o.pon('bombilla',caja(.10,H1-Y0-2,.03,.004,1).mueve(L-.47,(Y0+H1)/2,S-.10),lm=False)
    for u in(g1+.45,L-.47):
        for y in(5.,11.,17.,23.):o.luz(u,y,S-.14,95,3500,.05,'A',lx=.12,ly=5.5)
    # peanas para tronos: vacías
    zl=S-.18
    for y,t in((9.2,'Trono procesional · espacio reservado 1'),(15.6,'Trono procesional · espacio reservado 2'),(22.0,'Trono procesional · espacio reservado 3')):
        peana(m,xc,y,5.2,3.0,.42,0,t,False)
        for sx in(-1.9,0,1.9):
            for sy in(-1,1):carril(m,xc+sx,y+sy*3.0,zl,(xc+sx*.8,y,.9),62,42)
        for q in(-1,1):                                                          # catenaria: postes y cordón
            P0=[(xc-3.3,y+q*2.15),(xc-1.1,y+q*2.15),(xc+1.1,y+q*2.15),(xc+3.3,y+q*2.15)]
            for p in P0:o.pon('laton',torno([(0,0),(.13,0),(.13,.012),(.03,.03),(.016,.05),(.016,.88),(.03,.90),(.028,.95),(0,.97)],20).mueve(*p,0));o.tope(p[0]-.08,p[1]-.08,p[0]+.08,p[1]+.08,1.)
            for p,r in zip(P0,P0[1:]):o.pon('terciopelo',tubo([(p[0]+(r[0]-p[0])*k,p[1],.86-.16*np.sin(np.pi*k)) for k in np.linspace(0,1,13)],.018,8),BURD);o.tope(p[0],p[1]-.04,r[0],p[1]+.04,.9)
    maqueta(m,xc,3.75);[carril(m,xc+sx,1.2,zl,(xc+sx*.7,3.75,.9),60,46) for sx in(-1.4,0,1.4)];[carril(m,xc+sx,6.3,zl,(xc+sx*.7,3.75,.9),46,46) for sx in(-1,1)]
    for y in(9.2,15.6,22.0):panel(m,L-.13,y,2.3,-90,1.5,1.2,{9.2:'La sala de tronos',15.6:'Llevar un trono',22.0:'Cuidar el patrimonio'}[y],'Texto pendiente de la Cofradía');carril(m,L-1.9,y,zl,(L-.13,y,1.8),30,34)
    for y in(12.4,18.8):banco(m,8.2,y,90,1.8)
    # galería: tres salas de 6 m
    G=4.0;c.zt=G;s1,s2=8.8,17.2
    for y0,y1,t,hu in((Y0,s1-.08,(.40,.41,.43),{'d':[(2.8-Y0,5.6-Y0,0,3.0)],'b':[(g1-.1-4.2,g1-.1-2.6,0,2.6)]}),(s1+.08,s2-.08,(.46,.17,.17),{'d':[(11.8-s1-.08,14.6-s1-.08,0,3.0)],'f':[(2.6-I,4.2-I,0,2.6)],'b':[(g1-.1-4.2,g1-.1-2.6,0,2.6)]}),(s2+.08,Y1,(.33,.38,.41),{'d':[(19.6-s2-.08,22.4-s2-.08,0,3.0)],'f':[(2.6-I,4.2-I,0,2.6)]})):
        nave(I,y0,g1-.1,y1,G,{'*':'enlucido'},{'*':t},hu);techo(I,y0,g1-.1,y1,G,(.62,.61,.59));c.suelo(I,y0,g1-.1,y1,'roble_suelo',tinte=(.92,.88,.84))
        for u in(I+.16,g1-.26):o.pon('bombilla',caja(.05,y1-y0-1.2,.02,.002,1).mueve(u,(y0+y1)/2,G-.10),lm=False);o.luz(u+(.06 if u<3 else -.06),(y0+y1)/2,G-.16,34,3600,.05,'A',lx=.08,ly=y1-y0-1.4)
    for y in(s1,s2):
        muro(I,y-.08,2.6,y+.08);muro(4.2,y-.08,g1-.1,y+.08);c.suelo(2.6,y-.08,4.2,y+.08,'granito')
        for e,n in((2.6,1),(4.2,-1)):o.pon('piedra',P_([(e,y-.08,0),(e,y+.08,0),(e,y+.08,2.6),(e,y-.08,2.6)],(n,0,0)))
        o.pon('piedra',P_([(2.6,y-.08,2.6),(4.2,y-.08,2.6),(4.2,y+.08,2.6),(2.6,y+.08,2.6)],(0,0,-1)))
    # sala 1: imágenes (hornacinas con peana vacía)
    for i,y in enumerate((2.1,4.5,6.9)):
        peana(m,.95,y,.9,.9,1.05,90,'Imagen · espacio reservado %d'%(i+1),False);o.pon('blanco',caja(.05,1.5,3.1,.004,1).mueve(I+.03,y,.25),(.10,.105,.115));carril(m,3.0,y,G,(.95,y,1.7),46,34)
        for q in(-1,1):o.pon('laton',caja(.03,.018,3.1,.003,1).mueve(I+.06,y+q*.75,.25))
    banco(m,3.9,7.4,90 if False else 0,1.6);panel(m,3.4,Y0+.0,2.3,180,1.6,1.2,'Imágenes','Colección pendiente de incorporar');carril(m,3.4,2.2,G,(3.4,Y0,1.8),24,34)
    # sala 2: hábitos y bordados
    for i,y in enumerate((10.2,11.7,13.2,14.7)):maniqui(m,.95,y,90);carril(m,2.7,y,G,(.95,y,1.3),34,32)
    o.pon('granito',caja(1.15,6.2,.14,.008,1).mueve(.95,12.45,0),(.5,.48,.46));o.rotulos.append(dict(texto='Hábitos y bordados · espacio reservado',x=1.53,y=12.45,z=.02,g=90,w=3,d=0,frente=True))
    vitrina(m,3.4,16.6,0,2.2,.62,2.3,.75,'Bordados · espacio reservado',0);vitrina(m,5.75,10.1,-90,1.5,.62,2.3,.75,'Estandartes · espacio reservado',0);banco(m,3.6,12.9,90,1.8)
    # sala 3: orfebrería
    for y in(18.9,21.0,23.1,25.0):vitrina(m,.78,y,90,1.5,.62)
    vitrina(m,3.3,23.6,0,1.2,.9,2.15,.85);vitrina(m,3.3,20.6,0,1.2,.9,2.15,.85);panel(m,5.0,Y1,2.3,0,1.4,1.1,'Orfebrería','Colección pendiente de incorporar')
    for y in(18.9,22.2,25.2):carril(m,4.6,y,G,(3.3,y,.4),26,60)
    for y in(4.5,13.0,21.5):carril(m,3.4,y,G,(3.4,y+.6,0),22,80)
    return o
from casa import P_
VISTAS=[('recepcion',0,(26.6,1.0,1.65),(21.0,8.4,1.4),85),('gran_sala',0,(18.2,1.4,1.7),(10.5,16,1.3),85),('gran_sala2',0,(7.4,25.4,1.7),(15,8,1.2),85),('imagenes',0,(5.8,1.2,1.65),(1.0,6.2,1.4),85),('habitos',0,(5.4,16.2,1.65),(1.2,10.8,1.2),85),('orfebreria',0,(5.6,18.0,1.65),(1.4,24.2,1.2),85),('conservacion',0,(27.6,16.6,1.65),(21,10.6,1.1),85),('almacen',0,(27.6,18.2,1.65),(21.5,24.5,1.2),85)]
if __name__=='__main__':
    o=museo();t=o.total();print('triángulos',sum(t.values()),'materiales',len(t),'muros',len(o.muros),'topes',len(o.topes),'sitios',len(o.sitios),'luces',len(o.luces),'rótulos',len(o.rotulos))
