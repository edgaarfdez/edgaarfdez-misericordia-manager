"""Genera el catálogo para Astra y las marcas viales GLB por cuadrícula.
Ejecutar desde la raíz del repositorio:  python3 infraestructura-viaria/fuente/generar.py
"""
import gzip,json,math,subprocess,sys,csv
from pathlib import Path
from collections import defaultdict,Counter
import numpy as np,shapely,trimesh
from shapely.geometry import Polygon,LineString,Point,shape
RAIZ=Path.cwd();AQ=RAIZ/'infraestructura-viaria';sys.path.insert(0,str(AQ/'fuente'))
import digitalizacion as D,geometria as G
from geometria import juego,plano,uni,grado,rect
CAT=AQ/'catalogo';GLB=AQ/'glb';VERSION='1.0.0'
city=json.load(open('city.json'))
borde=Polygon([plano(*p) for p in city['edge']])
# --- Cuadrículas (misma partición que geo/atlas.py) ---
o_,l_,_,r_=[np.array(plano(*p)) for p in [city['edge'][0],city['edge'][1],city['edge'][2],city['edge'][3]]]
def pt(i,j):return tuple(o_+(r_-o_)*i/8+(l_-o_)*j/8)
CELDA={chr(65+j)+str(i+1):Polygon([pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)]) for i in range(8) for j in range(8)}
def celda(e,n):
    p=Point(e,n)
    return next((k for k,q in CELDA.items() if q.covers(p)),None)
# --- Hojas de ortofoto disponibles ---
HOJAS=[shapely.box(620+186*c,980+144*r,806+186*c,1124+144*r) for r in range(4) for c in range(5) if (c,r)!=(2,2)]
s=300/950
HOJAS+=[shapely.box(1369.8,1697,1555.8,1816.2)]+[shapely.box(1145+(x-285)*s,1850-(y+183)*s,1145+(x+285)*s,1850-(y-183)*s) for x,y in((300,303),(655,300),(305,622))]
COB=shapely.union_all(HOJAS)
# --- Vías ---
VIAL={'primary','primary_link','tertiary','tertiary_link','residential','service','unclassified','living_street'}
VIAS=[(r[0],r[1],r[2],r[4],LineString([plano(*p) for p in r[3]])) for r in city['roads'] if r[1] in VIAL and len(set(map(tuple,r[3])))>1]
TREE=shapely.STRtree([v[4] for v in VIAS])
def via(e,n,t=None,lim=14):
    p=Point(e,n);c=[]
    for k in TREE.query(p.buffer(lim)):
        v=VIAS[k];d=v[4].distance(p)
        if d>lim:continue
        s=v[4].project(p);a=v[4].interpolate(max(0,s-1));b=v[4].interpolate(min(v[4].length,s+1));u=uni((b.x-a.x,b.y-a.y))
        al=abs(u[0]*t[0]+u[1]*t[1]) if t else 1
        c.append((d+(1-al)*9,d,v,s,u))
    if not c:return None
    _,d,v,s,u=min(c,key=lambda q:q[0])
    r=dict(osm=v[0],clase=v[1],nombre=v[3] or None,progresiva=round(s,1),desvio=round(d,2))
    if t:r['sentido']='directo' if u[0]*t[0]+u[1]*t[1]>0 else 'inverso'
    return r
# --- Consulta de cotas ---
Q=[];ACERA=[]
def pide(e,n):Q.append(juego(e,n));return len(Q)-1
def pide_acera(e,n):ACERA.append(juego(e,n));return len(ACERA)-1
def giro(v):
    """Rotación Y (rad) para three.js: el frente local +Z queda mirando hacia v (en e,n)."""
    a=juego(0,0);b=juego(*v);return round(math.atan2(b[0]-a[0],b[1]-a[1]),4)
def base(id,tipo,e,n,cert,fuente,**k):
    x,z=juego(e,n)
    return dict(id=id,tipo=tipo,celda=celda(e,n),utm=[round(612000+e,2),round(4834000+n,2)],juego=[round(x,3),pide(e,n),round(z,3)],certeza=cert,fuente=fuente,**k)
PN='PNOA-MA';OS='OSM'
fuera=[];cat=defaultdict(list)
def dentro(e,n,id):
    if borde.covers(Point(e,n)):return True
    fuera.append(id);return False
def jz(e,n):
    x,z=juego(e,n);return [round(x,3),pide(e,n),round(z,3)]
