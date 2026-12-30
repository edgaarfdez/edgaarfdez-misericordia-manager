# Mobiliario modelado para los interiores. Todo de elaboración propia; ninguna marca ni modelo comercial.
from malla import *
B=(1,1,1);BL=(.95,.94,.91);NEG=(.045,.045,.05);ANT=(.13,.14,.15);AZ=(.13,.23,.31);MOST=(.74,.52,.20);TERR=(.62,.30,.20);VERD=(.27,.36,.29);ARENA=(.80,.73,.62);GRIS=(.55,.55,.54)
def en(p,x,y,z=0,g=0):return p.mueve(x,y,z,rz=g)
class M:
    """Muebles colocados en una obra: cada función recibe posición y giro (0 = de frente a −Y, hacia la fachada)."""
    def __init__(s,o):s.o=o
    def grupo(s,l,x,y,z,g,**k):
        for m,p,*t in l:s.o.pon(m,en(p,x,y,z,g),*(t or [B]),**k)
    def huella(s,x,y,g,w,d,alto,m=0.):
        c,n=abs(np.cos(np.radians(g))),abs(np.sin(np.radians(g)));a,b=(w*c+d*n)/2+m,(w*n+d*c)/2+m;s.o.tope(x-a,y-b,x+a,y+b,alto)
    def sofa(s,x,y,g=0,w=2.3,color=ARENA,plazas=3,z=0,coj=(AZ,MOST),chaise=0):
        d=.95;l=[('lino',caja(w,d-.04,.20,.03,2).mueve(0,0,.13),color),('lino',caja(w-.02,.24,.56,.07,3).mueve(0,d/2-.13,.16),color)]
        for q in(-1,1):l.append(('lino',caja(.20,d,.50,.07,3).mueve(q*(w/2-.10),0,.13),color))
        n=plazas;b=(w-.42)/n
        for i in range(n):
            u=-w/2+.21+b*(i+.5);l+=[('lino',cojin(b*1.01,.74,.21,.22,12,.004,i).mueve(u,-.09,.30),color),('lino',cojin(b*1.0,.50,.21,.30,12,.006,i+5).mueve(0,0,0,rx=78).mueve(u,.24,.66),color)]
        for q in(-1,1):
            for e in(-1,1):l.append(('metal',cil(.014,.13,10).mueve(q*(w/2-.13),e*(d/2-.12),0),NEG))
        for i,k in enumerate(coj):l.append(('terciopelo',cojin(.46,.46,.17,.5,12,.006,i).mueve(0,0,0,rx=68,rz=(-14,16)[i%2]).mueve((-1,1)[i%2]*(w/2-.42),.02,.70),k))
        s.grupo(l,x,y,z,g);s.huella(x,y,g,w,d,.8)
        for i in range(n):
            u=-w/2+.21+b*(i+.5);r=np.radians(g);s.o.sitio('sofa',x+u*np.cos(r)+.12*np.sin(r),y+u*np.sin(r)-.12*np.cos(r),g,alto=.47)
    def butaca(s,x,y,g=0,color=AZ,z=0):
        l=[('terciopelo',cojin(.60,.60,.18,.25,12).mueve(0,-.03,.30),color),('terciopelo',caja(.66,.64,.13,.05,3).mueve(0,0,.20),color)]
        l.append(('terciopelo',rejilla(lambda u,v:((.37+.05*v)*np.sin((u-.5)*3.7),.02-(-.33-.07*v)*np.cos((u-.5)*3.7)-.0,.24+(.56-.22*np.abs(2*u-1)**3)*v),20,8,doble=True),color));l.append(('terciopelo',tubo([(.42*np.sin((u-.5)*3.7),.02+.40*np.cos((u-.5)*3.7),.80-.22*abs(2*u-1)**3) for u in np.linspace(0,1,21)],.028,10),color))
        for a in(45,135,225,315):l.append(('nogal',tubo([(.20*np.cos(np.radians(a)),.20*np.sin(np.radians(a)),.21),(.27*np.cos(np.radians(a)),.27*np.sin(np.radians(a)),0)],[.018,.011],8)))
        s.grupo(l,x,y,z,g);s.huella(x,y,g,.8,.8,.8);r=np.radians(g);s.o.sitio('butaca',x,y,g,alto=.46)
    def silla(s,x,y,g=0,color=ARENA,mad='roble',z=0,sitio=True):
        l=[('lino',cojin(.45,.44,.075,.22,8).mueve(0,-.01,.425),color),(mad,caja(.44,.43,.03,.012,2).mueve(0,0,.41))]
        for q in(-1,1):
            l+=[(mad,tubo([(q*.195,-.19,.42),(q*.205,-.205,0)],[.017,.011],8)),(mad,tubo([(q*.19,.215,0),(q*.185,.195,.42),(q*.185,.215,.62),(q*.175,.262,.82)],[.011,.017,.016,.012],8))]
        l+=[(mad,rejilla(lambda u,v:((u-.5)*.40,.232+.045*v-.035*(2*u-1)**2*-1,.60+.21*v),10,4,doble=True)),(mad,rejilla(lambda u,v:((u-.5)*.40,.252+.045*v-.035*(2*u-1)**2*-1,.60+.21*v),10,4,doble=True))]
        s.grupo(l,x,y,z,g);s.huella(x,y,g,.40,.42,.8)
        if sitio:s.o.sitio('silla',x,y,g,alto=.47)
    def mesa(s,x,y,g=0,w=1.9,d=.95,h=.75,mad='roble',pata='metal'):
        l=[(mad,caja(w,d,.038,.008,2).mueve(0,0,h-.038))]
        for q in(-1,1):l+=[(pata,tubo([(q*(w/2-.24),-d/2+.10,.012),(q*(w/2-.36),0,h-.05),(q*(w/2-.24),d/2-.10,.012)],.018,8),NEG)]
        l+=[(pata,tubo([(-w/2+.36,0,h-.055),(w/2-.36,0,h-.055)],.016,8),NEG)];s.grupo(l,x,y,0,g);s.huella(x,y,g,w,d,h)
    def mesita(s,x,y,g=0,w=.95,mad='nogal'):
        l=[('marmol',cil(w/2,.022,40,b=.006).mueve(0,0,.36)),(mad,cil(w/2-.05,.02,36).mueve(0,0,.12))]
        for a in(30,150,270):l.append(('laton',tubo([((w/2-.06)*np.cos(np.radians(a)),(w/2-.06)*np.sin(np.radians(a)),0),((w/2-.06)*np.cos(np.radians(a)),(w/2-.06)*np.sin(np.radians(a)),.36)],.011,8)))
        s.grupo(l,x,y,0,g);s.huella(x,y,g,w*.8,w*.8,.4)
    def cama(s,x,y,g=0,w=1.6,color=AZ,cabecero='lino',manta=MOST,z=0,mad='nogal'):   # cabecero hacia +Y
        L=2.05;l=[(mad,caja(w+.08,L+.05,.16,.02,2).mueve(0,0,.12)),('algodon',caja(w,L-.04,.24,.06,3).mueve(0,-.01,.26),BL),(cabecero,caja(w+.22,.09,1.05,.035,3).mueve(0,L/2+.05,.08),ARENA)]
        for q in(-1,1):
            for e in(-1,1):l.append((mad,cil(.03,.13,10,.022).mueve(q*(w/2-.10),e*(L/2-.12),0)))
        # edredón con caída por los lados y pliegues
        def ed(u,v):
            X=(u-.5)*2;t=np.abs(X);a=w/2+.012;xx=np.where(t<.80,X/.80*a,np.sign(X)*(a+.030*np.sin(np.clip((t-.8)/.2,0,1)*1.57)));caida=np.clip((t-.80)/.20,0,1);yy=-L/2-.01+v*(L*.70);ond=.010*np.sin(yy*9+X*3)+.006*np.sin(yy*21+X*7);zz=.535+ond*(1-caida)+.02*np.cos(X*1.6)-caida**1.15*.27+.012*np.sin(yy*13)*caida;return (xx+np.sign(X)*caida*.012*np.sin(yy*17),yy,zz)
        l.append(('algodon',rejilla(ed,44,34,doble=True),color));l.append(('algodon',rejilla(lambda u,v:(ed(u,v*0+0)[0],-L/2-.012-.02*np.sin(v*1.57),.535-v*.27+.02*np.cos((u-.5)*3.2)-np.clip((np.abs(2*u-1)-.8)/.2,0,1)**1.15*.27*(1-v)),44,6,doble=True),color))
        l.append(('algodon',caja(w+.05,.34,.05,.024,3).mueve(0,L/2-.80,.505),BL));l.append(('lana',rejilla(lambda u,v:(lambda q:(q[0]+np.sign(u-.5)*.012,q[1],q[2]+.022))(ed(u,.10+.26*v)),40,10,doble=True),manta))
        n=2 if w>1.2 else 1
        for i in range(n):
            u=(i-(n-1)/2)*w*.48;l+=[('algodon',cojin(.70 if n>1 else .72,.44,.19,.4,12,.008,i).mueve(0,0,0,rx=24).mueve(u,L/2-.36,.50),BL),('algodon',cojin(.62,.40,.17,.45,12,.008,i+3).mueve(0,0,0,rx=58).mueve(u,L/2-.42,.66),color)]
        l.append(('terciopelo',cojin(.46,.28,.15,.5,10).mueve(0,0,0,rx=58).mueve(0,L/2-.60,.62),manta));s.grupo(l,x,y,z,g);s.huella(x,y,g,w+.1,L+.12,.6);s.o.sitio('cama',x-(w*.24 if n>1 else 0)*np.cos(np.radians(g)),y-(w*.24 if n>1 else 0)*np.sin(np.radians(g)),g,alto=.60)
        if n>1:s.o.sitio('cama',x+w*.24*np.cos(np.radians(g)),y+w*.24*np.sin(np.radians(g)),g,alto=.60)
    def mesilla(s,x,y,g=0,mad='nogal',lamp=True):
        l=[(mad,caja(.46,.40,.34,.012,2).mueve(0,0,.18))]
        for i in range(2):l+=[(mad,caja(.42,.014,.145,.006,1).mueve(0,-.205,.20+i*.16),(1.25,1.2,1.15)),('laton',caja(.10,.014,.010,.004,1).mueve(0,-.222,.265+i*.16))]
        for q in(-1,1):
            for e in(-1,1):l.append(('laton',cil(.011,.18,8).mueve(q*.18,e*.15,0)))
        s.grupo(l,x,y,0,g);s.huella(x,y,g,.46,.4,.5)
        if lamp:s.lampara_mesa(x,y+.0,.52,.42)
    def lampara_mesa(s,x,y,z,h=.5,w=14,color=(.30,.42,.44)):
        r=h*.30;s.o.pon('ceramica',torno([(0,0),(r*.55,0),(r*.62,.01),(r*.85,h*.18),(r*.80,h*.30),(r*.35,h*.46),(r*.16,h*.52),(r*.16,h*.60)],24).mueve(x,y,z),color);s.o.pon('pantalla',torno([(r*1.15,h*.56),(r*.86,h)],28).mueve(x,y,z)+torno([(r*.85,h),(r*1.14,h*.56)],28).mueve(x,y,z),lm=False);s.o.luz(x,y,z+h*.74,w)
    def lampara_pie(s,x,y,h=1.62,w=30):
        l=[('laton',cil(.15,.02,28).mueve(0,0,0)),('laton',tubo([(0,0,.02),(0,0,h-.18)],.010,8))];s.grupo(l,x,y,0,0);s.o.pon('pantalla',torno([(.23,h-.30),(.17,h)],30).mueve(x,y)+torno([(.165,h),(.225,h-.30)],30).mueve(x,y),lm=False);s.o.luz(x,y,h-.13,w);s.o.tope(x-.14,y-.14,x+.14,y+.14,1.7)
    def colgante(s,x,y,zt,h=.9,r=.22,w=26,color=NEG,forma='campana'):
        z=zt-h;s.o.pon('metal',tubo([(x,y,z+.12),(x,y,zt)],.003,6),NEG);s.o.pon('metal',cil(.05,.02,20).mueve(x,y,zt-.02),color)
        if forma=='campana':s.o.pon('metal',torno([(r,0),(r*.96,.03),(r*.62,.13),(r*.22,.19),(.02,.21)],30).mueve(x,y,z-.06),color);s.o.pon('blanco',torno([(.02,.205),(r*.21,.185),(r*.60,.125),(r*.95,.028),(r,0)],30).mueve(x,y,z-.065),BL)
        else:s.o.pon('pantalla',torno([(max(.004,r*np.cos(a)),r*np.sin(a)) for a in np.linspace(-1.5,1.5,17)],32).mueve(x,y,z),lm=False)
        s.o.pon('bombilla',torno([(.001,-.035),(.024,-.022),(.030,0),(.022,.024),(.012,.045)],14).mueve(x,y,z-.0),lm=False);s.o.luz(x,y,z-.10 if forma=='campana' else z,w)
    def foco(s,x,y,zt,w=9,ang=100):
        s.o.pon('blanco',torno([(.050,0),(.050,-.004),(.036,-.004),(.036,0)][::-1],20).mueve(x,y,zt),BL);s.o.pon('bombilla',cil(.034,.002,16).mueve(x,y,zt-.003),lm=False);s.o.luz(x,y,zt-.02,w*1.9,3000,.04,'S',ang=ang)
    def alfombra(s,x,y,w,d,color=(1,.98,.93),color2=None,g=0):
        s.o.pon('lana',caja(w,d,.014,.006,1).mueve(0,0,0,rz=g).mueve(x,y,.001),color)
        if color2 is not None:
            for k in(.09,.13):
                for q in(-1,1):s.o.pon('lana',caja(w-2*k,.018,.003,.001,1).mueve(0,q*(d/2-k),.0145).mueve(x,y,0,rz=g),color2);s.o.pon('lana',caja(.018,d-2*k,.003,.001,1).mueve(q*(w/2-k),0,.0145).mueve(x,y,0,rz=g),color2)
    def cortina(s,x,y,g,w,zb,zt,color=(.93,.90,.84),visillo=True,abre=.23):
        """Barra, dos hojas recogidas a los lados y visillo translúcido. x,y: centro del hueco, sobre la pared; el fondo del mueble mira a +Y local."""
        W=w+.44;l=[('metal',tubo([(-W/2-.06,-.09,zt),(W/2+.06,-.09,zt)],.012,10),NEG)]
        for q in(-1,1):l.append(('metal',torno([(0,-.022),(.022,0),(0,.022)],14).mueve(0,0,0,ry=90).mueve(q*(W/2+.07),-.09,zt),NEG))
        for q in(-1,1):
            an=W*abre;f=int(an/.075);l.append(('lino',rejilla(lambda u,v,q=q,an=an,f=f:(q*(W/2-an*u*(1-.10*np.sin(v*3.1))),-.09-.030*np.sin(u*f*2*np.pi)*(.75+.25*v)-.008*np.sin(u*f*4.1+v*5),zb+.015+(zt-zb-.02)*v),f*9,10,doble=True),color))
        s.grupo(l,x,y,0,g)
        if visillo:
            f=int(W/.11);s.o.pon('visillo',en(rejilla(lambda u,v:((u-.5)*W*.96,-.045-.012*np.sin(u*f*2*np.pi)*(.8+.2*v),zb+.03+(zt-zb-.05)*v),f*7,2,doble=True),x,y,0,g),lm=False)
    def cuadro(s,x,y,z,g,w,h,n,marco='roble',grueso=.03):
        """Lámina n del atlas de 4×4 (mapas/laminas): vistas capturadas en el propio juego y abstractos."""
        l=[(marco,caja(w+.05,grueso,.026,.004,1).mueve(0,-grueso/2,q*(h/2+.012)-.013)) for q in(-1,1)]+[(marco,caja(.026,grueso,h+.05,.004,1).mueve(q*(w/2+.012),-grueso/2,-h/2-.025)) for q in(-1,1)];s.grupo(l,x,y,z,g);p=cuadro((-w/2,-.012,-h/2),(w/2,-.012,-h/2),(w/2,-.012,h/2),(-w/2,-.012,h/2));u,v=n%4,3-n//4;e=.004;uv=[((u+e)/4,(v+e)/4),((u+1-e)/4,(v+e)/4),((u+1-e)/4,(v+1-e)/4),((u+e)/4,(v+1-e)/4)];s.o.pon('lamina',en(p,x,y,z,g),uv=uv)
    def espejo(s,x,y,z,g,w,h,redondo=False):
        if redondo:s.o.pon('metal',en(torno([(w/2,0),(w/2+.012,.006),(w/2+.012,.024),(w/2-.004,.026)],48).mueve(0,0,0,rx=90),x,y,z,g),NEG);s.o.pon('espejo',en(cil(w/2,.018,48).mueve(0,0,0,rx=90),x,y,z,g),lm=False)
        else:s.o.pon('metal',en(caja(w+.03,.022,h+.03,.004,1).mueve(0,-.011,-h/2-.015),x,y,z,g),NEG);s.o.pon('espejo',en(cuadro((-w/2,-.024,-h/2),(w/2,-.024,-h/2),(w/2,-.024,h/2),(-w/2,-.024,h/2)),x,y,z,g),lm=False)
    def libros(s,x,y,z,g,largo,h=.24,d=.17,sem=0):
        r=np.random.default_rng(sem);u=0;K=[AZ,TERR,ARENA,VERD,(.75,.72,.66),(.32,.16,.16),(.18,.18,.2),MOST,(.55,.60,.62),(.86,.84,.78)]
        while u<largo-.03:
            t=r.uniform(.016,.044);a=h*r.uniform(.72,1.);b=d*r.uniform(.8,1.);k=np.array(K[r.integers(len(K))])*r.uniform(.8,1.1);inc=r.uniform(6,10) if r.random()<.05 else 0;s.o.pon('papel',en(caja(t*.94,b,a,.002,1).mueve(0,0,0,ry=inc).mueve(u+t/2,-b/2+d/2,0),x,y,z,g),k);u+=t+(.02 if inc else .0008)
    def jarron(s,x,y,z,h=.28,color=(.86,.84,.80),ramas=True,sem=0):
        r=h*.32;s.o.pon('ceramica',torno([(0,0),(r*.6,0),(r*.9,h*.18),(r,h*.42),(r*.72,h*.72),(r*.34,h*.88),(r*.42,h),(r*.34,h),(r*.26,h*.86)],28).mueve(x,y,z),color)
        if ramas:
            q=np.random.default_rng(sem)
            for i in range(7):
                a=q.uniform(0,6.28);t=q.uniform(.12,.32);L=h*q.uniform(1.0,1.7);pt=[(x+np.cos(a)*t*L*k**1.6,y+np.sin(a)*t*L*k**1.6,z+h*.8+L*k) for k in np.linspace(0,1,6)];s.o.pon('hoja',tubo(pt,.0022,5),(.42,.34,.22),lm=False)
                for k in np.linspace(.35,1,9):
                    c=np.array(pt[0])+(np.array(pt[-1])-pt[0])*k;c[:2]=[x+np.cos(a)*t*L*k**1.6,y+np.sin(a)*t*L*k**1.6];s.hoja(c,q.uniform(.035,.055),q.uniform(0,360),q.uniform(-10,50),(.40+.1*q.random(),.48,.32))
    def hoja(s,c,L,g,inc,color,ancho=.42):
        s.o.pon('hoja',rejilla(lambda u,v:((v-.5)*L*ancho*np.sin(np.pi*np.clip(u,.03,.99))**.7*2*.6,u*L,-.18*L*u*u+.05*L*np.abs(2*v-1)),6,2,doble=True).mueve(0,0,0,rx=inc,rz=g).mueve(*c),color,lm=False)
    def planta(s,x,y,h=1.5,sem=0,z=0,maceta=.17):
        q=np.random.default_rng(sem);s.o.pon('ceramica',torno([(0,0),(maceta*.72,0),(maceta*.80,.01),(maceta,maceta*1.6),(maceta*.92,maceta*1.62),(maceta*.88,maceta*1.45),(0,maceta*1.45)],28).mueve(x,y,z),(.78,.76,.71));s.o.pon('papel',cil(maceta*.88,.01,20).mueve(x,y,z+maceta*1.44),(.12,.08,.05));zb=z+maceta*1.45
        for i in range(4 if h>1 else 2):
            a=q.uniform(0,6.28);L=h*q.uniform(.62,.92);pt=[np.array([x+np.cos(a)*(.05+.16*k**2*h),y+np.sin(a)*(.05+.16*k**2*h),zb+L*k]) for k in np.linspace(0,1,8)];s.o.pon('hoja',tubo(pt,np.linspace(.012,.005,8)*max(.6,h*.7),6),(.34,.26,.17),lm=False)
            for k in np.linspace(.24,1,14 if h>1 else 8):
                c=pt[int(k*7)]*(1-(k*7)%1)+pt[min(7,int(k*7)+1)]*((k*7)%1);s.hoja(c,h*q.uniform(.11,.17),q.uniform(0,360),q.uniform(5,55),np.array([.16,.30,.13])*q.uniform(.75,1.35),.50)
        s.o.tope(x-maceta,y-maceta,x+maceta,y+maceta,1.) if z<.1 else None
    def estanteria(s,x,y,g=0,w=1.8,h=2.2,d=.34,cols=3,filas=6,mad='roble',sem=1,puertas=1):
        t=.024;l=[(mad,caja(t,d,h-t,.003,1).mueve(-w/2+t/2+i*(w-t)/cols,0,0)) for i in range(cols+1)]+[(mad,caja(w if i==filas else w-2*t,d+.004 if i==filas else d-.012,t,.003,1).mueve(0,0,.05+i*(h-.05-t)/filas)) for i in range(filas+1)]+[(mad,caja(w,.012,h,.002,1).mueve(0,d/2-.006,0),(.86,.84,.82))];cw=(w-t)/cols;ch=(h-.05-t)/filas
        for c in range(cols):
            for f in range(puertas):l+=[(mad,caja(cw-.008,.018,ch-.006,.004,1).mueve(-w/2+t/2+cw*(c+.5),-d/2-.008,.05+t*.5+f*ch),(1.05,1.04,1.02)),('laton',cil(.009,.02,12).mueve(0,0,0,rx=90).mueve(-w/2+t/2+cw*(c+.5)+cw*.36,-d/2-.017,.05+ch*(f+.8)))]
        s.grupo(l,x,y,0,g);r=np.random.default_rng(sem);a=np.radians(g)
        for c in range(cols):
            for f in range(puertas,filas):
                u0=-w/2+t+cw*c+.02;z=.05+t+f*ch+.001;tipo=r.random();X=lambda u,v:(x+u*np.cos(a)-v*np.sin(a),y+u*np.sin(a)+v*np.cos(a))
                if tipo<.62:s.libros(*X(u0,0),z,g,(cw-.05)*r.uniform(.5,1),min(.26,ch-.05),d*.6,sem*50+c*9+f)
                elif tipo<.8:s.jarron(*X(u0+cw/2-.02,0),z,min(.2,ch*.7),K_CER[r.integers(len(K_CER))],False)
                else:
                    s.libros(*X(u0,0),z,g,cw*.35,min(.24,ch-.05),d*.6,sem*50+c*9+f);s.planta(*X(u0+cw*.65,0),min(.26,ch*.7),sem+c+f,z,.05)
        s.huella(x,y,g,w,d,h)
    def armario(s,x,y,g=0,w=2.,h=2.4,d=.6,n=4,mad='blanco',color=BL,tir='laton'):
        l=[(mad,caja(w,d-.02,h,.004,1),color)];b=w/n
        for i in range(n):
            u=-w/2+b*(i+.5);l+=[(mad,caja(b-.006,.02,h-.09,.004,1).mueve(u,-d/2,.07),color),(mad,caja(b-.13,.006,h-.24,.003,1).mueve(u,-d/2-.0105,.145),np.array(color)*.97),(tir,caja(.012,.022,.26,.005,1).mueve(u+(b/2-.04)*(1 if i%2==0 else -1),-d/2-.026,1.0))]
        s.grupo(l,x,y,0,g);s.huella(x,y,g,w,d,h)
    def comoda(s,x,y,g=0,w=1.3,h=.82,d=.46,cols=2,filas=3,mad='nogal'):
        l=[(mad,caja(w,d,h-.14,.010,2).mueve(0,0,.14))];cw=(w-.03)/cols;ch=(h-.18)/filas
        for c in range(cols):
            for f in range(filas):u=-w/2+.015+cw*(c+.5);l+=[(mad,caja(cw-.012,.016,ch-.012,.005,1).mueve(u,-d/2-.006,.16+f*ch),(1.22,1.18,1.12)),('laton',caja(.13,.016,.010,.004,1).mueve(u,-d/2-.024,.16+ch*(f+.62)))]
        for q in(-1,1):
            for e in(-1,1):l.append(('laton',cil(.012,.14,8).mueve(q*(w/2-.09),e*(d/2-.08),0)))
        s.grupo(l,x,y,0,g);s.huella(x,y,g,w,d,h)
    def tele(s,x,y,g,w=1.45,z=.78):h=w*.5625;s.o.pon('metal',en(caja(w,.035,h,.006,1).mueve(0,-.03,z),x,y,0,g),NEG);s.o.pon('pantallaTV',en(cuadro((-w/2+.008,-.0485,z+.01),(w/2-.008,-.0485,z+.01),(w/2-.008,-.0485,z+h-.008),(-w/2+.008,-.0485,z+h-.008)),x,y,0,g),uv=[(0,0),(1,0),(1,1),(0,1)],lm=False)
    # --- Cocina y baño ---
    def cajonera(s,x,y,g,w,tipo='puertas',color=(.27,.33,.33),h=.86,d=.60,enc=True):
        l=[('blanco',caja(w,d-.02,h-.10,.002,1).mueve(0,.01,.10),np.array(color)*.9),('blanco',caja(w,d-.10,.10,.002,1).mueve(0,.04,0),(.08,.08,.08))];n=max(1,round(w/.6));b=w/n
        for i in range(n):
            u=-w/2+b*(i+.5)
            for k,(z,a) in enumerate([(0,.375),(.38,.375)] if tipo=='cajones' else [(0,.755)]):l+=[('blanco',caja(b-.005,.02,a-.005,.003,1).mueve(u,-d/2,.102+z),color),('laton',caja(min(.18,b*.4),.018,.010,.004,1).mueve(u,-d/2-.018,.102+z+a-.055))]
        s.grupo(l,x,y,0,g)
        if enc:s.o.pon('marmol',en(caja(w+.004,d+.03,.03,.004,1).mueve(0,-.012,h),x,y,0,g))
        s.huella(x,y,g,w,d,h)
    def alto_cocina(s,x,y,g,w,z=1.48,h=.80,d=.36,color=BL):
        l=[('blanco',caja(w,d-.02,h,.002,1).mueve(0,.01,z),color)];n=max(1,round(w/.5));b=w/n
        for i in range(n):l.append(('blanco',caja(b-.005,.02,h-.004,.003,1).mueve(-w/2+b*(i+.5),-d/2,z+.002),color))
        s.grupo(l,x,y,0,g);s.o.pon('bombilla',en(caja(w-.1,.02,.006,.002,1).mueve(0,-.05,z-.007),x,y,0,g),lm=False);a=np.radians(g);s.o.luz(x+.05*np.sin(a),y-.05*np.cos(a),z-.03,10*w,3000,.05,'A',lx=w-.1,ly=.03,g=g)
    def grifo(s,x,y,z,g=0,h=.30,k='laton'):s.o.pon(k,en(tubo([(0,0,0),(0,0,h*.72)]+[(0,-.085*(1-np.cos(t)),h*.72+.09*np.sin(t)) for t in np.linspace(.2,2.9,10)]+[(0,-.172,h*.62)],.011,10)+cil(.022,.012,16)+tubo([(.0,0,.06),(.055,-.01,.085)],.006,8),x,y,z,g))
    def fregadero(s,x,y,z,g=0,w=.56,d=.40):
        q=[(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)];p=caja(w,d,.012,.005,1).mueve(0,0,-.004);s.o.pon('metal',en(p,x,y,z,g),(.52,.53,.54));s.o.pon('metal',en(caja(w-.05,d-.05,.004,.002,1).mueve(0,0,.0085),x,y,z,g),(.16,.165,.17));s.grifo(x+(-(d/2-.0))*np.sin(np.radians(g))*1.05,y+(d/2)*np.cos(np.radians(g))*1.05,z,g)
    def placa(s,x,y,z,g):
        s.o.pon('negro',en(caja(.60,.51,.006,.002,1),x,y,z,g),NEG)
        for u,v,r in((-.15,-.12,.09),(-.15,.13,.075),(.15,0,.12)):s.o.pon('metal',en(torno([(r,0),(r+.002,0.0006),(r-.002,.0006)],30).mueve(u,v,.0062),x,y,z,g),(.35,.35,.36))
    def nevera(s,x,y,g,w=.9,h=1.95,d=.70,color=(.30,.31,.32)):
        l=[('metal',caja(w,d-.05,h,.006,1).mueve(0,.02,.0),color)]
        for q in(-1,1):l+=[('metal',caja(w/2-.006,.05,h-.64,.010,2).mueve(q*w/4,-d/2+.02,.61),color),('metal',caja(.018,.03,.80,.007,1).mueve(q*.035,-d/2-.022,.85),(.7,.7,.7))]
        l+=[('metal',caja(w-.006,.05,.55,.010,2).mueve(0,-d/2+.02,.05),color),('metal',caja(.55,.03,.018,.007,1).mueve(0,-d/2-.022,.53),(.7,.7,.7))];s.grupo(l,x,y,0,g);s.huella(x,y,g,w,d,h)
    def horno(s,x,y,z,g):s.grupo([('negro',caja(.594,.022,.594,.006,1),(.05,.05,.055)),('negro',caja(.50,.004,.34,.004,1).mueve(0,-.0125,.10),(.02,.02,.022)),('metal',tubo([(-.24,-.045,.49),(.24,-.045,.49)],.008,10),(.72,.72,.72)),('bombilla',caja(.07,.002,.018,.001,1).mueve(0,-.0125,.545),(.5,.7,1))],x,y,z,g,lm=True)
    def campana(s,x,y,g,zt):s.grupo([('metal',caja(.70,.42,.05,.006,1).mueve(0,.02,1.62),NEG),('metal',caja(.26,.26,zt-1.67,.004,1).mueve(0,.10,1.67),NEG)],x,y,0,g)
    def taburete(s,x,y,g=0,color=ARENA):
        l=[('lino',cojin(.40,.40,.07,.22,8).mueve(0,0,.62),color),('nogal',cil(.18,.02,24).mueve(0,0,.61)),('laton',torno([(.165,0),(.171,.006),(.165,.012),(.159,.006),(.165,0)],28).mueve(0,0,.22))]
        for a in(45,135,225,315):l.append(('nogal',tubo([(.12*np.cos(np.radians(a)),.12*np.sin(np.radians(a)),.61),(.20*np.cos(np.radians(a)),.20*np.sin(np.radians(a)),0)],[.016,.012],8)))
        s.grupo(l,x,y,0,g);s.huella(x,y,g,.34,.34,.7);s.o.sitio('taburete',x,y,g,alto=.66)
    def inodoro(s,x,y,g):
        W=(.94,.94,.93);l=[('ceramica',rejilla(lambda u,v:(.185*np.cos(u*6.283)*(.70+.30*v**.6),-.10+.27*np.sin(u*6.283)*(.62+.38*v**.6)*np.where(np.sin(u*6.283)>0,.75,1.),.40*v),30,8),W),('ceramica',rejilla(lambda u,v:(.19*v*np.cos(u*6.283),-.10+.275*v*np.sin(u*6.283)*np.where(np.sin(u*6.283)>0,.75,1.),.425-.012*v**6),30,6),W),('ceramica',rejilla(lambda u,v:(.19*np.cos(u*6.283),-.10+.275*np.sin(u*6.283)*np.where(np.sin(u*6.283)>0,.75,1.),.395+.02*v),30,2),W),('ceramica',caja(.38,.16,.80,.02,2).mueve(0,.20,0),W),('metal',caja(.09,.05,.006,.002,1).mueve(0,.20,.80),(.8,.8,.8))];s.grupo(l,x,y,0,g);s.huella(x,y,g,.4,.66,.8)
    def lavabo(s,x,y,g,w=1.2,senos=1,mad='roble',z=.80):
        l=[(mad,caja(w,.46,.44,.006,1).mueve(0,0,z-.46)),('marmol',caja(w+.01,.48,.025,.004,1).mueve(0,-.005,z-.02))]
        for q in(0,1):l+=[(mad,caja(w-.012,.016,.21,.004,1).mueve(0,-.236,z-.45+q*.215),(1.06,1.05,1.03)),('laton',caja(.2,.016,.01,.004,1).mueve(0,-.252,z-.30+q*.215))]
        s.grupo(l,x,y,0,g);a=np.radians(g)
        for i in range(senos):
            u=(i-(senos-1)/2)*w*.5;p=torno([(0,.012),(.15,.022),(.19,.115),(.198,.12),(.205,.115),(.17,0),(0,0)][::-1],36);s.o.pon('ceramica',en(p.mueve(u,-.03,z+.006),x,y,0,g),(.95,.95,.94));s.grifo(x+u*np.cos(a)-.18*np.sin(a),y+u*np.sin(a)+.18*np.cos(a),z+.005,g,.27)
        s.huella(x,y,g,w,.48,z)
    def banera(s,x,y,g,w=1.65,d=.75):
        el=lambda u,k,z:(k*w/2*np.sign(np.cos(u*6.283))*np.abs(np.cos(u*6.283))**.75,k*d/2*np.sign(np.sin(u*6.283))*np.abs(np.sin(u*6.283))**.75,z);W=(.95,.95,.94)
        l=[('ceramica',rejilla(lambda u,v:el(u,.80+.20*v**1.5,.57*v),48,8),W),('ceramica',rejilla(lambda u,v:el(1-u,.94-.22*(1-v)**1.6,.12+.45*v),48,8),W),('ceramica',rejilla(lambda u,v:el(u,1-.06*v,.57+.012*np.sin(v*3.14)),48,4),W),('ceramica',rejilla(lambda u,v:el(1-u,.72*(1-v)+.001,.12),48,3),W)];s.grupo(l,x,y,0,g);s.huella(x,y,g,w,d,.6);a=np.radians(g);px,py=x+(w/2+.10)*np.cos(a),y+(w/2+.10)*np.sin(a);s.o.pon('laton',tubo([(px,py,0),(px,py,.85),(px-.05*np.cos(a),py-.05*np.sin(a),.95),(px-.22*np.cos(a),py-.22*np.sin(a),.93),(px-.24*np.cos(a),py-.24*np.sin(a),.86)],.013,10))
    def ducha(s,x0,y0,x1,y1,zt,lado='x0'):
        s.o.pon('ceramica',losa([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],0,.035),(.55,.55,.54));cx,cy=(x0+x1)/2,(y0+y1)/2;s.o.pon('laton',tubo([(x1-.02,cy,.95),(x1-.05,cy,.95),(x1-.05,cy,2.05),(x1-.38,cy,2.08)],.010,8)+cil(.12,.012,28).mueve(x1-.38,cy,2.055));s.o.pon('cristal',caja(.010,abs(y1-y0),1.95,.002,1).mueve(x0,cy,.035),lm=False);s.o.pon('metal',caja(.02,abs(y1-y0),.02,.003,1).mueve(x0,cy,1.98),NEG);s.o.tope(x0,y0,x1,y1,2.)
    def toallero(s,x,y,z,g,w=.55,color=(.80,.74,.66)):s.o.pon('laton',en(tubo([(-w/2,0,0),(-w/2,-.07,0),(w/2,-.07,0),(w/2,0,0)],.008,8),x,y,z,g));s.o.pon('algodon',en(rejilla(lambda u,v:((u-.5)*w*.72,-.07-.016*np.cos(v*np.pi*2-np.pi)*1.0-.004*np.sin(u*20),.012-.50*np.abs(2*v-1)*np.where(v<.5,1,.86)+.0),14,16,doble=True),x,y,z,g),color)
    def escritorio(s,x,y,g,w=1.7,d=.78):
        l=[('nogal',caja(w,d,.036,.008,2).mueve(0,0,.72)),('cuero',caja(w*.46,d*.52,.004,.002,1).mueve(0,-.06,.756),(.16,.26,.24))]
        for q in(-1,1):
            l.append(('nogal',caja(.42,d-.08,.52,.006,1).mueve(q*(w/2-.25),0,.20)))
            for i in range(3):l+=[('nogal',caja(.40,.014,.16,.005,1).mueve(q*(w/2-.25),d/2-.035,.21+i*.17),(1.25,1.2,1.15)),('laton',caja(.10,.014,.010,.004,1).mueve(q*(w/2-.25),d/2-.022,.31+i*.17))]
            for e in(-1,1):
                for f in(-1,1):l.append(('laton',cil(.012,.20,8).mueve(q*(w/2-.25)+f*.17,e*(d/2-.09),0)))
        l.append(('nogal',caja(w-.9,.018,.34,.004,1).mueve(0,-d/2+.07,.38)));s.grupo(l,x,y,0,g);s.huella(x,y,g,w,d,.76)
    def sillon_oficina(s,x,y,g,color=(.22,.14,.10)):
        l=[('cuero',cojin(.54,.52,.13,.22,10).mueve(0,0,.44),color),('cuero',cojin(.52,.66,.12,.25,12,.004).mueve(0,0,0,rx=80).mueve(0,.27,.84),color),('metal',cil(.028,.26,14).mueve(0,0,.16),(.6,.6,.6))]
        for i in range(5):a=np.radians(72*i+18);l+=[('metal',tubo([(0,0,.14),(.30*np.cos(a),.30*np.sin(a),.07)],[.024,.014],8),(.6,.6,.6)),('metal',cil(.028,.03,12).mueve(0,0,0,rx=90).mueve(.30*np.cos(a),.30*np.sin(a)+.015,.028),NEG)]
        for q in(-1,1):l.append(('metal',tubo([(q*.24,.02,.47),(q*.31,.0,.50),(q*.31,-.02,.66),(q*.30,-.16,.67)],.012,8),(.6,.6,.6)));l.append(('cuero',caja(.055,.26,.03,.012,2).mueve(q*.305,-.05,.67),color))
        s.grupo(l,x,y,0,g);s.huella(x,y,g,.5,.5,.8);s.o.sitio('oficina',x,y,g,alto=.53)
    def chimenea(s,x,y,g,zt,w=1.5):
        s.o.pon('piedra',en(junta([caja(.26,.42,1.0,.012,1).mueve(q*(w/2-.13),0,0) for q in(-1,1)]+[caja(w,.43,.30,.012,1).mueve(0,0,1.0)]),x,y,0,g),(1.04,1.03,1.02));s.o.pon('nogal',en(caja(w+.22,.52,.09,.01,2).mueve(0,-.03,1.30),x,y,0,g));s.o.pon('metal',en(caja(w-.52,.02,1.0,.002,1).mueve(0,.18,0),x,y,0,g),(.05,.05,.05));s.o.pon('granito',en(caja(w+.10,.86,.05,.01,1).mueve(0,-.20,0),x,y,0,g));s.o.pon('metal',en(caja(w-.60,.30,.68,.02,2).mueve(0,.02,.10),x,y,0,g),(.07,.07,.075));s.o.pon('fuego',en(cuadro((-.32,-.134,.20),(.32,-.134,.20),(.32,-.134,.66),(-.32,-.134,.66)),x,y,0,g),uv=[(0,0),(1,0),(1,1),(0,1)],lm=False)
        for q in(-1,0,1):s.o.pon('nogal',en(cil(.05,.36,12).mueve(0,0,0,ry=90).mueve(-.18+q*.02,-.06+.05*q,.16+.06*(q==0)),x,y,0,g),(.7,.6,.55))
        a=np.radians(g);s.o.luz(x+.30*np.sin(a),y-.30*np.cos(a),.42,16,1900,.12);s.huella(x,y,g,w+.1,.5,1.4)
    def frutero(s,x,y,z):
        s.o.pon('ceramica',torno([(0,0),(.05,0),(.06,.01),(.13,.055),(.155,.075),(.148,.077),(.12,.055),(0,.018)],30).mueve(x,y,z),(.85,.83,.78));q=np.random.default_rng(3)
        for i,k in enumerate([(.78,.42,.08),(.80,.45,.10),(.62,.12,.08),(.50,.60,.16),(.66,.15,.09)]):a=i*1.26;s.o.pon('ceramica',torno([(0,-.034),(.022,-.030),(.035,-.008),(.034,.012),(.018,.031),(0,.028)],16).mueve(x+.06*np.cos(a)*(i>0),y+.06*np.sin(a)*(i>0),z+.075+.02*(i==0)),k)
    def servicio(s,x,y,z,g=0):
        s.o.pon('ceramica',torno([(0,.004),(.085,.006),(.13,.018),(.135,.020),(.132,.014),(.08,0),(0,0)][::-1],32).mueve(x,y,z),(.93,.92,.90));s.o.pon('lino',en(caja(.44,.31,.003,.001,1),x,y,z-.0032,g),(.62,.68,.70));a=np.radians(g);s.o.pon('metal',en(junta([caja(.013,.19,.003,.001,1).mueve(u,0,0) for u in(-.165,.165,.185)]),x,y,z,g),(.75,.75,.75));s.o.pon('cristal',torno([(0,0),(.032,0),(.004,.006),(.004,.085),(.036,.13),(.034,.20)],20).mueve(x+.13*np.cos(a)-.17*np.sin(a),y+.13*np.sin(a)+.17*np.cos(a),z),lm=False)
K_CER=[(.86,.84,.80),(.30,.42,.46),(.62,.34,.24),(.25,.30,.27),(.78,.70,.56)]
