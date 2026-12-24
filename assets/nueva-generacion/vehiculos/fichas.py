import sys; sys.path.insert(0,'/home/claude/mm/ng/lib')
from vehiculo import *
from pilotoA import p as base

def compacto():
    F=dict(base); F['luneta']=[(.7,-2.0),(.95,-1.95),(1.15,-1.88),(1.36,-1.745),(1.6,-1.5)]; r,Ra=F['r'],F['Ra']
    F.update(id='MM-VEH-T01',nombre='Brisa',clase='turismo compacto, cinco puertas',matricula='4071 OAE',llanta=.216,radios='5dobles',tri=[30000,8000,1500,420],
     ybajos=lambda z:np.interp(z,[-2.05,-1.72,-1.60,1.55,1.75,2.05],[.40,.36,.275,.275,.27,.27]),
     puertas=[dict(id='PUERTA_D',poly=[(.98,.27),(1.0,.62),(.93,.97),(.68,1.125),(.18,1.385),(.0,1.41),(-.13,1.415),(-.17,.27)],bisagra=(.93,.62),rad=.05),
              dict(id='PUERTA_T',poly=[(-.18,.27),(-.14,1.415),(-.80,1.408),(-1.10,1.36),(-1.30,1.06),(-1.33,.95),(-1.05,.27)],bisagra=(-.19,.62),rad=.05)],
     cristales=[dict(poly=[(-.215,.975),(-.215,1.40),(-.085,1.40),(-.085,.975)],rad=.004,mat='PINTURA_2',goma=.0),dict(poly=[(.79,.985),(.60,1.105),(.15,1.345),(-.10,1.378),(-.12,.985)],rad=.02,marco='GOMA'),dict(poly=[(-.20,.985),(-.185,1.385),(-.78,1.378),(-1.03,1.335),(-1.21,1.06),(-1.20,1.0)],rad=.03),
               dict(poly=[(-1.36,1.05),(-1.235,1.31),(-1.33,1.30),(-1.56,1.10),(-1.52,1.05)],rad=.02,mat='VIDRIO_OSCURO')],
     frontal=[dict(mat='VIDRIO',poly=[(0,.962),(.35,.968),(.70,.985),(.665,1.05),(.535,1.338),(.42,1.358),(.22,1.373),(0,1.378)],centro=1,rad=.03,borde=.02,nz=.30,zona=lambda C:(C[:,2]>.12)&(C[:,1]>.94)),
              dict(mat='VIDRIO_FARO',poly=[(.50,.615),(.66,.60),(.90,.655),(.90,.80),(.74,.765),(.56,.70)],zmin=1.42,rad=.018),
              dict(mat='PLASTICO',poly=[(0,.59),(.46,.60),(.50,.665),(.44,.69),(0,.70)],centro=1,rad=.015),
              dict(mat='JUNTA',poly=[(0,.25),(.50,.25),(.60,.42),(.52,.46),(0,.46)],centro=1,rad=.03),
              dict(mat='PLASTICO',poly=[(.66,.30),(.80,.33),(.80,.50),(.72,.47)],rad=.02,zmin=1.5)],
     trasero=[dict(panel=1,nodo='PORTON',mat='',poly=[(0,.575),(.50,.575),(.56,.66),(.60,.90),(.655,.99),(.575,1.325),(.32,1.36),(0,1.372)],centro=1,rad=.04,bisagra=(0,1.405,-1.69),abre=78),
              dict(mat='VIDRIO_OSCURO',poly=[(0,1.055),(.585,1.045),(.52,1.275),(.30,1.305),(0,1.316)],centro=1,rad=.05,borde=.014,nodo='PORTON'),
              dict(mat='LUZ_POSICION',nodo='LUZ_POSICION',poly=[(.34,.785),(.90,.765),(.90,.985),(.62,.965),(.38,.885)],rad=.02,zmin=-1.60),
              dict(mat='LUZ_FRENO',nodo='LUZ_FRENO',poly=[(.64,.885),(.90,.885),(.90,.935),(.65,.925)],rad=.008,zmin=-1.66),
              dict(mat='LUZ_INTERMITENTE',nodo='LUZ_INTERMITENTE_T',poly=[(.64,.845),(.90,.845),(.90,.875),(.64,.875)],rad=.008,zmin=-1.66),
              dict(mat='LUZ_MARCHA_ATRAS',nodo='LUZ_MARCHA_ATRAS',poly=[(.42,.825),(.575,.825),(.575,.865),(.44,.865)],rad=.008)],
     capo=[(.0,1.845),(.25,1.835),(.45,1.785),(.63,1.63),(.735,1.10),(.72,1.02),(0,1.13)][::-1],zcapo=.98,bisagracapo=(.93,1.05),
     lineas=[dict(f=lambda q:np.where(q[:,1]<.80,q[:,2]-1.62-(.80-q[:,1])*.05,9),zona=lambda C:(C[:,0]>.6)&(C[:,1]>.27)&(C[:,1]<.70)&(C[:,2]>1.5)&(C[:,2]<1.8)),
             dict(f=lambda q:np.where(q[:,1]<.79,q[:,2]+1.735,9),zona=lambda C:(C[:,0]>.6)&(C[:,1]>.36)&(C[:,1]<.79)&(C[:,2]<-1.6)&(C[:,2]>-1.85))],
     yplaca=(.525,.70),
     opticas=[dict(focos=[(.755,.70,.034,'LUZ_CRUCE'),(.665,.675,.030,'LUZ_CRUCE')],tiras=[([(.52,.628),(.66,.615),(.76,.633),(.795,.665),(.800,.72),(.80,.755)],.0065,'LUZ_DIURNA'),([(.60,.70),(.70,.735),(.77,.755)],.006,'LUZ_INTERMITENTE')],fondo=[(.50,.60),(.66,.585),(.80,.62),(.80,.785),(.74,.775),(.56,.715)],hondo=.045)],
     retro=dict(z=.71,y=1.0,tam=(.20,.10,.135),brazo=.05,sube=.055),manillas=[dict(id='PUERTA_D',pos=(-.02,.815)),dict(id='PUERTA_T',pos=(-1.02,.835))],
     limpias=[(.62,.02,0),(-.06,-.60,0)],ylimpia=.975,
     hab=dict(umbral=[(.86,-.17),(-.19,-1.02)],suelo=.29,zona=(-1.62,1.02),ancho=.72,tablero=(.56,.955,.42),volante=(.36,.93,.40,-24,.185),consola=(-.42,.60,.22),
        plazas=[dict(pos=(.36,.56,-.10),anclas=[('ANCLA_CONDUCTOR',(.36,.56,-.10),dict(tipo='asiento')),('ANCLA_ACCESO_CONDUCTOR',(1.35,0,.30),dict(tipo='acceso'))]),dict(pos=(-.36,.56,-.10),anclas=[('ANCLA_PASAJERO_1',(-.36,.56,-.10),dict(tipo='asiento')),('ANCLA_ACCESO_PASAJERO_1',(-1.35,0,.30),dict(tipo='acceso'))]),
                dict(pos=(.40,.58,-.95),w=.46,alto=.56,anclas=[('ANCLA_PASAJERO_2',(.40,.58,-.95),dict(tipo='asiento'))]),dict(pos=(0,.58,-.95),w=.34,alto=.56,cab=False,anclas=[('ANCLA_PASAJERO_3',(0,.58,-.95),dict(tipo='asiento'))]),dict(pos=(-.40,.58,-.95),w=.46,alto=.56,anclas=[('ANCLA_PASAJERO_4',(-.40,.58,-.95),dict(tipo='asiento'))])]),
     vano=(1.02,1.74,.42,.55,.36),extras=[placas,opticas,retrovisor,manillas,limpias,habitaculo,vano_motor,detalle_compacto],
     mats=dict(PINTURA=dict(color='#1f4468')),
     variantes={'Rojo tinto':'#8d1f24','Blanco':'#e6e6e1','Gris grafito':'#3a3d41','Plata':'#a9adb0','Azul ría':'#1f4468','Verde pino':'#24483a','Negro':'#121315','Arena':'#a8977c'})
    return F
