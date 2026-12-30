# Vivienda del presidente: casa situada a la izquierda de la capilla de la Misericordia (la «villa» de mise41/edificios41.js).
# El volumen, los huecos y las alturas salen de esa fachada; la distribución es ficticia y cabe dentro. X: a lo largo de la fachada, Y: hacia el fondo.
from casco import *
ANCHO,FONDO,ALTO=11.52,10.45,3.05
def casa():
    o=Obra();c=Casco(o);m=c.m;I=.30;X0,X1,Y0,Y1=I,ANCHO-I,I,FONDO-I;a,b=4.90,7.20                 # tabiques largos
    CREMA=(1,.985,.955);SALVIA=(.77,.82,.77);AZUL=(.36,.47,.56);ROSA=(.95,.86,.80)
    ext=lambda h,mats={},t=B:h
    def fachadas(hf,hd,hb,hi,tr):                                        # tr: tramos con su material y tinte por fachada
        for (p,q,H_),lado in zip([((X0,Y0),(X1,Y0),hf),((X1,Y0),(X1,Y1),hd),((X1,Y1),(X0,Y1),hb),((X0,Y1),(X0,Y0),hi)],'fdbi'):
            for u0,u1,mat,t in tr[lado]:
                d=np.subtract(q,p)/np.linalg.norm(np.subtract(q,p));c.cara(np.add(p,d*u0),np.add(p,d*u1),[(h[0]-u0,h[1]-u0,h[2],h[3]) for h in H_ if h[0]>=u0-.01 and h[1]<=u1+.01],mat,t)
        for r in((0,0,ANCHO,Y0),(0,Y1,ANCHO,FONDO),(0,0,X0,FONDO),(X1,0,ANCHO,FONDO)):o.muros.append([o.planta,*r,0,9])
    # ---------------------------------------------------------------- planta baja
    o.planta=0;P=2.06
    fachadas([(.65,3.55,.95,2.40),(4.88,6.13,0,2.25),(7.25,10.15,.95,2.40)],[(1.6,4.0,.95,2.35),(6.3,8.7,.95,2.35)],[(2.45,3.75,1.0,2.3),(6.4,7.7,1.0,2.3)],[(1.4,3.6,.95,2.35)],
        dict(f=[(0,a-.05-X0,'enlucido',CREMA),(a+.05-X0,b-.05-X0,'enlucido',CREMA),(b+.05-X0,X1-X0,'enlucido',SALVIA)],d=[(0,4.05-Y0,'enlucido',SALVIA),(4.15-Y0,Y1-Y0,'enlucido',CREMA)],b=[(0,X1-b-.05,'azulejo',B),(X1-b+.05,X1-a-.05,'enlucido',CREMA),(X1-a+.05,X1-X0,'enlucido',CREMA)],i=[(0,Y1-5.75,'enlucido',CREMA),(Y1-5.75,Y1-Y0,'enlucido',CREMA)]))
    for w,cx in((2.9,2.4),(2.9,9.0)):c.ventana((cx,Y0),180,w,.95,2.40,hojas=4 if w>2 else 2,cort=((.90,.87,.80) if cx<5 else (.55,.60,.55),True))
    c.ventana((X1,3.1),-90,2.4,.95,2.35,hojas=3,cort=((.55,.60,.55),True));c.ventana((X1,7.8),-90,2.4,.95,2.35,hojas=3)
    c.ventana((X1-3.1,Y1),0,1.3,1.0,2.3);c.ventana((X1-7.05,Y1),0,1.3,1.0,2.3,cort=((.90,.87,.80),False));c.ventana((X0,Y1-2.5),90,2.2,.95,2.35,hojas=3,cort=((.90,.87,.80),True))
    # tabiques: salón-comedor | recibidor | despacho y cocina | aseo
    c.tabique((a,Y0),(a,Y1),huecos=[(.45,1.95,0,2.25,'V'),(6.95,8.05,0,2.25,'V')],tintes=(CREMA,CREMA))
    c.tabique((b,Y0),(b,Y1),huecos=[(1.55,2.41,0,P,'P'),(5.75,7.15,0,2.25,'V')],tintes=(CREMA,CREMA));c.tabique((b+.05,4.1),(X1,4.1),mats=('enlucido','enlucido'),tintes=(CREMA,SALVIA))
    c.tabique((a+.05,8.55),(b-.05,8.55),huecos=[(1.25,2.05,0,P,'P')],mats=('azulejo','enlucido'),tintes=(B,CREMA),rod=(False,True))
    for r,mt,v in(((X0,Y0,a-.05,Y1),'roble_suelo',1),((a-.05,.75,a+.05,2.25),'roble_suelo',1),((a-.05,7.25,a+.05,8.35),'roble_suelo',1),((b+.05,Y0,X1,4.05),'roble_suelo',1),((b-.05,1.85,b+.05,2.71),'roble_suelo',1),((a+.05,Y0,b-.05,8.50),'porcelanico',1),((b-.05,6.05,b+.05,7.45),'porcelanico',1),((b+.05,4.15,X1,Y1),'porcelanico',1),((a+.05,8.50,b-.05,Y1),'porcelanico',0)):c.suelo(*r,mt,v)
    HX,HY0,HY1=a+1.02,2.45,6.75                                           # hueco de escalera
    for r in((X0,Y0,a-.05,Y1),(HX,Y0,b-.05,8.5),(a+.05,Y0,HX,HY0),(a+.05,HY1,HX,8.5),(b+.05,Y0,X1,4.05),(b+.05,4.15,X1,Y1),(a+.05,8.6,b-.05,Y1)):c.techo(*r)
    o.pon('enlucido',cuadro((HX,HY0,H),(HX,HY1,H),(HX,HY1,ALTO),(HX,HY0,ALTO)));o.pon('enlucido',cuadro((a+.05,HY0,H),(HX,HY0,H),(HX,HY0,ALTO),(a+.05,HY0,ALTO)));o.pon('enlucido',cuadro((HX,HY1,H),(a+.05,HY1,H),(a+.05,HY1,ALTO),(HX,HY1,ALTO)))
    # puerta de entrada (fija por dentro: la hoja la mueve el juego) y su cerco
    for q in(-1,1):o.pon('nogal',caja(.07,.30,2.25,.006,1).mueve(5.80+q*.59,.15,0),(1.3,1.2,1.1))
    o.pon('nogal',caja(1.25,.30,.07,.006,1).mueve(5.80,.15,2.18),(1.3,1.2,1.1));c.suelo(5.2,0,6.4,Y0,'granito')
    # Escalera: 17 contrahuellas de 17,9 cm, huella de roble y barandilla de vidrio y acero
    n=17;hu=(HY1-HY0)/(n-1);ch=ALTO/n
    for i in range(n-1):
        y=HY0+hu*i;o.pon('roble',caja(HX-a-.05,hu+.03,.045,.010,2).mueve((HX+a+.05)/2,y+hu/2-.015,ch*(i+1)-.045),(1.02,1,.98),veta=0);o.pon('blanco',caja(HX-a-.05,.015,ch-.045,.001,1).mueve((HX+a+.05)/2,y+.012,ch*i),BL)
    pend=ALTO/n/hu;tri=[(HY0+.02,0),(HY1,0),(HY1,ALTO-.35),(HY0+.02,.0)]
    o.pon('enlucido',P_([(HX,HY0+.03,0),(HX,HY1,0),(HX,HY1,ALTO-.05),(HX,HY0+.03,ch*.7)],(1,0,0)),CREMA,desvio=False);o.pon('enlucido',P_([(HX,HY1,0),(a+.05,HY1,0),(a+.05,HY1,ALTO-.05),(HX,HY1,ALTO-.05)],(0,1,0)),CREMA,desvio=False)
    o.pon('metal',tubo([(HX+.03,HY0-.02,.0),(HX+.03,HY0-.02,1.0),(HX+.03,HY1-.05,ALTO+.88)],.019,10),NEG);o.pon('cristal',P_([(HX+.03,HY0+.05,ch+.10),(HX+.03,HY1-.1,ALTO+.0),(HX+.03,HY1-.1,ALTO+.80),(HX+.03,HY0+.05,ch+.78)],(1,0,0),doble=True),lm=False)
    o.muros.append([0,HX-.02,HY0,HX+.05,HY1,0,1.]);o.muros.append([0,a+.05,HY1-.05,HX,HY1+.02,0,9]);o.tope(HX-.02,HY0+.1,HX+.06,HY1,9)
    # puerta de armario bajo la escalera
    o.pon('blanco',caja(.02,.62,1.72,.004,1).mueve(HX+.008,5.95,.06),BL);o.pon('laton',caja(.022,.012,.16,.004,1).mueve(HX+.03,5.72,.92))
    # Recibidor
    m.alfombra(6.0,1.35,1.55,1.05,(.30,.38,.42),(.80,.74,.62));m.comoda(6.93,4.05,-90,1.15,.80,.36,2,2);m.espejo(b-.055,4.05,1.62,-90,.78,.78,True);m.lampara_mesa(6.93,3.68,.80,.42);m.jarron(6.93,4.38,.80,.24,(.30,.42,.46),True,4);m.cuadro(b-.055,5.35,1.55,-90,.50,.66,8);m.planta(6.90,8.18,1.35,5)
    m.colgante(6.0,1.35,H,.62,.24,34,forma='globo');m.foco(6.55,4.05,H,9);m.foco(6.55,6.4,H,9);m.foco(5.6,7.7,H,9)
    # Salón
    pan=.62
    m.chimenea(X0+.21,3.05,90,H,1.55);o.pon('piedra',P_([(X0+.012,1.95,1.39),(X0+.012,4.15,1.39),(X0+.012,4.15,H),(X0+.012,1.95,H)],(1,0,0)),(1.04,1.03,1.02),veta=1,desvio=False);o.pon('piedra',P_([(X0+.012,1.95,0),(X0+.012,4.15,0),(X0+.012,4.15,1.39),(X0+.012,1.95,1.39)],(1,0,0)),(1.04,1.03,1.02),veta=1,desvio=False)
    m.cuadro(X0+.016,3.05,1.98,90,1.35,.76,0,'nogal');m.jarron(X0+.20,2.42,1.39,.26,(.25,.30,.27),True,1);m.jarron(X0+.20,3.72,1.39,.18,(.62,.34,.24),False);m.jarron(X0+.20,3.50,1.39,.12,(.80,.74,.62),False)
    m.alfombra(2.35,3.05,3.0,2.5,(1,.985,.95),(.42,.50,.52));m.sofa(3.72,3.05,-90,2.35,(.74,.72,.68),3,coj=(AZ,TERR));m.sofa(2.30,4.62,0,1.75,(.74,.72,.68),2,coj=(MOST,AZ));m.butaca(1.75,1.38,158,(.42,.30,.20));m.mesita(2.25,3.02,0,.98);m.libros(2.08,2.85,.382,20,.10,.20,.15,8);m.jarron(2.42,3.16,.382,.17,(.86,.84,.80),True,9)
    m.lampara_pie(4.45,4.72);m.lampara_pie(1.02,1.02,1.55);m.planta(.72,4.72,1.75,11);m.colgante(2.35,3.05,H,.50,.27,40,forma='globo')
    m.cuadro(a-.055,3.45,1.62,-90,.62,.82,1,'nogal');m.cuadro(a-.055,2.65,1.62,-90,.62,.82,2,'nogal')
    # Comedor
    m.alfombra(2.35,7.75,2.6,3.1,(.86,.84,.80),(.60,.36,.26));m.mesa(2.35,7.75,90,2.2,1.0)
    for q in(-1,1):
        for v in(-.68,0,.68):m.silla(2.35+q*.72,7.75+v,-90*q,(.42,.50,.48) if v else (.74,.72,.68))
    for v in(-.68,0,.68):
        for q in(-1,1):m.servicio(2.35+q*.29,7.75+v,.7535,-90*q)
    m.jarron(2.35,7.75+.34,.75,.22,(.30,.42,.46),True,21);m.frutero(2.35,7.75-.34,.75)
    m.colgante(2.35,7.25,H,.92,.23,24,(.10,.16,.17));m.colgante(2.35,8.25,H,.92,.23,24,(.10,.16,.17));m.comoda(4.60,6.12,-90,1.5,.86,.42,3,2);m.cuadro(a-.055,6.12,1.62,-90,1.15,.70,3);m.lampara_mesa(4.60,5.62,.86,.46);m.libros(4.60,6.35,.86,-90,.28,.22,.16,31);m.planta(.70,Y1-.45,1.5,17)
    m.cuadro(1.35,Y1-.005,1.6,0,.72,.92,4,'nogal')
    # Despacho del presidente
    m.alfombra(9.25,2.10,2.9,2.2,(.36,.24,.20),(.78,.66,.46));m.escritorio(9.25,2.35,0,1.85);m.sillon_oficina(9.25,3.12,0);m.silla(8.75,1.42,180,(.26,.32,.30),'nogal');m.silla(9.75,1.42,180,(.26,.32,.30),'nogal')
    m.estanteria(9.21,3.86,0,3.70,2.45,.34,5,6,'nogal',3);m.lampara_mesa(8.55,2.42,.756,.44,16,(.52,.40,.18));m.libros(9.86,2.36,.756,0,.18,.24,.17,44)
    o.pon('metal',caja(.34,.235,.012,.004,1).mueve(9.25,2.42,.756),(.62,.63,.65));o.pon('pantallaPC',en(cuadro((-.165,0,0),(.165,0,0),(.165,.055,.21),(-.165,.055,.21)).mueve(0,-.12,.768),9.25,2.42,0,180),uv=[(0,0),(1,0),(1,1),(0,1)],lm=False);o.pon('papel',caja(.21,.297,.004,.001,1).mueve(0,0,.756,rz=8).mueve(9.62,2.18,0),(.95,.94,.90))
    m.colgante(9.25,2.3,H,.50,.26,34,forma='globo');m.cuadro(b+.055,3.35,1.62,90,.56,.74,9,'nogal');m.butaca(10.55,1.05,-145,(.20,.29,.26));m.planta(7.62,.66,1.3,41)
    # Cocina
    TC=(.255,.325,.315);yb=Y1-.31
    m.cajonera(X1-1.95-.0,yb,0,1.80,'puertas',TC);m.cajonera(X1-3.30,yb,0,.90,'cajones',TC)
    m.cajonera(X1-.525,yb,0,1.05,'puertas',TC);m.fregadero(X1-3.1+.0,yb-.02,.89,0);m.cajonera(X1-.31,8.05,-90,3.30,'cajones',TC);m.placa(X1-.33,6.75,.89,-90);m.horno(X1-.62,6.75,.12,-90);m.campana(X1-.21,6.75,-90,H)
    m.nevera(X1-.36,5.80,-90,.90);m.armario(X1-.36,4.80,-90,1.05,2.35,.66,2,'blanco',TC,'laton')
    o.pon('azulejo',P_([(X1-.012,6.28,.89),(X1-.012,6.60,.89),(X1-.012,6.60,H),(X1-.012,6.28,H)],(-1,0,0)),desvio=False);o.pon('azulejo',P_([(X1-.012,6.28,.89),(X1-.012,Y1,.89),(X1-.012,Y1,.94),(X1-.012,6.28,.94)],(-1,0,0)),desvio=False)
    m.alto_cocina(X1-.55,Y1-.18,0,1.05);m.libros(b+.60,yb+.05,.89,0,.22,.24,.16,51);m.jarron(X1-1.85,yb+.12,.89,.20,(.86,.84,.80),True,52);m.jarron(X1-.35,yb+.05,.89,.24,(.62,.34,.24),False);o.pon('metal',torno([(0,0),(.085,0),(.10,.02),(.10,.13),(.103,.135),(.0,.14)],28).mueve(X1-.18,6.62,.898),(.55,.20,.16))
    ix,iy=9.05,6.95;o.pon('blanco',caja(.72,1.95,.87,.004,1).mueve(ix-.06,iy,0),TC);o.pon('marmol',caja(1.08,2.15,.04,.006,1).mueve(ix,iy,.87));m.o.tope(ix-.54,iy-1.075,ix+.54,iy+1.075,.9)
    for i in range(3):m.taburete(ix-.66,iy-.62+i*.62,90,(.74,.62,.46));m.colgante(ix,iy-.62+i*.62,H,.82,.14,15,(.62,.46,.20))
    m.frutero(ix,iy+.45,.91);o.pon('roble',caja(.26,.40,.022,.008,1).mueve(ix+.18,iy-.55,.91),(1.1,1.05,1))
    for x,y in((8.0,5.0),(9.3,5.0),(8.0,8.9),(10.2,8.6)):m.foco(x,y,H,8)
    # Aseo
    m.inodoro(5.42,Y1-.36,0);m.lavabo(6.62,Y1-.27,0,.86,1);m.espejo(6.62,Y1-.012,1.62,0,.70,.86);m.toallero(b-.055,9.3,1.25,-90,.45,(.36,.46,.50));m.foco(5.6,9.3,H,8);m.foco(6.62,9.45,H,8)
    # ---------------------------------------------------------------- planta alta
    o.planta=1
    fachadas([(.65,3.55,.95,2.40),(4.80,6.20,.95,2.40),(7.25,10.15,.95,2.40)],[(1.6,4.0,.95,2.40),(6.3,8.7,.95,2.40)],[(2.45,3.75,.95,2.35),(6.4,7.7,.95,2.35)],[(1.4,3.6,.95,2.40),(6.0,8.2,.95,2.40)],
        dict(f=[(0,a-.05-X0,'enlucido',SALVIA),(a+.05-X0,b-.05-X0,'enlucido',CREMA),(b+.05-X0,X1-X0,'enlucido',ROSA)],d=[(0,4.25-Y0,'enlucido',ROSA),(4.35-Y0,6.15-Y0,'azulejo',B),(6.25-Y0,Y1-Y0,'enlucido',AZUL)],b=[(0,X1-b-.05,'enlucido',CREMA),(X1-b+.05,X1-a-.05,'enlucido',CREMA),(X1-a+.05,X1-X0,'enlucido',CREMA)],i=[(0,Y1-6.45,'enlucido',CREMA),(Y1-6.35,Y1-4.70,'azulejo',B),(Y1-4.60,Y1-Y0,'enlucido',SALVIA)]))
    c.ventana((2.4,Y0),180,2.9,.95,2.40,hojas=4,cort=((.62,.66,.60),True));c.ventana((5.8,Y0),180,1.4,.95,2.40,cort=((.90,.87,.80),True));c.ventana((9.0,Y0),180,2.9,.95,2.40,hojas=4,cort=((.80,.66,.58),True))
    c.ventana((X1,3.1),-90,2.4,.95,2.40,hojas=3,cort=((.80,.66,.58),True),visillo=True);c.ventana((X1,7.8),-90,2.4,.95,2.40,hojas=3,cort=((.86,.84,.78),True));c.ventana((X1-3.1,Y1),0,1.3,.95,2.35,cort=((.86,.84,.78),False));c.ventana((X1-7.05,Y1),0,1.3,.95,2.35,cort=((.52,.60,.66),False));c.ventana((X0,Y1-2.5),90,2.2,.95,2.40,hojas=3,cort=((.52,.60,.66),True));c.ventana((X0,Y1-7.1),90,2.2,.95,2.40,hojas=3,cort=((.62,.66,.60),True))
    c.tabique((a,Y0),(a,Y1),huecos=[(.55,1.41,0,P,'P'),(6.90,7.76,0,P,'P')],tintes=(B,CREMA));c.tabique((b,Y0),(b,Y1),huecos=[(2.55,3.41,0,P,'P'),(4.55,5.35,0,P,'P'),(6.75,7.61,0,P,'P')],tintes=(CREMA,CREMA))
    c.tabique((X0,4.65),(a-.05,4.65),huecos=[(3.55,4.35,0,P,'P')],mats=('azulejo','enlucido'),tintes=(B,SALVIA),rod=(False,True));c.tabique((X0,6.40),(a-.05,6.40),mats=('enlucido','azulejo'),tintes=(CREMA,B),rod=(True,False))
    c.tabique((b+.05,4.30),(X1,4.30),mats=('azulejo','enlucido'),tintes=(B,ROSA),rod=(False,True));c.tabique((b+.05,6.20),(X1,6.20),mats=('enlucido','azulejo'),tintes=(AZUL,B),rod=(True,False));c.tabique((a+.05,8.55),(b-.05,8.55),huecos=[(1.2,2.02,0,P,'P')],tintes=(CREMA,CREMA))
    for r,mt,v in(((X0,Y0,a-.05,4.60),'roble_suelo',1),((X0,6.45,a-.05,Y1),'roble_suelo',1),((b+.05,Y0,X1,4.25),'roble_suelo',1),((b+.05,6.25,X1,Y1),'roble_suelo',1),((HX,Y0,b-.05,Y1),'roble_suelo',1),((a+.05,Y0,HX,HY0),'roble_suelo',1),((a+.05,HY1,HX,Y1),'roble_suelo',1),((X0,4.60,a-.05,6.45),'porcelanico',0),((b+.05,4.25,X1,6.25),'porcelanico',0),
        ((a-.05,.85,a+.05,1.71),'roble_suelo',1),((a-.05,7.2,a+.05,8.06),'roble_suelo',1),((b-.05,2.85,b+.05,3.71),'roble_suelo',1),((b-.05,4.85,b+.05,5.65),'roble_suelo',1),((b-.05,7.05,b+.05,7.91),'roble_suelo',1)):c.suelo(*r,mt,v)
    c.techo(X0,Y0,X1,Y1)
    # barandilla del hueco
    for p,q in(((HX+.03,HY0-.03),(HX+.03,HY1-.02)),((a+.06,HY0-.03),(HX+.03,HY0-.03))):
        L=np.hypot(q[0]-p[0],q[1]-p[1]);o.pon('metal',tubo([(*p,.96),(*q,.96)],.019,10),NEG);g=np.degrees(np.arctan2(q[1]-p[1],q[0]-p[0]));cx,cy=(p[0]+q[0])/2,(p[1]+q[1])/2;o.pon('cristal',caja(L-.04,.010,.86,.002,1).mueve(0,0,.07).mueve(cx,cy,0,rz=g),lm=False);o.pon('metal',caja(L,.04,.07,.004,1).mueve(cx,cy,0,rz=g),NEG)
        o.muros.append([1,min(p[0],q[0])-.03,min(p[1],q[1])-.03,max(p[0],q[0])+.03,max(p[1],q[1])+.03,0,1.])
    m.colgante((a+HX)/2+.05,4.6,H,.9,.26,34,forma='globo');m.foco(6.55,1.4,H,8);m.foco(6.55,5.0,H,8);m.foco(6.1,7.7,H,8);m.cuadro(a+.055,3.35,1.75,90,.60,.80,5,'nogal');m.cuadro(a+.055,4.60,1.95,90,.60,.80,6,'nogal')
    m.butaca(6.35,.98,165,(.60,.38,.28));m.planta(6.92,.62,1.25,71);m.cuadro(b-.055,1.55,1.6,-90,.56,.74,11)
    # Dormitorio principal
    m.alfombra(2.35,2.15,2.9,1.7,(.90,.88,.84),(.55,.60,.55));m.cama(2.45,3.44,0,1.70,(.80,.80,.76),manta=(.38,.46,.42));m.mesilla(1.30,4.36)
    m.comoda(.55,1.35,90,1.25,.80,.42);m.lampara_mesa(.55,1.78,.80,.38);m.jarron(.55,1.0,.80,.22,(.62,.34,.24),True,72);m.colgante(2.45,2.4,H,.46,.27,36,forma='globo');m.cuadro(2.45,4.595,1.86,0,1.15,.66,12,'nogal')
    m.butaca(3.05,.86,170,(.42,.50,.46))
    # Baño principal
    m.banera(1.40,5.95,0);m.lavabo(3.15,6.11,0,1.25,2);m.espejo(3.15,6.345,1.60,0,1.15,.80);m.inodoro(4.45,6.0,0);m.toallero(2.35,4.71,1.25,180,.55,(.80,.74,.66));m.foco(1.4,5.5,H,8);m.foco(3.15,5.7,H,9);m.planta(.56,5.05,.7,74);m.alfombra(3.15,5.55,1.0,.55,(.62,.68,.68))
    # Dormitorio 2 (hijos)
    m.alfombra(2.35,8.0,2.2,1.6,(.55,.66,.74),(.92,.90,.86));m.cama(1.05,7.6,0,1.0,(.36,.48,.58),manta=(.78,.56,.22))
    m.mesilla(1.88,8.52);m.estanteria(3.35,6.66,180,1.45,1.55,.30,2,4,'roble',7);m.mesa(4.40,9.10,90,1.45,.62);m.silla(3.86,9.10,90,(.36,.48,.58));m.lampara_mesa(4.55,9.62,.75,.36,12,(.62,.34,.24));m.libros(4.60,8.75,.75,-90,.24,.23,.16,75);m.colgante(2.35,8.2,H,.45,.25,34,forma='globo');m.cuadro(a-.055,9.10,1.60,-90,.62,.46,13);m.planta(.62,Y1-.45,.9,76)
    # Dormitorio 3
    m.alfombra(9.2,2.1,2.4,1.7,(.94,.90,.84),(.70,.46,.38));m.cama(9.15,3.12,0,1.50,(.84,.74,.68),manta=(.62,.36,.30));m.mesilla(8.12,4.02);m.mesilla(10.18,4.02);m.armario(b+.37,1.35,90,1.75,2.35,.58,3);m.colgante(9.2,2.1,H,.46,.26,34,forma='globo');m.cuadro(9.15,4.245,1.80,0,1.0,.60,14);m.planta(10.85,.72,1.35,77)
    # Baño familiar
    m.ducha(X1-1.0,4.36,X1,6.14,H);m.lavabo(8.62,5.93-.05,0,1.05,1);m.espejo(8.62,6.145,1.60,0,.80,.80,True);m.inodoro(9.65,5.80,0);m.toallero(8.9,4.36,1.25,180,.55,(.36,.46,.50));m.foco(8.6,5.2,H,8);m.foco(10.0,5.2,H,8);m.alfombra(8.62,5.36,.9,.5,(.80,.78,.74))
    # Estudio e invitados
    m.alfombra(9.1,8.1,2.6,2.0,(.80,.76,.68),(.34,.45,.52))
    m.cama(8.75,9.02,0,1.35,(.86,.84,.78),manta=(.34,.45,.52));m.mesilla(7.72,Y1-.25);m.estanteria(9.0,6.44,180,2.4,2.2,.32,4,6,'roble',9);m.butaca(10.55,9.35,-50,(.74,.52,.20));m.lampara_pie(10.85,Y1-.28,1.55);m.colgante(9.1,8.0,H,.46,.26,34,forma='globo')
    # Lavadero y almacenamiento
    m.cajonera(5.62,Y1-.31,0,1.26,'puertas',(.86,.85,.82));m.alto_cocina(5.62,Y1-.18,0,1.26);m.armario(6.72,Y1-.31,0,.82,2.35,.58,2);m.foco(5.9,9.3,H,8)
    return o