sem={s['cruce']:s for s in D.SEMAFOROS}
for p in map(G.paso,D.PASOS):
    c=((p['A'][0]+p['B'][0])/2,(p['A'][1]+p['B'][1])/2)
    if not dentro(*c,p['id']):continue
    u=p['u'];t=p['trafico'];esp=[]
    for q,sg in((p['A'],-1),(p['B'],1)):
        w=(q[0]+sg*u[0]*.9,q[1]+sg*u[1]*.9)
        esp.append(dict(borde=jz(*q),espera=jz(*w),ancho=round(p['ancho'],2),fondo=1.5,acera=pide_acera(*w)))
    cat['pasos'].append(base(p['id'],'paso_peatones',*c,p['cert'],[PN]+([OS+' '+' '.join(sem[p['id']]['osm'])] if p['id'] in sem else []),nombre=p['lugar'],
      largo=round(p['largo'],2),ancho=round(p['ancho'],2),eje=[round(k,4) for k in u],giro=giro(u),franjas=p['nfranjas'],
      regulacion='semaforo' if p['id'] in sem else 'sin_semaforo',semaforo=sem.get(p['id'],{}).get('id'),
      sobreelevado=p['id']=='PP03',entrada=esp[0],salida=esp[1],isleta=None,
      rebaje='por_verificar',pavimento_tactil='no (OSM)' if p['id']=='PP05' else 'por_verificar',carril=via(*c,t),nota=p['nota'] or None))
for id,lug,(a,b),n,L,d,cert in D.SENDAS:
    c=((a[0]+b[0])/2,(a[1]+b[1])/2)
    cat['sendas'].append(base(id,'senda_pintada',*c,cert,[PN],nombre=lug,largo=round(math.dist(a,b),2),ancho=L,extremos=[jz(*a),jz(*b)]))
for id,a,b,h,cl,ref,cert in D.DETENCION:
    c=((a[0]+b[0])/2,(a[1]+b[1])/2);h=uni(h)
    if not dentro(*c,id):continue
    cat['detencion'].append(base(id,'linea_ceda' if cl=='ceda' else 'linea_detencion',*c,cert,[PN],motivo=cl,afecta=ref,extremos=[jz(*a),jz(*b)],largo=round(math.dist(a,b),2),rumbo_trafico=giro(h),carril=via(*c,h)))
for id,t,e,n,g,cert in D.SIMBOLOS:
    if not dentro(e,n,id):continue
    cat['simbolos'].append(base(id,'marca_'+t,e,n,cert,[PN],rumbo_trafico=giro(grado(g)),carril=via(e,n,grado(g))))
for id,P,g,col,cert in D.CEBREADOS:
    p=Polygon(P).buffer(0);c=p.representative_point()
    if not dentro(c.x,c.y,id):continue
    cat['cebreados'].append(base(id,'cebreado_'+col,c.x,c.y,cert,[PN],superficie=round(p.area,1),contorno=[jz(*q) for q in P]))
for id,tr,cl,w,cert in D.LINEAS:
    m=LineString(tr);c=m.interpolate(.5,normalized=True)
    cat['lineas'].append(base(id,'linea_'+cl,c.x,c.y,cert,[PN],ancho=w,largo=round(m.length,1),trazado=[jz(*q) for q in tr],carril=via(c.x,c.y)))
for id,tr,w,col,cert,nota in D.ZIGZAG:
    c=((tr[0][0]+tr[1][0])/2,(tr[0][1]+tr[1][1])/2)
    cat['zigzag'].append(base(id,'zigzag_'+col,*c,cert,[PN],nota=nota,trazado=[jz(*q) for q in tr]))
# --- Plazas ---
LADO={'MU-A1':1,'MU-A2':-1,'MU-B1':1,'MU-B2':-1,'MU-C1':1,'MU-C2':1,'MU-C3':-1,'MU-D1':1,'MU-D2':-1,'MU-E1':1,'MU-E2':-1,'MU-F1':1,'MU-F2':-1,'MU-G1':1,'MU-W':1,'LE-A':-1,'ES-A':-1,'CR-A':-1,'CR-B':-1,'CR-C':1,'NV-A':1,'NV-B':1,'LN-A':-1,'LN-B':1,'LN-D':1,'JN-A':-1,'RF-A':1,'RF-D':1,'RF-E':1,'RC-A':1,'RC-M':1,'RC-B':1,'LO-A':1,'LO-B':1,'LO-C':-1,'SU-B':1,'SU-D':1,'SU-E':-1,'SU-F':1,'SU-G':1,'RES01':1}
rib=json.load(open('ribeira14.json'));E1=[q[:3] for q in rib['cars']]
for u,v,a in rib['lines']:
    x,z=u+1.24*math.sin(a),v-1.24*math.cos(a)
    if not any(math.hypot(x-r[0],z-r[1])<.2 for r in E1):E1.append([x,z,a])