def detalle_compacto(P,c,F,k):
    if k>1: return
    # lamas de la entrada inferior y parrilla
    if k==0:
        for y in(.30,.35,.40):
            q=[(x,y,c.zf(abs(x),y)-.012) for x in np.linspace(-.50,.50,13)]; P.pon('CARROCERIA','PLASTICO',tubo(q,.009,6))
        q=[(x,.645,c.zf(abs(x),.645)+.002) for x in np.linspace(-.44,.44,13)]; P.pon('CARROCERIA','CROMO',tubo(q,.006,6))
        P.pon('PORTON','GOMA',tubo([(0,1.075,c.zr(0,1.075)-.012),(-.18,1.085,c.zr(.18,1.085)-.013),(-.36,1.10,c.zr(.36,1.10)-.013)],[.009,.007,.004],6))
        P.pon('CARROCERIA','GOMA',mueve(caja(.05,.035,.13,.015,2),(0,c.yt(0,-1.42)+.012,-1.42),(-4,0,0)))
        P.pon('CARROCERIA','ACERO',mueve(cil(.027,.10,14,'z'),(-.52,.25,-1.98)))
    P.nodo('LUZ_FRENO_C',padre='PORTON'); P.pon('LUZ_FRENO_C','LUZ_FRENO',mueve(caja(.30,.018,.02,.006,1),(0,1.386,c.zr(0,1.386)-.002)))