def P_(q,n,doble=False):
    p=P(q,np.tile(n,(4,1)),[[0,1,2],[0,2,3]]);t=p.v[p.f[0]]
    if np.cross(t[1]-t[0],t[2]-t[0])@np.array(n)<0:p.f=p.f[:,::-1]
    return p+P(p.v,-p.n,p.f[:,::-1]) if doble else p
if __name__=='__main__':
    o=casa();t=o.total();print('triángulos',sum(t.values()),'materiales',len(t),'muros',len(o.muros),'topes',len(o.topes),'sitios',len(o.sitios),'puertas',len(o.puertas),'luces',len(o.luces))
    for k,v in sorted(t.items(),key=lambda a:-a[1])[:14]:print(k,v)
VISTAS=[('recibidor',0,(6.55,.55,1.6),(5.9,8,1.2),80),('salon',0,(4.6,.55,1.65),(1.3,5.2,.9),85),('salon2',0,(.6,5.6,1.65),(4,1.2,.9),85),('comedor',0,(4.55,5.2,1.65),(1.6,9.2,.9),85),('despacho',0,(7.5,.55,1.7),(10.3,3.9,1.0),85),('cocina',0,(7.5,4.5,1.7),(10.2,9.2,1.0),85),('aseo',0,(7.0,8.75,1.6),(5.6,10.2,.8),85),
 ('distribuidor',1,(6.9,.5,1.65),(5.7,7.5,1.0),80),('principal',1,(4.6,.5,1.65),(1.4,4.2,.8),85),('bano',1,(4.7,4.85,1.65),(1.2,6.3,.7),85),('hijos',1,(4.6,6.7,1.65),(1.2,9.8,.8),85),('dorm3',1,(10.9,.55,1.65),(7.8,4.0,.8),85),('bano2',1,(7.4,4.5,1.65),(10.6,6.1,.8),85),('invitados',1,(10.9,6.5,1.65),(7.8,10.,.8),85),('lavadero',1,(6.6,8.8,1.65),(5.4,10.2,.9),85)]