ASTRA=[plano(x,z) for x,z,_ in E1]
pl=G.plazas()
for p in pl:
    e,n=p['c']
    if not dentro(e,n,p['id']):continue
    u=grado(p['g']);v=(-u[1],u[0])
    if p['clase']=='linea' or p['id'] in('PMR01','PMR02','PMR03','PMR04','CD01','CD02','CD03'):
        a=via(e,n,u);s=0
        if a:
            k=next(q for q in VIAS if q[0]==a['osm']);w=k[4].interpolate(k[4].project(Point(e,n)));s=1 if (w.x-e)*v[0]+(w.y-n)*v[1]>0 else -1
        s=s or 1;acc=(e+s*(p['W']/2+1.6)*v[0],n+s*(p['W']/2+1.6)*v[1]);man='lateral'
        nariz=u
    else:
        s=LADO[p['fila']];acc=(e+s*(p['L']/2+2.4)*u[0],n+s*(p['L']/2+2.4)*u[1]);man='perpendicular' if p['clase']!='bateria_oblicua' else 'oblicua';nariz=(-s*u[0],-s*u[1])
    izq=(-nariz[1],nariz[0])
    k=min(range(len(ASTRA)),key=lambda i:math.dist(ASTRA[i],(e,n)));dk=math.dist(ASTRA[k],(e,n))
    cat['plazas'].append(base(p['id'],'plaza_'+p['uso'],e,n,p['cert'],[PN],fila=p['fila'],zona=p['zona'],disposicion=p['clase'],largo=p['L'],ancho=p['W'],
      giro=giro(nariz),maniobra=man,acceso_vehiculo=jz(*acc),puerta_conductor=jz(e+izq[0]*(p['W']/2+.25),n+izq[1]*(p['W']/2+.25)),acera_proxima=pide_acera(e,n),
      carril=via(*acc),lectura=p['base'],nota=p['nota'] or None,plaza_astra={'id':'E%d'%(k+1),'distancia':round(dk,2)} if dk<3 else None))
for id,lug,P,cert,nota in D.ZONAS_SIN_PLAZAS:
    p=Polygon(P);c=p.representative_point()
    cat['zonas_sin_plazas'].append(base(id,'aparcamiento_sin_marcas',c.x,c.y,cert,[PN] if cert=='A' else [],nombre=lug,superficie=round(p.area),contorno=[jz(*q) for q in P],nota=nota))
# --- Semáforos ---
for s in D.SEMAFOROS:
    c=next(q for q in map(G.paso,D.PASOS) if q['id']==s['cruce']);e,n=(c['A'][0]+c['B'][0])/2,(c['A'][1]+c['B'][1])/2
    cab=[]
    for id,t,q,h,ld,cert in s['cabezas']:
        mira=(-h[0],-h[1]) # la cara luminosa mira al usuario que llega
        cab.append(dict(id=id,tipo='semaforo_'+t,modelo='SEM_VEHICULO' if t=='vehiculo' else 'SEM_PEATON',juego=jz(*q),utm=[round(612000+q[0],2),round(4834000+q[1],2)],giro=giro(uni(mira)),certeza_posicion=cert,altura_optica=2.55 if t=='vehiculo' else 2.35,
          linea_detencion=ld,carril=via(*q,h) if t=='vehiculo' else None,estados=['rojo','ambar','verde','apagado','ambar_intermitente'] if t=='vehiculo' else ['rojo','verde','verde_intermitente','apagado'],
          nodos_emisivos={'rojo':'LUZ_ROJO','ambar':'LUZ_AMBAR','verde':'LUZ_VERDE'} if t=='vehiculo' else {'rojo':'LUZ_ROJO','verde':'LUZ_VERDE'},pulsador=('sí (OSM: button_operated=yes)' if s['pulsador'] else 'por_verificar') if t=='peaton' else None))
    cat['semaforos'].append(base(s['id'],'cruce_semaforizado',e,n,'A',[PN,OS+' '+' '.join(s['osm'])],nombre=s['nombre'],paso=s['cruce'],osm_etiquetas=s['osm_etiquetas'],cabezas=cab,
      fases=dict(estado='NO VERIFICADAS',nota='No hay fuente con duraciones ni ciclo real. Las fases del juego (trafico34.mjs) son un parámetro de simulación.',
        restricciones=['Vehículos en verde y peatones en verde nunca a la vez.','Los dos sentidos de vehículos comparten fase: es un único paso, no un cruce.'])))
# --- Mobiliario ---
lam=[(i[0],plano(*i[2:4])) for i in city['items'] if i[1]=='street_lamp']
for k,(e,n) in enumerate(D.FAROLAS):
    if not dentro(e,n,'FA%02d'%(k+1)):continue
    j=min(lam,key=lambda q:math.dist(q[1],(e,n)));d=math.dist(j[1],(e,n))
    a=via(e,n);t=None
    if a:
        w=next(q for q in VIAS if q[0]==a['osm'])[4];w=w.interpolate(w.project(Point(e,n)));t=(w.x-e,w.y-n)
    cat['mobiliario'].append(base('FA%02d'%(k+1),'farola',e,n,'A',[PN+' (báculo y sombra)'],modelo='FAROLA_BACULO',giro=giro(uni(t)) if t and math.hypot(*t)>.3 else 0,altura='por_verificar',ya_en_juego=j[0] if d<4 else None))