def furgon():
    r=.338;Ra=.375
    F=dict(id='MM-VEH-F01',nombre='Faro',clase='furgón mediano de carga',matricula='2816 UEI',ancho=1.93,zf=2.50,zr=-2.46,ymin=.19,r=r,Ra=Ra,ejes=(1.63,-1.47),ybelt=1.12,ytecho=1.97,llanta=.21,radios='acero',matllanta='LLANTA_GRIS',mattapa='PLASTICO',neumatico=.215,
     deck=[(-2.6,1.12),(1.2,1.14),(1.75,1.115),(2.1,1.03),(2.35,.90),(2.55,.74)],planta=[(-2.6,.925),(-2.2,.955),(-1,.960),(1.0,.960),(1.8,.945),(2.5,.86)],
     lado=[(.1,.94),(.25,.965),(.42,.99),(.62,1.),(.9,1.),(1.12,.99),(1.4,.97)],hombro=[(-2.6,1.02),(1.0,1.0),(2.5,.90)],nervio=.014,faldon=.40,
     frente=[(.1,-.14),(.22,-.05),(.36,0),(.6,-.005),(.76,-.05),(.92,-.14),(1.2,-.34)],zaga=[(.1,-.10),(.25,-.03),(.4,0),(.6,-.015),(2.,-.03)],bajo=[(-2.6,.30),(-2.1,.24),(-1.5,.21),(1.6,.21),(2.2,.23),(2.6,.27)],
     arcof=.30,arcor=.05,expr=6.,rcf=.25,rcr=.10,parabrisas=[(.8,2.18),(1.12,1.80),(1.5,1.38),(1.86,1.00),(2.1,.72)],luneta=[(.7,-2.44),(1.1,-2.435),(1.85,-2.375),(2.1,-2.34)],
     techo=[(-2.6,1.925),(-2.0,1.95),(-.5,1.97),(.4,1.955),(1.0,1.88),(1.4,1.75)],rail=[(-2.6,.76),(-1.5,.79),(.5,.79),(1.8,.74)],wbelt=.985,rrail=.14,arcop=.20,arcol=.04,rl=.06,rp=.09,cosl=.98,
     tri=[24000,7000,1500,420],ybajos=lambda z:np.interp(z,[-2.5,-2.1,-1.95,1.95,2.15,2.5],[.46,.42,.30,.30,.42,.44]),
     puertas=[dict(id='PUERTA_D',poly=[(1.60,.32),(1.60,.80),(1.52,1.14),(1.22,1.47),(.93,1.80),(.80,1.845),(.47,1.845),(.47,.32)],bisagra=(1.55,.75),rad=.06),
              dict(id='PUERTA_CORREDERA_',lados='D',poly=[(.44,.32),(.44,1.845),(-.62,1.845),(-.62,.32)],bisagra=(.44,.75),rad=.05,giro='traslacion',abre=0,desliza=[-.07,0,-1.06])],
     cristales=[dict(poly=[(1.36,1.16),(1.13,1.42),(.83,1.735),(.55,1.735),(.55,1.16)],rad=.035)],
     frontal=[dict(mat='VIDRIO',poly=[(0,1.155),(.40,1.15),(.76,1.13),(.72,1.35),(.64,1.735),(.35,1.775),(0,1.785)],centro=1,rad=.04,borde=.025,nz=.3,zona=lambda C:(C[:,2]>.7)&(C[:,1]>1.09)),
              dict(mat='VIDRIO_FARO',poly=[(.56,.74),(.74,.72),(.98,.76),(.98,1.02),(.80,.985),(.62,.90)],zmin=1.98,rad=.03),
              dict(mat='PLASTICO',poly=[(0,.71),(.52,.72),(.56,.86),(.50,.89),(0,.90)],centro=1,rad=.02),dict(mat='JUNTA',poly=[(0,.27),(.52,.27),(.62,.38),(.58,.46),(0,.46)],centro=1,rad=.02)],
     trasero=[dict(panel=1,porlado=1,nodo='PUERTA_TRASERA_',mat='',poly=[(0.0,.47),(.80,.47),(.80,1.10),(.715,1.86),(0.0,1.875)],rad=.03,bisagra=(.80,1.1,-2.40),abre=-100),
              dict(mat='LUZ_POSICION',nodo='LUZ_POSICION',poly=[(.835,.78),(1.0,.78),(1.0,1.30),(.835,1.30)],rad=.012,zmin=-2.26),dict(mat='LUZ_FRENO',nodo='LUZ_FRENO',poly=[(.845,1.13),(1.0,1.13),(1.0,1.285),(.845,1.285)],rad=.01,zmin=-2.28),
              dict(mat='LUZ_INTERMITENTE',nodo='LUZ_INTERMITENTE_T',poly=[(.845,1.01),(1.0,1.01),(1.0,1.115),(.845,1.115)],rad=.01,zmin=-2.28),dict(mat='LUZ_MARCHA_ATRAS',nodo='LUZ_MARCHA_ATRAS',poly=[(.845,.89),(1.0,.89),(1.0,.995),(.845,.995)],rad=.01,zmin=-2.28)],
     capo=[(0,2.32),(.35,2.29),(.62,2.18),(.80,1.86),(.76,1.72),(.4,1.80),(0,1.82)][::-1],zcapo=1.6,bisagracapo=(1.10,1.80),yplaca=(.60,.62),
     lineas=[dict(f=lambda q:q[:,1]-1.0,zona=lambda C:(C[:,0]>.8)&(C[:,2]<-.66)&(C[:,2]>-2.0)&(C[:,1]<1.1)&(C[:,1]>.9)),dict(f=lambda q:q[:,2]-2.03,zona=lambda C:(C[:,0]>.6)&(C[:,1]>.44)&(C[:,1]<.74)&(C[:,2]>1.95)&(C[:,2]<2.1))],
     opticas=[dict(focos=[(.76,.84,.048,'LUZ_CRUCE'),(.655,.82,.036,'LUZ_CRUCE')],tiras=[([(.585,.755),(.74,.74),(.84,.765),(.865,.85),(.865,.95)],.008,'LUZ_DIURNA'),([(.68,.915),(.76,.945),(.83,.965)],.009,'LUZ_INTERMITENTE')],hondo=.05)],
     retro=dict(z=1.33,y=1.18,tam=(.19,.27,.14),brazo=.07,sube=.10,mat='PLASTICO'),manillas=[dict(id='PUERTA_D',pos=(.60,1.0),mat='PLASTICO'),dict(id='PUERTA_CORREDERA_',pos=(.30,1.0),mat='PLASTICO',lados='D')],
     limpias=[(.68,.02,0),(-.06,-.66,0)],ylimpia=1.145,subelimpia=.05,mats=dict(PINTURA=dict(color='#dfe0dc',met=0.,rug=.35)),yinterior=.5,
     hab=dict(umbral=[(1.22,-.62)],suelo=.42,zona=(-2.30,1.55),ancho=.86,tablero=(1.17,1.17,.50),volante=(.42,1.115,1.02,-34,.20),plazas=[dict(pos=(.42,.80,.50),recl=10,anclas=[('ANCLA_CONDUCTOR',(.42,.80,.50),dict(tipo='asiento')),('ANCLA_ACCESO_CONDUCTOR',(1.45,0,.95),dict(tipo='acceso'))]),
        dict(pos=(-.08,.80,.50),w=.40,recl=10,anclas=[('ANCLA_PASAJERO_1',(-.08,.80,.50),dict(tipo='asiento'))]),dict(pos=(-.50,.80,.50),w=.42,recl=10,anclas=[('ANCLA_PASAJERO_2',(-.50,.80,.50),dict(tipo='asiento')),('ANCLA_ACCESO_PASAJERO_1',(-1.45,0,.95),dict(tipo='acceso'))])]),
     vano=(1.62,2.20,.50,.56,.42),extras=[placas,opticas,retrovisor,manillas,limpias,habitaculo,vano_motor,detalle_furgon],variantes={'Blanco':'#dfe0dc','Gris':'#6d7174','Azul':'#23456b','Rojo':'#8a2622','Amarillo':'#c99a1d','Negro':'#17181a'})
    return F
