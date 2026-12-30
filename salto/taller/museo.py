# Museo de la Cofradía: primera propuesta interior (FICTICIA, pendiente de aprobación) dentro de las dos naves contiguas a la vivienda.
# Envolvente: «talleres» (19,26 m de frente) y «naveBlanca» (9,15 m) de mise41/edificios41.js. X: a lo largo de la fachada, Y: hacia el fondo.
# Operación Patrimonio (30-12-2026): arquitectura, altares museográficos y soportes. El patrimonio no se modela aquí: lo coloca patrimonio45/piezas45.js en los anclajes de patrimonio45/colocacion45.mjs. La maqueta sale de city.json.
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
    o.pon('bombilla',en(caja(w-.12,.03,.006,.002,1).mueve(0,-d/2+.06,h-.094),x,y,0,g),lm=False);a=np.radians(g);o.luz(x+(d/2-.06)*np.sin(a),y-(d/2-.06)*np.cos(a),h-.11,24*w,4000,.05,'A',lx=w-.12,ly=.03,g=g);m.huella(x,y,g,w,d,h);rot and o.rotulos.append(dict(texto=rot,x=round(x,3),y=round(y,3),z=base-.14,g=g,w=w,d=d,frente=True))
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
def atril(m,x,y,t,s):
    o=m.o;o.pon('metal',cil(.16,.012,24).mueve(x,y,0),NEG);o.pon('metal',tubo([(x,y,.012),(x,y,.96)],.014,10),NEG);p=caja(.62,.02,.30,.003,1).mueve(0,0,-.15).mueve(0,0,0,rx=-55).mueve(x,y,1.02);o.pon('metal',p,NEG);o.tope(x-.2,y-.12,x+.2,y+.12,1.1);o.rotulos.append(dict(texto=t,sub=s,x=round(x,3),y=round(y,3),z=1.02,g=0,w=.60,h=.28,panel=True,atril=True))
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
    panel(m,mx,rec-.09,3.35,0,4.2,1.0,'MUSEO DE LA MISERICORDIA','Distribución provisional, pendiente de aprobación');maqueta(m,25.95,6.35,2.7,2.05);carril(m,24.6,4.6,Z,(25.7,6.2,.9),34,46);carril(m,27.2,4.6,Z,(26.3,6.2,.9),34,46);banco(m,22.3,1.0,180,1.8);m.planta(27.55,.95,1.9,5);m.planta(19.95,.95,1.7,6)
    for i,(t,s) in enumerate((('Exposición','Tronos · Altares · Hábitos · Enseres'),('Conservación','Acceso restringido'))):panel(m,X1-.01,6.6+i*1.25,2.05,-90,1.0,1.35,t,s,True)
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
    # ---------------- nave alta: gran sala de tronos, con el portón azul de la fachada como salida real (5,2 × 4,2 m)
    g1=6.4;H1=Y1;xc=(g1+L)/2;PX0,PX1=13.3,18.5;NEGRO=(.115,.112,.11);CARB=(.17,.165,.16);ORO=(1,1,1);ROJO=(.42,.045,.055)
    nave(g1+.1,Y0,L-.12,H1,S,{'*':'enlucido','b':'piedra'},{'*':CARB,'b':(.92,.89,.85)},{'d':[(2.52-Y0,5.72-Y0,0,3.0)],'f':[(PX0-g1-.1,PX1-g1-.1,0,4.2)],'i':[(H1-22.4,H1-19.6,0,3.0),(H1-14.6,H1-11.8,0,3.0),(H1-5.6,H1-2.8,0,3.0)]})
    c.suelo(g1-.1,Y0,L-.12,H1,'porcelanico',tinte=(.36,.345,.33));c.suelo(L-.12,2.52,a,5.72,'granito',tinte=(.80,.78,.75))
    for y0,y1 in((2.8,5.6),(11.8,14.6),(19.6,22.4)):
        for e,n in((y0,1),(y1,-1)):o.pon('piedra',P_([(g1-.1,e,0),(g1+.1,e,0),(g1+.1,e,3.0),(g1-.1,e,3.0)],(0,n,0)))
        o.pon('piedra',P_([(g1-.1,y0,3.0),(g1+.1,y0,3.0),(g1+.1,y1,3.0),(g1-.1,y1,3.0)],(0,0,-1)))
        # cerco de piedra y filo dorado alrededor del paso
        for q,e in((-1,y0),(1,y1)):o.pon('piedra',caja(.07,.22,3.22,.006,1).mueve(g1+.135,e+q*.11,0),(.95,.92,.88));o.pon('laton',caja(.012,.014,3.24,.002,1).mueve(g1+.176,e+q*.225,0))
        o.pon('piedra',caja(.07,y1-y0,.22,.006,1).mueve(g1+.135,(y0+y1)/2,3.0),(.95,.92,.88));o.pon('laton',caja(.012,y1-y0+.46,.014,.002,1).mueve(g1+.176,(y0+y1)/2,3.225))
    for u0,u1 in((Y0,2.8),(5.6,11.8),(14.6,19.6),(22.4,Y1)):muro(g1-.1,u0,g1+.1,u1)
    for y0,y1 in((2.8,5.6),(11.8,14.6),(19.6,22.4)):muro(g1-.1,y0,g1+.1,y1,3.0)
    for e,n in((2.52,1),(5.72,-1)):o.pon('piedra',P_([(L-.12,e,0),(a,e,0),(a,e,3.0),(L-.12,e,3.0)],(0,n,0)))
    o.pon('piedra',P_([(L-.12,2.52,3.0),(a,2.52,3.0),(a,5.72,3.0),(L-.12,5.72,3.0)],(0,0,-1)))
    # portón de tronos visto por dentro: cuatro hojas de chapa azul, como en la fachada, con bastidor negro
    for i in range(4):
        w=(PX1-PX0)/4;u=PX0+w*(i+.5);o.pon('blanco',caja(w-.03,.05,4.14,.004,1).mueve(u,.13,.02),(.12,.25,.42))
        for k in range(6):o.pon('blanco',caja(.030,.03,4.06,.004,1).mueve(u-w/2+w*(k+.5)/6,.165,.05),(.105,.22,.38))
        for z in(.35,2.05,3.85):o.pon('metal',caja(w-.05,.035,.09,.004,1).mueve(u,.185,z),NEG)
    for q,x in((-1,PX0),(1,PX1)):o.pon('metal',caja(.10,.30,4.2,.005,1).mueve(x+q*-.05,.15,0),NEG)
    o.pon('metal',caja(PX1-PX0,.30,.10,.005,1).mueve((PX0+PX1)/2,.15,4.11),NEG);o.pon('laton',tubo([(15.80,.235,.95),(15.80,.235,1.45)],.014,10));o.pon('laton',tubo([(16.00,.235,.95),(16.00,.235,1.45)],.014,10))
    for x in(PX0,PX1):o.pon('granito',cuadro((x,0,0),(x,Y0,0),(x,Y0,4.2),(x,0,4.2)) if x==PX0 else cuadro((x,Y0,0),(x,0,0),(x,0,4.2),(x,Y0,4.2)),(.3,.3,.3))
    # techo negro con cerchas de madera oscura
    techo(g1+.1,Y0,L-.12,H1,S+.35,(.16,.155,.15))
    for (p,q,n) in(((g1+.1,Y0),(L-.12,Y0),(0,1,0)),((L-.12,H1),(g1+.1,H1),(0,-1,0)),((g1+.1,H1),(g1+.1,Y0),(1,0,0)),((L-.12,Y0),(L-.12,H1),(-1,0,0))):o.pon('enlucido',P_([(*p,S),(*q,S),(*q,S+.35),(*p,S+.35)],n),(.13,.125,.12))
    for i in range(9):o.pon('nogal',caja(L-g1-.22,.18,.34,.010,1).mueve(xc,1.9+i*2.9,S-.02),(.62,.55,.50),veta=0)
    for u in(9.0,12.8,16.6):o.pon('metal',caja(.05,H1-Y0-.6,.05,.003,1).mueve(u,(Y0+H1)/2,S-.16),NEG)
    # zócalo alto de listones de nogal en los dos costados y luz rasante escondida detrás
    def listones(y0,y1,x,s,h=3.0):
        o.pon('nogal',caja(.02,y1-y0,h,.002,1).mueve(x+s*.012,(y0+y1)/2,0),(.40,.36,.33),veta=2)
        n=int((y1-y0)/.12)
        for k in range(n):o.pon('nogal',caja(.045,.065,h,.004,1).mueve(x+s*.045,y0+(k+.5)*(y1-y0)/n,0),(.70,.62,.56),veta=2)
        o.pon('laton',caja(.05,y1-y0,.02,.002,1).mueve(x+s*.045,(y0+y1)/2,h))
    for y0,y1 in((6.1,11.3),(15.1,19.1),(22.9,Y1)):listones(y0,y1,g1+.1,1)
    for u in(g1+.32,L-.34):
        o.pon('bombilla',caja(.05,H1-Y0-2,.02,.003,1).mueve(u,(Y0+H1)/2,S-.10),lm=False)
        for y in(5.,11.,17.,23.):o.luz(u,y,S-.14,58,3200,.05,'A',lx=.10,ly=5.5)
    # cabecera: piedra entre dos colgaduras de terciopelo rojo
    def colgadura(x,y,w,h,g=0,amp=.045,k=9):
        n=k*8;f=lambda u,v:((u-.5)*w,-(.055+amp*np.sin(u*2*np.pi*k)*(1-.25*v)+.012*np.sin(u*17+v*5)),h*v);p=rejilla(f,n,8,doble=True);o.pon('terciopelo',en(p,x,y,0,g),ROJO,veta=2);o.pon('laton',en(tubo([(-w/2-.08,-.06,h+.02),(w/2+.08,-.06,h+.02)],.018,10),x,y,0,g))
        for q in(-1,1):o.pon('laton',en(cil(.034,.05,14).mueve(q*(w/2+.10),-.06,h-.005),x,y,0,g))
    for x in(8.3,17.4):colgadura(x,H1,2.6,5.0)
    # sitio de los dos tronos: losa negra enrasada con filete dorado, sin escalón, para que puedan salir rodando o a hombros hacia el portón
    for x,lw,ld,y in((15.9,3.3,7.4,12.1),(9.75,2.9,6.6,11.7)):
        o.pon('marmol',cuadro((x-lw/2,y-ld/2,.004),(x+lw/2,y-ld/2,.004),(x+lw/2,y+ld/2,.004),(x-lw/2,y+ld/2,.004)),(.13,.125,.12),desvio=False)
        for q in(-1,1):o.pon('laton',caja(.02,ld,.006,.001,1).mueve(x+q*lw/2,y,.002));o.pon('laton',caja(lw+.02,.02,.006,.001,1).mueve(x,y+q*ld/2,.002))
        o.oculto=getattr(o,'oculto',[])
    # sombra de los tronos en el horneado: volúmenes que no se exportan
    for x,y,w,d,z0,z1 in((15.9,12.1,2.3,4.3,.42,1.25),(9.75,11.7,2.0,2.9,.22,.72)):o.pon('oculto',caja(w,d,z1-z0,.01,1).mueve(x,y,z0),(.55,.42,.22) if x>12 else (.6,.6,.6),lm=False)
    for x,ps in((15.9,(-.9,-.3,.3,.9)),(9.75,(-.99,-.33,.33,.99))):
        for p in ps:o.pon('oculto',caja(.12,6.2 if x>12 else 5.6,.2,.01,1).mueve(x+p,12.1 if x>12 else 11.7,.02),(.1,.1,.1),lm=False)
    o.pon('oculto',caja(1.5,1.5,1.6,.01,1).mueve(15.9,12.1,1.25),(.25,.2,.15),lm=False)
    zl=S-.18
    for x,y in((15.9,12.1),(9.75,11.7)):
        for sy in(-3.4,0,3.4):
            for q in(-1,1):carril(m,x+q*2.0,y+sy,zl,(x,y+sy*.45,1.0),66,38)
        carril(m,x,y-5.2,zl,(x,y-1.2,1.3),80,30)
    # catenaria: postes de latón y cordón de terciopelo. Los de delante son móviles; por ahí sale el trono
    def catenaria(P0):
        for p in P0:o.pon('laton',torno([(0,0),(.13,0),(.13,.012),(.03,.03),(.016,.05),(.016,.88),(.03,.90),(.028,.95),(0,.97)],20).mueve(*p,0));o.tope(p[0]-.08,p[1]-.08,p[0]+.08,p[1]+.08,1.)
        for p,r in zip(P0,P0[1:]):o.pon('terciopelo',tubo([(p[0]+(r[0]-p[0])*k,p[1]+(r[1]-p[1])*k,.86-.16*np.sin(np.pi*k)) for k in np.linspace(0,1,13)],.018,8),ROJO)
    for x,y,w,d in((15.9,12.1,2.0,3.95),(9.75,11.7,1.75,3.55)):
        catenaria([(x-w,y+d),(x-w,y+d/3),(x-w,y-d/3),(x-w,y-d),(x,y-d),(x+w,y-d),(x+w,y-d/3),(x+w,y+d/3),(x+w,y+d),(x,y+d),(x-w,y+d)]);o.tope(x-w,y-d,x+w,y+d,1.3)
    for x,t,s,y in((15.9,'Trono del Santísimo Ecce-Homo','Sin la imagen: el titular está en la Capilla',7.75),(9.75,'Trono de Nuestra Señora de la Clemencia','Sin las imágenes: la titular está en la Capilla',7.75)):atril(m,x,y,t,s)
    # muro cronológico: solo hechos con fuente en el catálogo del Museo Digital de la Cofradía (patrimonio45/historia45.mjs)
    o.pon('blanco',caja(.05,18.6,2.35,.004,1).mueve(L-.145,16.4,.75),NEGRO);o.pon('laton',caja(.012,18.6,.018,.002,1).mueve(L-.176,16.4,1.35))
    for y in np.arange(8.3,25.5,2.1):o.pon('laton',cil(.032,.012,18).mueve(0,0,0,ry=-90).mueve(L-.176,y,1.359));carril(m,L-1.5,y,zl,(L-.15,y,1.7),30,36)
    for y in(9.4,16.4,23.4):pass
    for y in(18.6,):banco(m,12.8,y,0,2.2)
    # reserva del trono antiguo: suelo libre. El rectángulo ajustable lo dibuja el juego; aquí solo la luz, más baja
    for q in(-1,1):carril(m,12.8+q*2.2,20.6,zl,(12.8+q*1.0,22.6,0),40,46)
    atril(m,12.8,20.0,'Trono antiguo','Espacio reservado. Vacío hasta tener fotografías y medidas')
    # ---------------- galería: altares, hábitos y enseres
    G=4.0;c.zt=G;s1,s2=8.8,17.2
    for y0,y1,t,hu in((Y0,s1-.08,(.20,.195,.19),{'d':[(2.8-Y0,5.6-Y0,0,3.0)],'b':[(g1-.1-4.2,g1-.1-2.6,0,2.6)]}),(s1+.08,s2-.08,(.26,.050,.055),{'d':[(11.8-s1-.08,14.6-s1-.08,0,3.0)],'f':[(2.6-I,4.2-I,0,2.6)],'b':[(g1-.1-4.2,g1-.1-2.6,0,2.6)]}),(s2+.08,Y1,(.15,.147,.143),{'d':[(19.6-s2-.08,22.4-s2-.08,0,3.0)],'f':[(2.6-I,4.2-I,0,2.6)]})):
        nave(I,y0,g1-.1,y1,G,{'*':'enlucido'},{'*':t},hu);techo(I,y0,g1-.1,y1,G,(.20,.195,.19));c.suelo(I,y0,g1-.1,y1,'roble_suelo',tinte=(.52,.46,.41))
        for u in(I+.16,g1-.26):o.pon('bombilla',caja(.03,y1-y0-1.2,.016,.002,1).mueve(u,(y0+y1)/2,G-.10),lm=False);o.luz(u+(.06 if u<3 else -.06),(y0+y1)/2,G-.16,26,3100,.05,'A',lx=.08,ly=y1-y0-1.4)
    for y in(s1,s2):
        muro(I,y-.08,2.6,y+.08);muro(4.2,y-.08,g1-.1,y+.08);c.suelo(2.6,y-.08,4.2,y+.08,'granito')
        for e,n in((2.6,1),(4.2,-1)):o.pon('piedra',P_([(e,y-.08,0),(e,y+.08,0),(e,y+.08,2.6),(e,y-.08,2.6)],(n,0,0)))
        o.pon('piedra',P_([(2.6,y-.08,2.6),(4.2,y-.08,2.6),(4.2,y+.08,2.6),(2.6,y+.08,2.6)],(0,0,-1)))
    # sala 1: dos altares museográficos (propuesta nueva, no copia de ningún altar real)
    def altar(y,t,s):
        x=I;K=lambda mat,p,tin=(1,1,1),**k:o.pon(mat,en(p,x,y,0,90),tin,**k)      # en local: +y hacia el muro, x a lo largo del muro
        MAD=(.55,.49,.44);W=2.9
        K('piedra',caja(W+.5,1.75,.15,.012,2).mueve(0,-.875,0),(.92,.89,.85));K('piedra',caja(W+.1,1.35,.15,.012,2).mueve(0,-.675,.15),(.92,.89,.85))
        # cuerpo de madera oscura: dos pilastras cajeadas, entablamento y frontón recto
        for q in(-1,1):
            K('nogal',caja(.36,.34,.26,.010,2).mueve(q*1.18,-.18,.30),MAD);K('nogal',caja(.30,.28,2.52,.008,2).mueve(q*1.18,-.16,.56),MAD,veta=2);K('nogal',caja(.38,.36,.12,.012,2).mueve(q*1.18,-.18,3.08),MAD)
            for e in(-1,1):K('laton',caja(.012,.012,2.2,.002,1).mueve(q*1.18+e*.095,-.305,.72))
            for z in(.72,2.92):K('laton',caja(.20,.012,.012,.002,1).mueve(q*1.18,-.305,z))
        K('nogal',caja(2.86,.40,.10,.012,2).mueve(0,-.20,3.20),MAD);K('nogal',caja(2.70,.30,.22,.008,2).mueve(0,-.16,3.30),MAD);K('nogal',caja(3.00,.48,.10,.016,2).mueve(0,-.24,3.52),MAD);K('laton',caja(2.72,.012,.018,.002,1).mueve(0,-.316,3.32));K('laton',caja(2.72,.012,.018,.002,1).mueve(0,-.316,3.49))
        # fondo de terciopelo capitoné liso y arco dorado
        K('terciopelo',caja(2.06,.04,2.64,.004,1).mueve(0,-.03,.56),ROJO)
        ar=[(-.92,-.07,.62),(-.92,-.07,2.15)]+[(-.92*np.cos(k),-.07,2.15+.92*np.sin(k)) for k in np.linspace(0,np.pi,25)][1:-1]+[(.92,-.07,2.15),(.92,-.07,.62)];K('laton',tubo(ar,.016,10))
        # mesa de altar y pedestal de la imagen
        K('marmol',caja(2.06,.62,.05,.008,2).mueve(0,-.42,1.02),(.95,.92,.88));K('nogal',caja(1.90,.52,.72,.008,2).mueve(0,-.42,.30),MAD);K('terciopelo',caja(1.50,.012,.56,.003,1).mueve(0,-.686,.38),ROJO)
        for z in(.38,.94):K('laton',caja(1.52,.012,.014,.002,1).mueve(0,-.692,z-.007))
        for q in(-1,1):K('laton',caja(.014,.012,.57,.002,1).mueve(q*.757,-.692,.38))
        K('nogal',caja(.86,.60,.10,.014,2).mueve(0,-.40,1.07),MAD);K('laton',caja(.87,.61,.012,.002,1).mueve(0,-.40,1.09))
        o.tope(I,y-1.7,I+1.75,y+1.7,1.2);carril(m,3.0,y-1.0,G,(I+.4,y,2.0),50,34);carril(m,3.0,y+1.0,G,(I+.4,y,2.0),50,34);carril(m,2.6,y,G,(I+.5,y,.8),22,40)
        o.rotulos.append(dict(texto=t,x=I+.70,y=y,z=.33,g=90,w=1.5,d=0,frente=True));panel(m,I,y+(1.95 if y<4 else -1.95),1.95,90,.62,.95,t.split(' ')[-1] if len(t)<12 else ' '.join(t.split(' ')[1:]),s)
    altar(2.45,'Santa María Magdalena','Imagen pendiente de aprobación');altar(6.65,'San Juan Evangelista','Imagen pendiente de aprobación')
    banco(m,4.3,7.6,0,1.6)
    # sala 2: hábitos de nazareno a la izquierda y mujeres del cortejo a la derecha, sobre tarimas negras
    def tarima(x,y,w,d,h=.16):o.pon('nogal',caja(w,d,h-.02,.008,1).mueve(x,y,0),(.30,.27,.25));o.pon('terciopelo',caja(w-.05,d-.05,.02,.004,1).mueve(x,y,h-.02),(.11,.105,.10));o.pon('laton',caja(w+.01,d+.01,.012,.002,1).mueve(x,y,h-.045));o.tope(x-w/2,y-d/2,x+w/2,y+d/2,1.2)
    tarima(1.05,13.0,1.35,7.4)
    for y in(10.0,11.75,13.0,14.25,16.0):carril(m,3.1,y,G,(1.0,y,1.35),44,32)
    for y in(10.875,12.4,13.6,15.125):o.pon('oculto',caja(.45,.45,1.6,.01,1).mueve(1.05,y,.16),(.08,.05,.05),lm=False)
    tarima(5.55,10.2,1.2,2.5);tarima(5.55,16.0,1.2,1.9)
    for y in(9.6,10.8,16.0):carril(m,3.7,y,G,(5.5,y,1.35),40,32);o.pon('oculto',caja(.42,.36,1.5,.01,1).mueve(5.55,y,.16),(.05,.05,.05),lm=False)
    o.rotulos.append(dict(texto='Hábitos de la Cofradía',x=1.735,y=13.0,z=.045,g=90,w=2.2,d=0,frente=True));o.rotulos.append(dict(texto='Mujeres del cortejo',x=4.94,y=10.2,z=.045,g=-90,w=1.6,d=0,frente=True));o.rotulos.append(dict(texto='Mantilla · propuesta',x=4.94,y=16.0,z=.045,g=-90,w=1.6,d=0,frente=True))
    banco(m,3.3,13.0,90,1.8)
    # sala 3: enseres. Corona en vitrina exenta; Cruz de Guía y faroles sobre peana mural; vitrinas de piezas del hábito
    vitrina(m,3.3,21.6,0,1.15,1.15,2.25,.95,None,0)
    for q in(-1,1):carril(m,3.3+q*1.5,20.2,G,(3.3,21.6,1.35),46,28)
    carril(m,3.3,23.4,G,(3.3,21.6,1.35),40,28)
    tarima(3.2,25.55,4.6,1.1);o.pon('terciopelo',caja(4.4,.03,3.5,.004,1).mueve(3.2,Y1-.02,.2),ROJO);[o.pon('laton',caja(.02,.02,3.5,.002,1).mueve(3.2+q*2.2,Y1-.05,.2)) for q in(-1,1)]
    for x in(1.7,3.2,4.7):carril(m,x,23.4,G,(x,25.7,1.9),44,30)
    vitrina(m,.70,19.0,90,1.6,.62,2.15,.85,None,0);vitrina(m,.70,22.6,90,1.6,.62,2.15,.85,None,0)
    o.rotulos.append(dict(texto='Corona de la Clemencia',x=3.3,y=21.6-.575,z=.70,g=0,w=1.1,d=0,frente=True));o.rotulos.append(dict(texto='Hachón, medalla y escudo',x=1.01,y=19.0,z=.62,g=90,w=1.4,d=0,frente=True));o.rotulos.append(dict(texto='Capirote y cíngulo',x=1.01,y=22.6,z=.62,g=90,w=1.4,d=0,frente=True));o.rotulos.append(dict(texto='Cruz de Guía y faroles',x=3.2,y=24.99,z=.045,g=0,w=2.0,d=0,frente=True))
    for y in(4.5,13.0,19.0):carril(m,3.4,y,G,(3.4,y+.6,0),18,80)
    return o
from casa import P_
VISTAS=[('recepcion',0,(26.6,1.0,1.65),(21.0,8.4,1.4),85),('gran_sala',0,(18.4,1.3,1.8),(11.5,14,1.2),88),('gran_sala2',0,(7.4,25.4,1.8),(15,9,1.2),88),('porton',0,(12.8,17.5,1.8),(15.9,.3,1.9),85),('altares',0,(5.9,1.0,1.65),(.6,5.6,1.7),88),('habitos',0,(5.0,16.9,1.7),(1.6,10.8,1.1),88),('enseres',0,(5.8,18.0,1.65),(1.8,24.6,1.3),88)]
if __name__=='__main__':
    o=museo();t=o.total();print('triángulos',sum(t.values()),'materiales',len(t),'muros',len(o.muros),'topes',len(o.topes),'sitios',len(o.sitios),'luces',len(o.luces),'rótulos',len(o.rotulos))