for k,(e,n,col,cert) in enumerate(D.CONTENEDORES):
    v=via(e,n);t=(0,1)
    if v:
        w=next(q for q in VIAS if q[0]==v['osm'])[4];w=w.interpolate(w.project(Point(e,n)));t=(w.x-e,w.y-n) if math.hypot(w.x-e,w.y-n)>.3 else (0,1)
    cat['mobiliario'].append(base('CO%02d'%(k+1),'contenedor',e,n,cert,[PN],modelo='CONTENEDOR',color=col,giro=giro(uni(t)),altura='por_verificar',ya_en_juego=None))
for k,(e,n) in enumerate(D.REGISTROS):
    cat['mobiliario'].append(base('RG%02d'%(k+1),'registro',e,n,'B',[PN],modelo='REGISTRO',giro=0,ya_en_juego=None))
nom={'bench':('banco','BANCO'),'drinking_water':('fuente','FUENTE'),'street_lamp':('farola','FAROLA_BACULO')}
for i,t,x,z in city['items']:
    if t in nom:
        e,n=plano(x,z);cat['mobiliario'].append(base('OSM'+i,nom[t][0],e,n,'B',[OS+' '+i],modelo=nom[t][1],giro=None,ya_en_juego=i))
# --- Señales verticales: propuestas SIN instanciar ---
def pend(id,cod,desc,e,n,h,mot,ref):
    if borde.covers(Point(e,n)):cat['senales_pendientes'].append(base(id,'senal_vertical',e,n,'C',['deducida de '+mot],codigo=cod,descripcion=desc,modelo='SENAL_'+cod.replace('-','').replace('.',''),giro=giro((-h[0],-h[1])),instanciar=False,estado='pendiente_verificar',motivo=ref,carril=via(e,n,h)))
n_=0
for id,a,b,h,cl,ref,cert in D.DETENCION:
    if cl not in('ceda','stop'):continue
    h=uni(h);d=(h[1],-h[0]);m=max((a,b),key=lambda q:q[0]*d[0]+q[1]*d[1]);n_+=1
    pend('SV%02d'%n_,'R-2' if cl=='stop' else 'R-1','STOP' if cl=='stop' else 'Ceda el paso',m[0]+d[0]*.8,m[1]+d[1]*.8,h,'la marca '+id,ref)
for p in map(G.paso,D.PASOS):
    if p['id'] in sem:continue
    for sg,q in((1,p['A']),(-1,p['B'])):
        t=p['trafico'] if (p['trafico'][1]*(q[0]-p['A'][0]-p['B'][0]+q[0])-p['trafico'][0]*(q[1]-p['A'][1]-p['B'][1]+q[1]))>0 else tuple(-k for k in p['trafico'])
        n_+=1;w=p['ancho']/2+.5;out=-1 if q is p['A'] else 1
        pend('SV%02d'%n_,'S-13','Situación de un paso para peatones',q[0]+out*p['u'][0]*.6-t[0]*w,q[1]+out*p['u'][1]*.6-t[1]*w,t,'el paso '+p['id'],p['lugar'])
for i,(e,n,h) in enumerate([(727.6,1511.5,(.45,.89)),(1337.0,1556.0,(-1,-.2)),(1318,1521.5,(.6,.8))]):
    n_+=1;pend('SV%02d'%n_,'R-402','Intersección de sentido giratorio obligatorio',e,n,uni(h),'la glorieta','Entrada a glorieta')
for p in cat['plazas']:
    if p['tipo']=='plaza_pmr':
        e,n=p['utm'][0]-612000,p['utm'][1]-4834000;n_+=1;pend('SV%02d'%n_,'S-17','Estacionamiento reservado',e,n,(0,1),'la plaza '+p['id'],'Plaza reservada')
# --- Contraste con lo que dibuja hoy el juego ---
# Pasos de peatones que dibuja la escena actual (pintura_juego.json.gz sale de validacion/fotos.py --pintura): barras agrupadas por paralelismo y cercanía
def pasos_malla():
    T=[Polygon([plano(x,z) for x,z in zip(t[::2],t[1::2])]) for t in json.loads(gzip.decompress((AQ/'fuente/pintura_juego.json.gz').read_bytes()))]
    U=shapely.union_all(shapely.set_precision(np.array([t for t in T if t.area>1e-6]),.001));B=[]
    for g in U.geoms:
        m=shapely.minimum_rotated_rectangle(g)
        if m.geom_type!='Polygon':continue
        c=list(m.exterior.coords);l=[math.dist(c[0],c[1]),math.dist(c[1],c[2])];k=int(l[1]>l[0]);L,W=l[k],l[1-k];u=uni((c[k+1][0]-c[k][0],c[k+1][1]-c[k][1]))
        if .22<W<.75 and 1.2<L<7:B.append((g.centroid.x,g.centroid.y,u,L,g))
    G_=[];lib=set(range(len(B)))
    while lib:
        pila=[lib.pop()];gr=[]
        while pila:
            i=pila.pop();gr.append(i)
            for j in list(lib):
                a,b=B[i],B[j];d=(b[0]-a[0],b[1]-a[1])
                if abs(a[2][0]*b[2][0]+a[2][1]*b[2][1])>.985 and abs(d[0]*a[2][1]-d[1]*a[2][0])<1.35 and abs(d[0]*a[2][0]+d[1]*a[2][1])<1.2:lib.discard(j);pila.append(j)
        if len(gr)>=4:
            h=[B[i] for i in gr];L=[q[3] for q in h]
            if max(L)-min(L)<1.3:G_.append((np.mean([q[0] for q in h]),np.mean([q[1] for q in h]),len(h),shapely.MultiPolygon([q[4] for q in h]).minimum_rotated_rectangle))
    return G_