def detalle_furgon(P,c,F,k):
    if k>1: return
    P.pon('INTERIOR','INTERIOR_CLARO',mueve(caja(1.56,1.26,.03,0),(0,1.07,.05)))
    P.nodo('ANCLA_CARGA',(0,.42,-1.1),'VEHICULO',tipo='carga',medidas=[1.5,1.3,2.2])
    if k==0:
        q=[(x,.805,c.zf(abs(x),.805)+.003) for x in np.linspace(-.48,.48,11)]; P.pon('CARROCERIA','CROMO',tubo(q,.007,6))
        for y in(.32,.37,.42): P.pon('CARROCERIA','PLASTICO',tubo([(x,y,c.zf(abs(x),y)-.01) for x in np.linspace(-.52,.52,11)],.009,6))
        P.pon('PUERTA_TRASERA_D','PLASTICO',mueve(caja(.05,.16,.035,.012,1),(-.06,.98,c.zr(.06,.98)-.012)))
        for sg,l in((1,'I'),(-1,'D')):
            for y in(.68,1.62): P.pon('PUERTA_TRASERA_'+l,'PLASTICO',mueve(cil(.014,.10,10),(sg*(.805 if y<1 else .765),y,c.zr(.78 if y<1 else .74,y)-.006)))
        P.pon('CARROCERIA','PLASTICO',mueve(caja(1.60,.07,.16,.02,1),(0,.42,-2.50)))
    P.nodo('LUZ_FRENO_C',padre='VEHICULO'); P.pon('LUZ_FRENO_C','LUZ_FRENO',mueve(caja(.26,.022,.02,.006,1),(0,1.905,c.zr(0,1.905)-.002)))

def autobus():
    r=.48;Ra=.545; W=1.25
    ven=lambda a,b,l='ID',y0=1.30,y1=2.50:dict(poly=[(a,y0),(b,y0),(b,y1),(a,y1)],rad=.06,lados=l,goma=.02,mat='VIDRIO')
    izq=[ven(4.62,3.62,'I',1.18)]+[ven(a,a-1.30,'I') for a in(3.56,2.20,.84,-.52,-1.88,-3.24)]; der=[ven(3.42,2.20,'D'),ven(2.14,1.02,'D')]+[ven(a,a-1.30,'D') for a in(-.52,-1.88,-3.24)]
    hoja=lambda id,a,b,bis:dict(id=id,lados='D',poly=[(a,.36),(b,.36),(b,2.56),(a,2.56)],rad=.03,bisagra=(bis,1.4),abre=88 if bis==max(a,b) else -88)
    F=dict(techo=[(-5.4,3.05),(5.4,3.05)],id='MM-VEH-B01',nombre='Landro',clase='autobús interurbano de 10,5 m',matricula='5038 EIO',largo=1,ancho=2*W,zf=5.25,zr=-5.25,ymin=.26,r=r,Ra=Ra,ejes=(2.92,-2.72),ybelt=1.22,ytecho=3.06,llanta=.285,radios='bus',matllanta='LLANTA_GRIS',neumatico=.28,gemelas=1,xrueda=W-.035,pasorueda=.52,h=.036,aleta=0.,
     deck=[(-5.4,3.0),(-4.8,3.055),(4.2,3.055),(4.9,3.02),(5.4,2.94)],coronadeck=.05,planta=[(-5.4,1.235),(-4.8,1.25),(4.4,1.25),(5.0,1.235),(5.4,1.20)],lado=[(.2,.982),(.4,.995),(.7,1.),(1.25,1.),(2.0,.985),(2.6,.965),(3.1,.93)],
     frente=[(.2,-.10),(.45,-.01),(.8,0),(1.15,-.02),(1.8,-.13),(2.6,-.33),(3.1,-.50)],zaga=[(.2,-.06),(.45,0),(1.2,0),(2.,-.04),(3.1,-.12)],bajo=[(-5.4,.44),(-4.4,.33),(-3,.29),(3.6,.29),(4.6,.33),(5.4,.38)],arcof=.26,arcor=.10,expf=3.2,expr=5.,rcf=.42,rcr=.26,rd=.30,
     tri=[34000,10000,2000,500],ybajos=.50,puertas=[hoja('PUERTA_1A_',4.74,4.215,4.74),hoja('PUERTA_1B_',4.205,3.68,3.68),hoja('PUERTA_2A_',.86,.205,.86),hoja('PUERTA_2B_',.195,-.46,-.46)],
     cristales=izq+der+[ven(4.68,4.27,'D',.62,2.46),ven(4.15,3.74,'D',.62,2.46),ven(.80,.26,'D',.62,2.46),ven(.14,-.40,'D',.62,2.46)],
     franjas=[dict(f=lambda q:np.maximum(1.255-q[:,1],q[:,1]-2.545),zona=lambda C:(C[:,0]>W*.7),mat='PINTURA_2'),dict(f=lambda q:np.abs(q[:,1]-(.86+.02*q[:,2]))-.11,mat='PINTURA_3')],
     frontal=[dict(mat='VIDRIO',poly=[(0,1.20),(1.02,1.22),(1.14,1.40),(1.10,2.42),(0,2.46)],centro=1,rad=.07,borde=.05,nz=.25,matborde='PINTURA_2',zona=lambda C:(C[:,2]>4.3)&(C[:,1]>1.0)),dict(mat='VIDRIO_OSCURO',poly=[(0,2.53),(.86,2.53),(.86,2.80),(0,2.80)],centro=1,rad=.03,nz=.2,zona=lambda C:(C[:,2]>4.3)&(C[:,1]>2.4)),
              dict(mat='VIDRIO_FARO',poly=[(.60,.60),(1.03,.62),(1.06,.88),(.96,.91),(.64,.78)],rad=.03),dict(mat='PINTURA_2',poly=[(0,.55),(.50,.55),(.56,.72),(.50,.80),(0,.80)],centro=1,rad=.03)],
     trasero=[dict(mat='VIDRIO_OSCURO',poly=[(0,1.55),(1.0,1.55),(.96,2.50),(0,2.50)],centro=1,rad=.08,borde=.02),dict(panel=1,nodo='TAPA_MOTOR',mat='',poly=[(0,.62),(.88,.62),(.88,1.42),(0,1.42)],centro=1,rad=.05,bisagra=(0,1.42,-5.24),abre=80),
              dict(mat='LUZ_POSICION',nodo='LUZ_POSICION',poly=[(.96,1.12),(1.12,1.12),(1.12,1.24),(.96,1.24)],rad=.02),dict(mat='LUZ_FRENO',nodo='LUZ_FRENO',poly=[(.96,.98),(1.12,.98),(1.12,1.10),(.96,1.10)],rad=.02),dict(mat='LUZ_INTERMITENTE',nodo='LUZ_INTERMITENTE_T',poly=[(.96,.84),(1.12,.84),(1.12,.96),(.96,.96)],rad=.02),dict(mat='LUZ_MARCHA_ATRAS',nodo='LUZ_MARCHA_ATRAS',poly=[(.96,.70),(1.12,.70),(1.12,.82),(.96,.82)],rad=.02)],
     yplaca=(.46,.50),opticas=[dict(focos=[(.94,.755,.07,'LUZ_CRUCE'),(.78,.71,.055,'LUZ_CRUCE')],tiras=[([(.67,.63),(.90,.635),(1.0,.65)],.010,'LUZ_DIURNA'),([(.86,.835),(.98,.872),(1.01,.872)],.011,'LUZ_INTERMITENTE')],hondo=.06)],
     retro=dict(z=4.93,y=2.45,tam=(.21,.12,.40),brazo=.12,sube=-.12,mat='PINTURA_2'),retropadre='x',limpias=[(.95,.04,0),(-.10,-.95,0)],ylimpia=1.22,subelimpia=.08,yinterior=.55,
     mats=dict(PINTURA=dict(color='#e4e4de',met=0.,rug=.35),PINTURA_3=dict(color='#14607a',met=.1,rug=.35,barniz=1.),PINTURA_2=dict(color='#0d0f11')),
     hab=dict(kasiento=1,anchotab=.93,suelo=.40,zona=(-5.0,4.95),ancho=1.17,tablero=(4.60,1.16,.62),volante=(.68,1.13,4.42,-52,.225),plazas=plazas_bus()),extras=[placas,opticas,retrovisor,limpias,habitaculo,detalle_bus],
     variantes={'Ria':['#e4e4de','#14607a'],'Bosque':['#e4e4de','#2f6b46'],'Vino':['#dcd8cf','#7d2230'],'Plata':['#b3b7b9','#2b3036']})
    return F