PV=shapely.union_all(shapely.set_precision(np.array([w for w in (Polygon([plano(x/1000,z/1000) for x,z in zip(t[::2],t[1::2])]) for q in json.load(open('viario20.json'))['surfaces'] if q[0]=='pintura' for t in [q[3][i:i+6] for i in range(0,len(q[3]),6)]) if w.area>1e-6]),.001))
CEB=[(z[0],Polygon(z[1]).buffer(1)) for z in D.CEBREADOS]
ob=[(q['id'],LineString([q['A'],q['B']]).buffer(q['ancho']/2,cap_style=2)) for q in map(G.paso,D.PASOS)]
con=[];quitar=[]
sim=[[9,503.7],[26,503.7],[43,504],[61,508.7],[79,515],[97,521]]
def contrasta(org,e,n,forma):
    if not borde.covers(Point(e,n)):return
    x,z=juego(e,n);i,g=min(ob,key=lambda t:min(t[1].centroid.distance(Point(e,n)),t[1].distance(Point(e,n))*2));d=min(g.centroid.distance(Point(e,n)),g.distance(Point(e,n))*2);d=9 if d>=8 else d;dc=g.centroid.distance(Point(e,n));cov=COB.covers(forma)
    ceb=next((a for a,w in CEB if w.intersection(forma).area>.3*forma.area),None)
    dic='sustituir por '+i if d<8 else 'es un cebreado: sustituir por '+ceb if ceb else ('no aparece en la ortofoto' if cov else 'sin comprobar: falta la hoja')
    con.append(dict(id='J%02d'%(len(con)+1),origen=org,juego=[round(x,2),round(z,2)],celda=celda(e,n),paso_real=i if d<8 else None,distancia=round(dc,1) if d<8 else None,dictamen=dic))
    if org!='luz37.js · pasos37.mjs' and cov:quitar.append((con[-1]['id'],forma.buffer(.35,join_style=2)))
for e,n,k,f in sorted(pasos_malla(),key=lambda q:(q[0],q[1])):contrasta('viario20.json' if PV.intersection(f).area>.25*f.area else ('entorno291.js' if juego(e,n)[1]<60 else 'este27.json · lodeiro28.json'),e,n,f)
contrasta('entorno291.js',*plano(-109.67,23.07),Point(plano(-109.67,23.07)).buffer(4))
for x,z in sim:q=plano(x,z);contrasta('luz37.js · pasos37.mjs',*q,Point(q).buffer(3))
for d in D.LINEAS:quitar.append((d[0],LineString(d[1]).buffer(1.9,cap_style=2)))
for d in D.CEBREADOS:quitar.append((d[0],Polygon(d[1]).buffer(.5)))
for z in D.PASOS:q=G.paso(z);quitar.append((q['id'],LineString([q['A'],q['B']]).buffer(q['ancho']/2+.8,cap_style=2)))
quitar_plazas=[(q[0]['fila'],shapely.union_all([rect(p['c'],grado(p['g']),p['L']+1,p['W']+2) for p in q]).buffer(2).buffer(-1.6)) for q in [[p for p in G.plazas() if p['fila']==f] for f in dict.fromkeys(p['fila'] for p in G.plazas() if p['zona'] in('muelle','cruz-roja','lateral-estacion','noriega-varela'))]]
# --- Resolver cotas ---
capas=[];
for id,capa,col,ps,cert in G.todas():
    for q in ps:
        for g in(q.geoms if hasattr(q,'geoms') else [q]):
            g=g.intersection(borde)
            for h in(g.geoms if hasattr(g,'geoms') else [g]):
                if h.geom_type=='Polygon' and h.area>.004:capas.append((id,capa,col,h,cert))