def plazas_bus():
    L=[dict(pos=(.68,.86,3.86),w=.50,alto=.68,recl=8,anclas=[('ANCLA_CONDUCTOR',(.68,.86,3.86),dict(tipo='asiento'))])]; n=0
    filas=[(1,1.86,.40),(1,1.10,.40),(1,.34,.40),(1,-.42,.40),(-1,1.62,.40),(-1,-1.10,.40)]+[(s,z,.78) for z in(-1.90,-2.66,-3.42) for s in(1,-1)]
    for s,z,y in filas:
        for x in(.94,.50): n+=1; L.append(dict(pos=(s*x,y+.47,z),w=.42,alto=.60,recl=9,mats=('TELA_BUS','TAPICERIA_2'),piso=1.06 if abs(z+2.66)<.1 else y,anclas=[(f'ANCLA_PASAJERO_{n}',(s*x,y+.47,z),dict(tipo='asiento'))]))
    for x in(.94,.47,0,-.47,-.94): n+=1; L.append(dict(pos=(x,1.25,-4.45),w=.43,alto=.60,recl=9,mats=('TELA_BUS','TAPICERIA_2'),piso=.80,anclas=[(f'ANCLA_PASAJERO_{n}',(x,1.25,-4.45),dict(tipo='asiento'))]))
    return L