# Niveles de suelo que dibuja el juego (viario20.json): cada marca se corta y se apoya sobre lo que hay debajo
NIV=defaultdict(list)
for tipo,_,h,t in json.load(open('viario20.json'))['surfaces']:
    a=np.array(t,float).reshape(-1,3,2)/1000
    for q in a:
        w=Polygon([plano(*c) for c in q])
        if w.area>1e-5:NIV[h].append(w)
NIV={h:shapely.union_all(shapely.set_precision(np.array(v),.001)) for h,v in NIV.items()}
for g in NIV.values():shapely.prepare(g)
def apoyar(g):
    resto=g
    for h in sorted(NIV,reverse=True):
        if NIV[h].intersects(resto):
            k=resto.intersection(NIV[h]);resto=resto.difference(NIV[h])
            for w in(k.geoms if hasattr(k,'geoms') else [k]):
                if w.geom_type=='Polygon' and w.area>.003:yield h/1000,w
    for w in(resto.geoms if hasattr(resto,'geoms') else [resto]):
        if w.geom_type=='Polygon' and w.area>.003:yield .061,w
capas=[(a,b,c,w,d,h) for a,b,c,g,d in capas for h,w in apoyar(g)]
mallas=[];ALT={}
for id,capa,col,g,cert,nivel in capas:
    g=shapely.set_precision(g.segmentize(1.0),.001)
    for h in(g.geoms if hasattr(g,'geoms') else [g]):
        if h.is_empty or h.geom_type!='Polygon':continue
        T=[t for t in shapely.constrained_delaunay_triangles(h).geoms if t.area>1e-6]
        c=h.representative_point();mallas.append((id,capa,col,cert,celda(c.x,c.y),[[pide(*q) for q in t.exterior.coords[:3]] for t in T],h,nivel))
json.dump(dict(puntos=Q,buscarAcera=ACERA),open('/tmp/iv_in.json','w'))
subprocess.run(['node','infraestructura-viaria/fuente/cotas.mjs','/tmp/iv_in.json','/tmp/iv_out.json'],check=True)
R=json.load(open('/tmp/iv_out.json'));Y=R['y'];S=R['s'];AC=R['acera']
# Cotas medidas sobre la malla que dibuja el juego (difiere hasta 20 cm de suelo(x,z) por la simplificación del terreno).
# Se obtienen con validacion/medir.sh. Sin ese archivo se usa el nivel de calzada.
MED=AQ/'fuente'/'cotas_medidas.json.gz';med=json.loads(gzip.decompress(MED.read_bytes())) if MED.exists() else {}
kq=lambda q:'%.2f,%.2f'%(q[0],q[1])
pedir=[]
def cotas_pieza(T,nivel):
    """Cota dibujada en cada vértice de una pieza: media de las lecturas tomadas 2 cm hacia dentro de cada triángulo."""
    ac=defaultdict(list)
    for t in T:
        cx=sum(Q[i][0] for i in t)/3;cz=sum(Q[i][1] for i in t)/3
        for i in t:
            x,z=Q[i];d=math.hypot(cx-x,cz-z);f=min(.02/d,.3) if d>1e-6 else 0
            q=(x+(cx-x)*f,z+(cz-z)*f);k=kq(q);pedir.append((k,q,Y[i]+nivel));m=med.get(k);ac[i].append(m if m is not None else Y[i]+nivel)
    return {i:sum(v)/len(v) for i,v in ac.items()}
def res(o,k=None):
    if isinstance(o,dict):
        for a in list(o):
            if a in('acera_proxima','acera') and isinstance(o[a],int) and not isinstance(o[a],bool):
                w=AC[o[a]];o[a]=dict(x=w[0],z=w[1],distancia=w[2]) if w else None
            else:o[a]=res(o[a],a)
        return o
    if isinstance(o,list):
        if len(o)==3 and isinstance(o[1],int) and not isinstance(o[1],bool) and isinstance(o[0],float) and isinstance(o[2],float):return [o[0],round(Y[o[1]],3),o[2]]
        return [res(q) for q in o]
    return o
for k in cat:
    for q in cat[k]:q['superficie_juego']=S[q['juego'][1]]
cat={k:res(v) for k,v in cat.items()}
for q in cat['mobiliario']+[c for s in cat['semaforos'] for c in s['cabezas']]:
    x,y,z=q['juego'];k=kq((x,z));pedir.append((k,(x,z),y+.198));m=med.get(k);q['apoyo']=round(m if m is not None else y+(.061 if q['tipo']=='registro' else .198),3)
# Reparto de cada marca sobre las superficies que dibuja el juego
sup=defaultdict(Counter)
for id,capa,col,cert,cel,T,h,nivel in mallas:
    for t in T:
        for i in t:sup[id][S[i] or 'sin_clasificar']+=1
for k in('pasos','sendas','detencion','simbolos','cebreados','lineas','zigzag','plazas'):
    for q in cat.get(k,[]):
        c=sup.get(q['id']);
        if c:
            t=sum(c.values());q['apoyo_en_juego']={a:round(b/t,2) for a,b in c.most_common()}
# --- Propuesta de calzada: lo real que hoy el juego dibuja como acera ---
ALTO=NIV[198];U=defaultdict(list)
for p in pl:U['plaza'].append(rect(p['c'],grado(p['g']),p['L']+.3,p['W']+.3))
for p in map(G.paso,D.PASOS):U['paso'].append(LineString([p['A'],p['B']]).buffer(p['ancho']/2,cap_style=2))
for z in D.CEBREADOS:U['cebreado'].append(Polygon(z[1]).buffer(0))
prop=[]
for tipo,gs in U.items():
    g=shapely.union_all(gs).buffer(.6,join_style=2).buffer(-.6,join_style=2).intersection(ALTO).intersection(borde)
    for w in(g.geoms if hasattr(g,'geoms') else [g]):
        if w.geom_type=='Polygon' and w.area>1.5:
            c=w.representative_point();prop.append(dict(id='PC%03d'%(len(prop)+1),motivo=tipo,celda=celda(c.x,c.y),superficie=round(w.area,1),contorno=[[round(k,3) for k in juego(*q)] for q in w.simplify(.05).exterior.coords],huecos=[[[round(k,3) for k in juego(*q)] for q in i.coords] for i in w.simplify(.05).interiors]))
json.dump(dict(nota='Superficies que la ortofoto muestra como calzada, aparcamiento o paso y que viario20.json dibuja a cota de acera (+198 mm). Propuesta: bajarlas a calzada (+61 mm). Coordenadas x,z del juego. No se ha modificado viario20.json.',total_m2=round(sum(q['superficie'] for q in prop)),zonas=prop),open(CAT/'propuesta_calzada.json','w'),ensure_ascii=False,indent=1)
print('propuesta de calzada',len(prop),'zonas',round(sum(q['superficie'] for q in prop)),'m2',Counter(q['motivo'] for q in prop))
anillos=lambda g:[[[round(k,3) for k in juego(*q)] for q in w.exterior.coords] for w in(g.geoms if hasattr(g,'geoms') else [g]) if w.geom_type=='Polygon']
json.dump(dict(nota='Zonas donde la capa nueva sustituye a la pintura de viario20.json. pintura.mjs las aplica sin tocar el original: el triángulo cuyo centro cae dentro pasa a color de calzada o de aparcamiento.',pintura=[dict(id=a,contornos=anillos(g.simplify(.05))) for a,g in quitar],plazas=[dict(id=a,contornos=anillos(g.simplify(.05))) for a,g in quitar_plazas]),open(CAT/'pintura_a_retirar.json','w'),ensure_ascii=False,separators=(',',':'))
# --- Cuadrículas ---
cua=[];tot=Counter()
for k in sorted(CELDA):
    q=CELDA[k];f=q.intersection(COB).area/q.area;n=Counter()
    for t,L in cat.items():
        for w in L:
            if w['celda']==k:n[t]+=1
    via_m=sum(v[4].intersection(q).length for v in VIAS)
    est='sin viario' if via_m<5 else 'auditada' if f>.98 else 'parcial' if f>.05 else 'pendiente: falta ortofoto'
    cua.append(dict(celda=k,centro=[round(v,1) for v in juego(q.centroid.x,q.centroid.y)],ortofoto=round(f,2),metros_viario=round(via_m),estado=est,elementos=dict(n)));tot[est]+=1
meta=dict(nombre='Infraestructura viaria de Viveiro',version=VERSION,generado='2026-12-24',base_git=subprocess.run(['git','merge-base','HEAD','origin/astra/0380-viveiro-autonomo'],capture_output=True,text=True).stdout.strip()[:7],
  coordenadas='juego = [x, y, z] en metros, ejes de city.json; utm = ETRS89 / UTM 29N (EPSG:25829); y = suelo(x,z) de altimetria.js, sin el espesor del pavimento',
  giro='rotación Y en radianes para three.js; el frente del modelo (+Z local) mira en esa dirección',
  certeza=dict(A='visto y medido en la ortofoto (error típico 0,3 m)',B='existe, con parte de la geometría en sombra, tapada o deducida del módulo de la fila',C='indicio: no usar como dato real sin comprobar en la calle'),
  fuentes={'PNOA-MA':'Ortofoto PNOA máxima actualidad, © Instituto Geográfico Nacional, CC BY 4.0 scne.es','OSM':'© colaboradores de OpenStreetMap, ODbL 1.0'},
  licencia_datos='ODbL 1.0 en lo derivado de OpenStreetMap; CC BY 4.0 con mención al IGN en lo leído de la ortofoto')