def detalle_bus(P,c,F,k):
    P.nodo('ANCLA_ACCESO_1',(-1.75,0,4.21),'VEHICULO',tipo='acceso'); P.nodo('ANCLA_ACCESO_2',(-1.75,0,.20),'VEHICULO',tipo='acceso')
    for i,z in enumerate((2.7,1.9,.2,-1.0)): P.nodo(f'ANCLA_DE_PIE_{i+1}',(0,.40,z),'VEHICULO',tipo='de_pie')
    if k<3: P.pon('CARROCERIA','PINTURA',mueve(caja(1.7,.22,2.6,.09,[3,2,1][k]),(0,3.12,-.4)))
    if k>1: return
    P.pon('INTERIOR','SALPICADERO',mueve(caja(1.38,.40,3.55,0),(0,.60,-3.25)))
    for sg in(1,-1):
        for z0,z1 in((-1.48,-2.14),(-3.30,-5.02)): P.pon('INTERIOR','SALPICADERO',mueve(caja(.50,.40,z0-z1,0),(sg*.93,.60,(z0+z1)/2)))
        for z in(2.92,-2.72): P.pon('INTERIOR','SALPICADERO',mueve(caja(.52,.03,1.18,0),(sg*.945,1.045,z))); P.pon('INTERIOR','SALPICADERO',mueve(caja(.03,.66,1.18,0),(sg*.695,.73,z)))
        for z in(2.34,3.50,-2.14,-3.30): P.pon('INTERIOR','SALPICADERO',mueve(caja(.52,.66,.02,0),(sg*.945,.73,z)))
    for z,h in((-1.36,.20),): P.pon('INTERIOR','SALPICADERO',mueve(caja(1.0,h,.28,0),(0,.40+h/2,z)))
    for sg in(1,-1):
        P.pon('INTERIOR','INTERIOR_CLARO',mueve(caja(.03,.80,.02,0),(sg*1.18,.8,0)))
    P.nodo('LETRERO_DESTINO',(0,2.665,c.zf(0,2.665)-.03),'VEHICULO',tipo='letrero',medidas=[1.6,.22]); P.pon('LETRERO_DESTINO','PANTALLA',mueve(caja(1.62,.23,.01,0),(0,2.665,c.zf(.6,2.665)-.03),(-12,0,0)))
    if k: return
    b=lambda q,r=.016:P.pon('INTERIOR','AMARILLO',tubo(q,r,8),60)
    for sg in(1,-1): b([(sg*.42,2.18,z) for z in(3.2,1,-1,-2.6,-4.0)])
    for x,z,y in((.26,1.48,.4),(.26,-.04,.4),(-.26,1.25,.4),(-.32,-.72,.4),(.26,-1.6,.8),(-.26,-2.28,.8),(.26,-3.0,.8),(-.62,3.5,.4)): b([(x,y,z),(x,1.3,z),(x,2.2,z)])
    P.pon('INTERIOR','VIDRIO_OPACO',mueve(caja(.86,1.05,.025,0),(.72,1.75,3.40))); P.pon('INTERIOR','SALPICADERO',mueve(caja(.86,.85,.03,0),(.72,.82,3.40))); P.pon('INTERIOR','SALPICADERO',mueve(caja(.22,.42,.30,.03,1),(.22,1.02,4.35)))
    for sg in(1,-1): P.pon('CARROCERIA','LUZ_INTERMITENTE',mueve(caja(.012,.05,.11,.004,1),(sg*(c.xl(1.7,.70)+.004),.70,1.7)))
MATS['LLANTA_GRIS']=dict(color='#8d9194',met=.55,rug=.42)
MATS['TELA_BUS']=dict(color='#28506b',rug=.95)
from moto import naked
FICHAS=dict(T01=compacto,F01=furgon,B01=autobus,M01=naked)