json.dump(dict(meta=meta,**cat,contraste_juego=con,cuadriculas=cua,fuera_del_mapa=fuera),open(CAT/'infraestructura.json','w'),ensure_ascii=False,indent=1)
# GeoJSON (WGS84) para revisar en QGIS o geojson.io
from pyproj import Transformer
t4=Transformer.from_crs(25829,4326,always_xy=True).transform
def ll(g):return shapely.transform(g,lambda a:np.array([t4(612000+x,4834000+y) for x,y in a]))
F=[]
ix={q['id']:q for L in cat.values() for q in L}
gr=defaultdict(list)
for id,capa,col,cert,cel,T,h,nivel in mallas:gr[(id,capa,col,cert)].append(h)
for (id,capa,col,cert),hs in gr.items():
    F.append(dict(type='Feature',properties=dict(id=id,capa=capa,color=col,certeza=cert,nombre=ix.get(id,{}).get('nombre')),geometry=json.loads(shapely.to_geojson(ll(shapely.set_precision(shapely.union_all(hs),.001))))))
for k in('mobiliario','semaforos','senales_pendientes'):
    for q in cat[k]:F.append(dict(type='Feature',properties={a:q.get(a) for a in('id','tipo','certeza','codigo','nombre','instanciar')},geometry=json.loads(shapely.to_geojson(ll(Point(q['utm'][0]-612000,q['utm'][1]-4834000))))))
json.dump(dict(type='FeatureCollection',features=F),open(CAT/'infraestructura.geojson','w'),ensure_ascii=False)
with open(CAT/'cuadriculas.csv','w',newline='') as f:
    w=csv.writer(f,delimiter=';');cols=['pasos','sendas','semaforos','detencion','simbolos','cebreados','lineas','plazas','mobiliario','senales_pendientes'];w.writerow(['celda','estado','ortofoto','metros_viario']+cols)
    for q in cua:w.writerow([q['celda'],q['estado'],q['ortofoto'],q['metros_viario']]+[q['elementos'].get(c,0) for c in cols])
# --- GLB de marcas por cuadrícula ---
RGB={'blanco':(228,226,216),'amarillo':(214,170,52),'azul':(52,104,170)}
from trimesh.visual.material import PBRMaterial
for f in GLB.glob('marcas_*.glb'):f.unlink()
stats={}
ESP={'fondo_pmr':.070}
CAPA=lambda c:'plazas' if c in('plaza','fondo_pmr') else 'marcas'
por=defaultdict(list)
for id,capa,col,cert,cel,T,h,nivel in mallas:
    if cel:por[(cel,CAPA(capa),col,capa=='fondo_pmr',cert=='C')].append((id,T,nivel))
esc=defaultdict(dict)
for (cel,capa,col,fondo,dudosa),L in por.items():
    V=[];I=[]
    for id,T,nivel in L:
        ct=cotas_pieza(T,nivel)
        for t in T:
            a,b,c=[(Q[i][0],ct[i]+(.010 if fondo else .015),Q[i][1]) for i in t]
            nv=np.cross(np.subtract(b,a),np.subtract(c,a))
            if nv[1]<0:b,c=c,b
            k=len(V);V+=[a,b,c];I.append((k,k+1,k+2))
    m=trimesh.Trimesh(np.array(V),np.array(I),process=False);m.merge_vertices()
    r=[round((k/255)**2.2,4) for k in RGB[col]]
    m.visual=trimesh.visual.TextureVisuals(material=PBRMaterial(name='PINTURA_'+col.upper(),baseColorFactor=[int(255*k) for k in r]+[255],roughnessFactor=.82,metallicFactor=0,doubleSided=False))
    esc[cel][f"{'PROVISIONAL_' if dudosa else ''}{capa}_{col}{'_fondo' if fondo else ''}"]=m
for cel,ms in sorted(esc.items()):
    sc=trimesh.Scene()
    for n,m in ms.items():sc.add_geometry(m,geom_name=n,node_name=n)
    (GLB/f'marcas_{cel}.glb').write_bytes(sc.export(file_type='glb',include_normals=True));stats[cel]=sum(len(m.faces) for m in ms.values())
for q in cua:q['marcas']=q['celda'] in stats
json.dump(dict(meta=meta,**cat,contraste_juego=con,cuadriculas=cua,fuera_del_mapa=fuera),open(CAT/'infraestructura.json','w'),ensure_ascii=False,indent=1)
print('fuera del mapa',fuera);print({k:len(v) for k,v in cat.items()});print(tot);print('triángulos',sum(stats.values()),'ficheros',len(stats),'KB',sum(f.stat().st_size for f in GLB.glob('marcas_*.glb'))//1024)
def cel_j(x,z):
    e,n=plano(x,z);return celda(e,n) or 'D4'
json.dump([[cel_j(*q),q[0],y,q[1]] for k,q,y in pedir],open('/tmp/iv_pedir.json','w'));json.dump([k for k,_,_ in pedir],open('/tmp/iv_claves.json','w'))
print(Counter(c['dictamen'].split(' PP')[0] for c in con))
