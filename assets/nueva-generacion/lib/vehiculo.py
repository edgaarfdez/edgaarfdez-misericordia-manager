# Montaje de vehículos de cuatro o más ruedas a partir de una ficha de diseño.
import io
from collections import defaultdict
from carroceria import *
from shapely.geometry import Polygon, Point, box
from shapely import affinity, ops
from PIL import Image, ImageDraw, ImageFont

MATS=dict(PINTURA=dict(color='#8d1f24',met=.25,rug=.42,barniz=1.),PINTURA_2=dict(color='#15171a',met=.1,rug=.35,barniz=1.),PLASTICO=dict(color='#1b1c1e',rug=.72),GOMA=dict(color='#0c0d0e',rug=.55),JUNTA=dict(color='#050506',rug=.95),
 VIDRIO=dict(color='#0d1416',rug=.04,alfa=.42),VIDRIO_OSCURO=dict(color='#07090a',rug=.05,alfa=.82),VIDRIO_OPACO=dict(color='#0b1013',rug=.08),VIDRIO_FARO=dict(color='#dfe7ea',rug=.03,alfa=.16),
 OPTICA=dict(color='#3b3e42',met=.8,rug=.3),CROMO=dict(color='#c9ccce',met=1.,rug=.14),ALUMINIO=dict(color='#a9acaf',met=.7,rug=.34),ACERO=dict(color='#5b5d60',met=.9,rug=.45),NEUMATICO=dict(color='#111213',rug=.88),
 ESPEJO=dict(color='#aeb6ba',met=1.,rug=.03),TAPICERIA=dict(color='#2d2f33',rug=.92),TAPICERIA_2=dict(color='#4b4e54',rug=.95),SALPICADERO=dict(color='#1a1b1d',rug=.8),INTERIOR_CLARO=dict(color='#8d8a84',rug=.93),PANTALLA=dict(color='#05070a',rug=.12,emi='#0a1a26'),
 LUZ_CRUCE=dict(color='#f4f6f5',rug=.15),LUZ_DIURNA=dict(color='#eef3f6',rug=.2),LUZ_POSICION=dict(color='#7e0c10',rug=.16),LUZ_FRENO=dict(color='#a30f12',rug=.14),LUZ_INTERMITENTE=dict(color='#d97a12',rug=.16),LUZ_MARCHA_ATRAS=dict(color='#dfe3e2',rug=.14),CHASIS=dict(color='#17181a',rug=.9),AMARILLO=dict(color='#e0b21c',rug=.5),MATRICULA=dict(color='#ffffff',rug=.5))

def placa(texto):
    im=Image.new('RGB',(520,112),'#f2f2ee'); d=ImageDraw.Draw(im); d.rounded_rectangle((1,1,518,110),10,outline='#17181a',width=4); d.rectangle((5,5,46,106),fill='#1c3f94')
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf',86); w=d.textlength(texto,font=f); d.text((46+(470-w)/2,5),texto,font=f,fill='#101113'); b=io.BytesIO(); im.save(b,'PNG'); return b.getvalue()

class Pieza:
    """Acumula geometría por nodo y material, y la escribe con jerarquía y pivotes."""
    def __init__(s): s.g=defaultdict(lambda:defaultdict(list)); s.piv={}; s.pad={}; s.ex={}; s.orden=[]; s.giro={}; s.uv={}
    def nodo(s,n,piv=(0,0,0),padre=None,**ex):
        if n not in s.orden: s.orden.append(n)
        s.piv[n]=np.array(piv,float); s.pad[n]=padre; s.ex[n]=ex; return n
    def raw(s,n,m,V,N,T):
        if n not in s.piv: s.nodo(n)
        if len(T): T,V,N=compacta(np.asarray(T),V,N); s.g[n][m].append((V,N,T))
    def pon(s,n,m,ma,ang=40,sim=False):
        V,T=ma; V,N,T=normales(np.asarray(V,float),np.asarray(T),ang); s.raw(n,m,V,N,T)
        if sim: s.raw(sim if isinstance(sim,str) else n,m,V*[-1,1,1],N*[-1,1,1],T[:,::-1])
    def glb(s,mats,extras=None,matr=None):
        g=GLB(extras); tx=g.tex(placa(matr)) if matr else None; id={}
        us=[]; [us.append(m) for n in s.orden for m in s.g[n] if m not in us]
        for m in us: d=dict(MATS.get(m,{}),**mats.get(m,{})); g.mat(m,tex=tx if m=='MATRICULA' else None,**d)
        tri=0
        for n in s.orden:
            pr=[]
            for m,l in s.g[n].items():
                V=np.vstack([a for a,_,_ in l]); N=np.vstack([b for _,b,_ in l]); T=[];k=0
                for a,_,t in l: T.append(t+k); k+=len(a)
                T=np.vstack(T); tri+=len(T); uv=None
                if m=='MATRICULA':
                    uv=[]
                    for a,b,_ in l: c=a[:,0]; q=(c-c.min())/np.ptp(c); q=q if b[:,2].mean()>0 else 1-q; uv.append(np.c_[q,1-(a[:,1]-a[:,1].min())/np.ptp(a[:,1])])
                    uv=np.vstack(uv)
                pr.append((m,V-s.piv[n],N,T,uv))
            pa=s.pad[n]; o=s.piv[pa] if pa else 0; id[n]=g.nodo(n,pr,id[pa] if pa else None,s.piv[n]-o,s.ex[n] or None)
        return g,tri

def rueda(R,ancho,rl,estilo,k,doble=False):
    """Neumático y llanta con el eje en X y la cara exterior hacia +X. Devuelve {material: malla}."""
    n=[48,24,12,8][k]; a=ancho/2; o={}
    if k==0:
        p=[(rl-.004,-a*.80),(rl+.012,-a*.93),(R*.80+rl*.2,-a),(R-.032,-a*.985),(R-.012,-a*.86),(R-.001,-a*.72)]
        for c in(-.42,0,.42): p+=[(R,(c-.07)*ancho/1.0),(R-.007,(c-.05)*ancho),(R-.007,(c+.05)*ancho),(R,(c+.07)*ancho)] if abs(c)<.4 else [(R,(c*.62-.03)*ancho),(R-.007,(c*.62-.015)*ancho),(R-.007,(c*.62+.015)*ancho),(R,(c*.62+.03)*ancho)]
        p+=[(R-.001,a*.72),(R-.012,a*.86),(R-.032,a*.985),(R*.80+rl*.2,a),(rl+.012,a*.93),(rl-.004,a*.80)]
    else: p=[(rl-.004,-a*.85),(R-.03,-a),(R,-a*.7),(R,a*.7),(R-.03,a),(rl-.004,a*.85)] if k<3 else [(rl*.6,-a),(R,-a*.8),(R,a*.8),(rl*.6,a)]
    o['NEUMATICO']=torno(p,n,'x')
    if k>=2: o['ALUMINIO']=torno([(rl*1.02,a*.80),(rl*.5,a*.72),(0,a*.74)],n,'x'); return o
    f=a*.86
    o['ALUMINIO']=torno([(rl-.022,-a*.75),(rl-.03,0),(rl-.024,f-.03),(rl-.020,f-.010),(rl-.006,f),(rl+.006,f-.002),(rl+.010,f-.012),(rl,f-.03),(rl-.004,-a*.75)][::-1],n,'x')
    # cara de radios
    ri=rl-.018; buje=rl*.24; b=Point(0,0).buffer(buje,16); aro=Point(0,0).buffer(ri+.004,24).difference(Point(0,0).buffer(ri-.012,24)); L=[b,aro]
    def radio(an,w0,w1,des=0): return affinity.rotate(Polygon([(buje*.5,-w0+des),(ri,-w1+des*1.0),(ri,w1+des*1.0),(buje*.5,w0+des)]),an,origin=(0,0))
    if estilo=='5dobles': L+=[radio(i*72+j,.021,.012) for i in range(5) for j in(-13,13)]
    elif estilo=='5': L+=[radio(i*72,.036,.027) for i in range(5)]
    elif estilo=='10': L+=[radio(i*36,.018,.013) for i in range(10)]
    elif estilo=='7': L+=[radio(i*360/7,.026,.02) for i in range(7)]
    if estilo in('acero','bus'):
        bus=estilo=='bus'; h0=f-.02; pf=[(0,h0-(.02 if bus else .035)),(rl*.30,h0-(.02 if bus else .035)),(rl*.36,h0-(.05 if bus else .045)),(rl*.52,h0-(.085 if bus else .018)),(rl*.70,h0-(.10 if bus else .022)),(rl*.90,h0-(.075 if bus else .05)),(ri+.004,h0-.05)]
        o['CARA']=torno(pf[::-1],n,'x'); nh=10 if bus else 12; J=[]
        for i in range(nh):
            t=i*2*np.pi/nh; ro=rl*(.70 if bus else .72); J.append(mueve(cil(rl*(.085 if bus else .058),.004,10 if k==0 else 6,'x'),(h0-(.099 if bus else .024)+.001,ro*np.cos(t),ro*np.sin(t))))
        o['JUNTA']=une(*J); e=[]; nt=10 if bus else 5; rt=rl*(.24 if bus else .20); hb=h0-(.02 if bus else .035)
        for i in range(nt): t=i*2*np.pi/nt; e.append(mueve(cil(.012,.03,6,'x'),(hb+.008,rt*np.cos(t),rt*np.sin(t))))
        e.append(mueve(cil(rl*(.16 if bus else .12),.07 if bus else .03,18,'x',rl*(.13 if bus else .10)),(hb+.02,0,0))); o['TAPA']=une(*e); return o
    U=ops.unary_union(L); U=U.buffer(.006,4).buffer(-.012,4).buffer(.006,4) if estilo not in('acero','bus') else U
    V,T=extr(U,.022,'z')
    for r0 in(.32,.5,.7,.88): V,T=parte(V,T,lambda q:np.hypot(q[:,0],q[:,1])-r0*rl)
    r=np.hypot(V[:,0],V[:,1])/rl; hondo=.10*a if estilo not in('acero','bus') else .55*a
    V=V.copy(); V[:,2]+=f-.018-hondo*(1-np.clip(r,0,1)**2)**1.0+(0.0 if estilo!='bus' else .35*a*np.clip(1-r*1.9,0,1))
    # bisel de radios: estrecha la cara exterior
    o['CARA']=(V[:,[2,1,0]]*[1,1,-1],T)
    e=[cil(buje*.62,.012,20,'x',buje*.55)]; e[0]=mueve(e[0],(f-hondo+(.35*a if estilo=='bus' else 0)-.004,0,0)); nt=10 if estilo=='bus' else 5
    for i in range(nt): t=i*2*np.pi/nt; e.append(mueve(cil(.009,.016,6,'x'),(f-hondo*.9+(.12*a if estilo=='bus' else 0)-.004,buje*.8*np.cos(t),buje*.8*np.sin(t))))
    o['TAPA']=une(*e)
    if k==0: o['ACERO']=une(mueve(torno([(rl*.35,-.011),(rl*.78,-.011),(rl*.78,.011),(rl*.35,.011),(rl*.35,-.011)],32,'x'),(-a*.05,0,0)),mueve(cil(rl*.36,a*.9,20,'x'),(-a*.05,0,0)))
    m=o['CARA']; q=np.unique(np.round(m[0]/1e-5).astype(np.int64),axis=0,return_index=True,return_inverse=True); V,T=m[0][q[1]],q[2].ravel()[m[1]]; T=simplifica(V,T,[1500,500][min(k,1)],[.0012,.004][min(k,1)]); T,V=compacta(T,V); o['CARA']=(V,T)
    return o

def asiento(w=.50,k=0,alto=.62,cab=True,recl=14,mat=('TAPICERIA','TAPICERIA_2')):
    """Asiento con el punto H en el origen (cadera del ocupante). Mira a +Z."""
    o=defaultdict(list); n=[2,1,1][min(k,2)]
    o[mat[0]].append(mueve(caja(w,.13,.50,.05,n),(0,-.135,.14),(-7,0,0))); o[mat[1]].append(mueve(caja(w*.56,.03,.44,.014,n),(0,-.071,.135),(-7,0,0)))
    for sg in(-1,1): o[mat[0]].append(mueve(caja(.09,.09,.44,.04,n),(sg*(w/2-.045),-.078,.13),(-7,0,0)))
    R=rot(-recl); d=lambda y,z=0:R@np.array([0,y,z])+[0,-.08,-.13]
    o[mat[0]].append(mueve(caja(w*.96,alto,.11,.05,n),d(alto/2,-.02),(-recl,0,0))); o[mat[1]].append(mueve(caja(w*.54,alto*.84,.03,.014,n),d(alto*.5,.042),(-recl,0,0)))
    for sg in(-1,1): q=d(alto*.40,.035); o[mat[0]].append(mueve(caja(.08,alto*.66,.10,.038,n),(sg*(w/2-.055),q[1],q[2]),(-recl,0,0)))
    if cab:
        o[mat[0]].append(mueve(caja(w*.52,.17,.09,.04,n),d(alto+.115,-.01),(-recl+4,0,0)))
        if k==0:
            for sg in(-1,1): q=d(alto+.02,-.015); o['ACERO'].append(mueve(cil(.007,.12,8),(sg*.06,q[1],q[2]),(-recl,0,0)))
    return {m:une(*l) for m,l in o.items()}

def volante(R=.185,k=0):
    o={}; n=[40,20,10][min(k,2)]; o['SALPICADERO']=[toro(R,.0155,n,[10,6,5][min(k,2)],'z')]
    if k<2:
        o['SALPICADERO']+= [mueve(caja(R*1.7,.036,.018,.008,1),(0,.005,-.012)),mueve(caja(.036,R*.9,.018,.008,1),(0,-R*.5,-.012)),mueve(cil(.066,.05,24,'z',.056,.012),(0,0,-.006)),mueve(cil(.032,.26,12,'z'),(0,0,-.15))]
    return {m:une(*l) for m,l in o.items()}

def _casco(P,c,p,k,LD,fijar=False):
    r=p['r']; Ra=p['Ra']; W=p['ancho']/2; e1=p['ejes'][0]
    V,T=c.malla(p.get('h',.022) if k<2 else p.get('h',.022)*1.8)
    arco=lambda q:np.min([np.hypot(q[:,2]-z,q[:,1]-r) for z in p['ejes']],0)-Ra
    cz=[]  # (campo, zona) a cortar
    lat=lambda C:C[:,0]>W*.45
    ff=lambda C:C[:,2]>e1-.35 ; rr=lambda C:C[:,2]<min(p['ejes'])+.45
    fA=lambda q:np.where(q[:,0]>W-.36,arco(q),9.)
    cz.append((arco,lambda C:C[:,0]>W-.42)); PU=[];CR=[];FR=[];TR=[]
    if k<3: cz.append((lambda q:arco(q)-.020,lambda C:C[:,0]>W-.30))
    for d in p.get('puertas',[]):
        g=poli(d['poly'],d.get('rad',.05)); fn=(lambda g:lambda q:np.maximum(g(q[:,2],q[:,1]),-(arco(q)-.05)))(g); PU.append((d,fn))
        if k<2: cz.extend([((lambda fn:lambda q:fn(q)-.0035)(fn),lat),((lambda fn:lambda q:fn(q)+.0035)(fn),lat)])
    for d in p.get('cristales',[]):
        g=poli(d['poly'],d.get('rad',.035)); fn=(lambda g:lambda q:g(q[:,2],q[:,1]))(g); CR.append((d,fn)); cz.append((fn,lat))
        if k<2: cz.append(((lambda fn,b:lambda q:fn(q)-b)(fn,d.get('goma',.014)),lat))
    def proy(l,L,z0):
        for d in l:
            sim=[(-x,y) for x,y in d['poly'][::-1]] if d.get('centro') else []
            g=poli(d['poly'] if not sim else ops.unary_union([Polygon(d['poly']),Polygon(sim)]).exterior.coords[:-1],d.get('rad',.02))
            zm=d.get('zmin'); z=d.get('zona',z0)
            fn=(lambda g:lambda q:g(q[:,0],q[:,1]))(g); zo=(lambda zm:(lambda C:z(C)&((C[:,2]>zm) if L is FR else (C[:,2]<zm))) if zm is not None else z)(zm); L.append((d,fn,zo)); cz.append((fn,zo))
            if d.get('zmin') is not None: cz.append(((lambda zm:lambda q:q[:,2]-zm)(zm),(lambda fn:lambda C:fn(C)<.05)(fn)))
            if d.get('borde') and k<2: cz.append(((lambda fn,b:lambda q:fn(q)-b)(fn,d['borde']),zo))
            if d.get('panel') and k<2: cz.extend([((lambda fn:lambda q:fn(q)-.0035)(fn),zo),((lambda fn:lambda q:fn(q)+.0035)(fn),zo)])
    proy(p.get('frontal',[]) if k<3 else [x for x in p['frontal'] if x['mat'].startswith('VIDRIO')],FR,ff if not p.get('largo') else lambda C:C[:,2]>p['zf']-.9); proy(p.get('trasero',[]) if k<3 else [],TR,rr if not p.get('largo') else lambda C:C[:,2]<p['zr']+.6)
    ca=None
    if 'capo' in p and k<2:
        g=poli(p['capo']+[(-x,z) for x,z in p['capo'][::-1]],.06); ca=lambda q:g(q[:,0],q[:,2]); zc=lambda C:(C[:,2]>p['zcapo'])&(C[:,1]>p.get('ycapo',.6)); cz+=[(lambda q:ca(q)-.003,zc),(lambda q:ca(q)+.003,zc)]
    lineas=p.get('lineas',[]) if k<2 else []
    for l in lineas: cz.extend([((lambda l:lambda q:l['f'](q)-.003)(l),l['zona']),((lambda l:lambda q:l['f'](q)+.003)(l),l['zona'])])
    yb=p.get('ybajos'); 
    if yb is not None and k<3: cz.append((lambda q:q[:,1]-(yb(q[:,2]) if callable(yb) else yb),None))
    for f in p.get('franjas',[]): cz.append((f['f'],f.get('zona')))
    for f,z in cz: V,T=parte(V,T,f,z)
    C=V[T].mean(1); NC=c.normal(C); viva=~((arco(C)<0)&(C[:,0]>W-.42))
    T,C,NC=T[viva],C[viva],NC[viva]; et=np.full(len(T),0); nom=[('CARROCERIA','PINTURA')]
    def lab(m,n,mt):
        if (n,mt) not in nom: nom.append((n,mt))
        et[m]=nom.index((n,mt))
    if yb is not None and k<3: lab(C[:,1]<(yb(C[:,2]) if callable(yb) else yb),'CARROCERIA','PLASTICO')
    for f in p.get('franjas',[]): z=f.get('zona'); lab((f['f'](C)<0)&(z(C) if z else True),'CARROCERIA',f['mat'])
    if k<3: lab((arco(C)<.020)&(C[:,0]>W-.30),'CARROCERIA',p.get('matarco','PLASTICO'))
    if ca is not None:
        m=zc(C); lab(m&(np.abs(ca(C))<.003),'CARROCERIA','JUNTA'); lab(m&(ca(C)<=-.003),'CAPO','PINTURA')
    for l in lineas: lab(l['zona'](C)&(np.abs(l['f'](C))<.003),l.get('nodo','CARROCERIA'),'JUNTA')
    dueno=np.zeros(len(T),int); latn=lat(C)&(NC[:,0]>p.get('nlat',.42))
    for i,(d,fn) in enumerate(PU):
        v=fn(C); m=latn
        if k<2: ba=C[:,1]<(yb(C[:,2]) if callable(yb) else (yb or -1)); lab(m&(np.abs(v)<.0035),'CARROCERIA','JUNTA'); q=m&(v<=-.0035); [lab(q&(et==j),d['id'],nom[j][1]) for j in range(len(nom)) if nom[j][0]=='CARROCERIA' and nom[j][1]!='JUNTA']; lab(q&~ba&(et==0),d['id'],'PINTURA'); dueno[q]=i+1
    for d,fn in CR:
        v=fn(C); m=latn
        for j in range(len(PU)+1):
            q=m&(dueno==j)&(et!=(nom.index(('CARROCERIA','JUNTA')) if ('CARROCERIA','JUNTA') in nom else -1)); n=PU[j-1][0]['id'] if j else 'CARROCERIA'
            if k<2 and (q&(v<d.get('goma',.014))&(v>=0)).any(): lab(q&(v<d.get('goma',.014))&(v>=0),n,d.get('marco','GOMA'))
            if (q&(v<0)).any(): lab(q&(v<0),n,(d.get('mat','VIDRIO') if k<2 else 'VIDRIO_OPACO'))
    for L in(FR,TR):
        for d,fn,zo in L:
            v=fn(C); m=zo(C)&((NC[:,2]>d.get('nz',.02)) if L is FR else (NC[:,2]<-d.get('nz',.02))); mt=d['mat'] if k<2 or not d['mat'].startswith('VIDRIO') else ('LUZ_CRUCE' if d['mat']=='VIDRIO_FARO' else 'VIDRIO_OPACO'); n=d.get('nodo','CARROCERIA') if k<2 or d.get('nodo','').startswith('LUZ') else 'CARROCERIA'
            if d.get('panel'):
                if k<2: lab(m&(np.abs(v)<.0035),'CARROCERIA','JUNTA'); q=m&(v<=-.0035); [lab(q&(et==j),d['nodo'],nom[j][1]) for j in range(len(nom)) if nom[j][0]=='CARROCERIA' and nom[j][1]!='JUNTA']
                continue
            if d.get('borde') and k<2: lab(m&(v>=0)&(v<d['borde']),n,d.get('matborde','GOMA'))
            lab(m&(v<0),n,mt)
    obj=p.get('tri',[26000,7000,1500,420])[k]/2; er=[.0019,.005,.018,.05][k]
    V,T,et=etiqueta_simplifica(V,T,et,obj,er,fijar,c.normal(V) if k<2 else None,[.06,.04][min(k,1)]); N=c.normal(V); N[V[:,0]==0,0]=0; N/=np.linalg.norm(N,axis=1,keepdims=True)
    for d in p.get('puertas',[]) if k<2 else []:
        z,y=d['bisagra']; x=c.xl(z,y)-.03
        for sg,l in LD:
            if l in d.get('lados','ID'): P.nodo(d['id']+l,(sg*x,y,z),'VEHICULO',giro=d.get('giro','Y'),abre=d.get('abre',62)*(sg if d.get('giro','Y')=='Y' else 1),desliza=d.get('desliza'))
    if ca is not None: P.nodo('CAPO',(0,)+tuple(p['bisagracapo']),'VEHICULO',giro='X',abre=-55)
    for d in p.get('trasero',[]):
        if d.get('panel') and k<2:
            if d.get('porlado'): [P.nodo(d['nodo']+l,(sg*d['bisagra'][0],)+tuple(d['bisagra'][1:]),'VEHICULO',giro='Y',abre=sg*d.get('abre',90)) for sg,l in LD]
            else: P.nodo(d['nodo'],d['bisagra'],'VEHICULO',giro=d.get('giro','X'),abre=d.get('abre',75))
    for i,(n,mt) in enumerate(nom):
        q=T[et==i]
        if not len(q): continue
        T1,V1,N1=compacta(q,V,N); X=V1.copy()
        hund={'JUNTA':.007,'VIDRIO':.004,'VIDRIO_OSCURO':.004,'GOMA':.001}.get(mt,0) if k<1 else 0
        if hund: X=V1-N1*hund
        capas=[(X,N1,T1,mt)]
        if k==0 and mt in('PINTURA','PINTURA_2','PLASTICO','GOMA'):
            gr=.032 if n!='CARROCERIA' else .018
            alto=X[T1].mean(1)[:,1]>(p['ybelt']-.06 if n=='CARROCERIA' else -9); G=grosor(X,N1,T1,gr if mt!='GOMA' else .02)
            if n=='CARROCERIA':                                                  # forro interior solo por encima del zócalo, con corte limpio
                a,b,t=G[0]; yi=p.get('yinterior',p['ybelt']-.06); nb=len(a); a,t=parte(a,t,lambda q:q[:,1]-yi); t=t[a[t].mean(1)[:,1]>yi]; b=np.vstack([b,-c.normal(a[nb:])]) if len(a)>nb else b; G[0]=(a,b,t)
            for a,b,t in G:
              if len(t): t,a,b=compacta(t,a,b); capas.append((a,b,t,mt if (n!='CARROCERIA' and len(capas)>1) else ('INTERIOR_CLARO' if (a[:,1].mean()>p['ybelt']+.02) else 'SALPICADERO')))
        if mt=='VIDRIO_FARO' and k<2:
            for a,b,t in grosor(X,N1,T1,.05): t2=t[:,::-1]; capas.append((a,-b,t2,'OPTICA'))
        elif k==1 and mt in('PINTURA','PINTURA_2'): capas.append((X-N1*.02,-N1,T1[:,::-1],'SALPICADERO'))
        individual=n not in('CARROCERIA','CAPO') and not any(n==d.get('nodo') and (d.get('panel')) for d in p.get('trasero',[]))
        es_puerta=any(n==d['id'] for d,_ in PU); luz=n.startswith('LUZ')
        for a,b,t,m2 in capas:
            for sg,l in LD:
                nn=n
                if es_puerta:
                    d=[d for d,_ in PU if d['id']==n][0]; nn=n+l if l in d.get('lados','ID') else 'CARROCERIA'
                elif luz: nn=n+'_'+l
                elif any(n==d.get('nodo') and d.get('porlado') for d in p.get('trasero',[])): nn=n+l
                if luz and nn not in P.piv: P.nodo(nn,padre='VEHICULO')
                P.raw(nn,m2,a if sg>0 else a*[-1,1,1],b if sg>0 else b*[-1,1,1],t if sg>0 else t[:,::-1])

def construye(F,k=0):
    """F: ficha. k: nivel de detalle 0-3. Devuelve Pieza."""
    c=Cuerpo(F); P=Pieza(); p=F; r=p['r']; Ra=p['Ra']; W=p['ancho']/2; e1=p['ejes'][0]
    P.nodo('VEHICULO'); P.nodo('CARROCERIA',padre='VEHICULO')
    lista=[('I',1),('D',-1)]
    asim=any(d.get('lados','ID')!='ID' for q in('puertas','cristales') for d in p.get(q,[]))
    if not asim or k>1: q=dict(p); q['cristales']=[d for d in p.get('cristales',[]) if 'I' in d.get('lados','ID')]; q['puertas']=[] if k>1 else p.get('puertas',[]); _casco(P,c,q,k,((1,'I'),(-1,'D')))
    else:
        for l,sg in lista: q=dict(p); q['puertas']=[d for d in p.get('puertas',[]) if l in d.get('lados','ID')]; q['cristales']=[d for d in p.get('cristales',[]) if l in d.get('lados','ID')]; _casco(P,c,q,k,((sg,l),),True)
    # pasos de rueda
    if k<3:
        for z in p['ejes']:
            a0=np.degrees(np.arcsin(np.clip((c.bajo(z)+.02-r)/Ra,-1,1))); t=np.radians(np.linspace(a0,180-a0,[25,13,9][k])); prof=p.get('pasorueda',.30)
            xs=[c.xl(z,r+Ra*.9)-.02,W-prof-.02]; A=np.array([[[x,r+(Ra-.002)*np.sin(q),z+(Ra-.002)*np.cos(q)] for q in t] for x in xs]); m=len(t); X=np.vstack([A[0],A[1],[[xs[1],r,z]]]); i=np.arange(m-1); TT=np.vstack([np.stack([i,i+1,i+m],1),np.stack([i+1,i+m+1,i+m],1),np.stack([i+m,i+m+1,np.full(m-1,2*m)],1)])
            fn=np.cross(X[TT[:,1]]-X[TT[:,0]],X[TT[:,2]]-X[TT[:,0]]); cen=np.array([xs[0],r,z]); 
            if ((cen-X[TT].mean(1))*fn).sum()<0: TT=TT[:,::-1]
            P.pon('CARROCERIA','JUNTA',(X,TT),40,True)
    # ruedas
    eje=0
    for i,z in enumerate(p['ejes']):
        delante=i==0; wn=p.get('neumatico',.205); xr=p.get('xrueda',W-.045)-wn/2
        gem=p.get('gemelas') and not delante
        for sg,l in((1,'I'),(-1,'D')):
            nn='RUEDA_'+('D' if delante else 'T' if i==1 else str(i+1))+l; P.nodo(nn,(sg*xr,r,z),'VEHICULO',giro='X',direccion=delante,radio=r)
            for m,ma in rueda(r,wn,p['llanta'],p['radios'],k).items():
                mt={'CARA':p.get('matllanta','ALUMINIO'),'TAPA':p.get('mattapa','PLASTICO')}.get(m,m)
                if sg<0: ma=espejo(ma)
                P.pon(nn,mt,mueve(ma,(sg*xr,r,z)),35)
            if gem: P.pon(nn,'NEUMATICO',mueve(torno([(p['llanta'],-wn*.42),(r-.02,-wn*.5),(r,-wn*.36),(r,wn*.36),(r-.02,wn*.5),(p['llanta'],wn*.42),(p['llanta'],-wn*.42)],[32,18,10,8][k],'x'),(sg*(xr-wn*1.12),r,z)))
    # bajos
    zf,zr=p['zf']-.25,p['zr']+.25
    if k<3: P.pon('CARROCERIA','CHASIS',mueve(caja(2*(W-p.get('pasorueda',.30)-.03),.05,zf-zr,0),(0,p['ymin']+.055,(zf+zr)/2)))
    if k==0:
        for z in p['ejes']: P.pon('CARROCERIA','ACERO',mueve(cil(.03,2*(W-.25),10,'x'),(0,r,z)))
    for f in p.get('extras',[]): f(P,c,F,k)
    return P

def vano_motor(P,c,F,k):
    if k>0: return
    z0,z1,y0,w,h=F['vano']; P.pon('CARROCERIA','JUNTA',mueve(caja(2*w,.03,z1-z0,0),(0,y0,(z0+z1)/2)))
    for sg in(1,-1): P.pon('CARROCERIA','JUNTA',mueve(caja(.02,h,z1-z0,0),(sg*w,y0+h/2,(z0+z1)/2)))
    for z in(z0,z1): P.pon('CARROCERIA','JUNTA',mueve(caja(2*w,h,.02,0),(0,y0+h/2,z)))
    zc=(z0+z1)/2; P.pon('CARROCERIA','PLASTICO',mueve(caja(w*.95,h*.55,(z1-z0)*.62,.04,2),(.03,y0+h*.36,zc))); P.pon('CARROCERIA','ACERO',mueve(caja(w*.55,.012,(z1-z0)*.40,.005,1),(.03,y0+h*.645,zc)))
    P.pon('CARROCERIA','PLASTICO',mueve(caja(.18,.17,.24,.015,1),(w*.72,y0+h*.42,zc+.04))); P.pon('CARROCERIA','INTERIOR_CLARO',mueve(caja(.13,.13,.13,.03,1),(-w*.76,y0+h*.45,zc+.10))); P.pon('CARROCERIA','GOMA',tubo([(-w*.4,y0+h*.5,zc-.1),(-w*.62,y0+h*.62,zc),(-w*.6,y0+h*.5,zc+.22),(-w*.2,y0+h*.4,z1-.03)],.026,8))
# ---------- equipamiento común ----------
def placas(P,c,F,k):
    if k>1: return
    for z,s,y in((c.zf(0,F['yplaca'][0]),1,F['yplaca'][0]),(c.zr(0,F['yplaca'][1]),-1,F['yplaca'][1])):
        P.pon('CARROCERIA','PLASTICO',mueve(caja(.54,.125,.02,.006,1),(0,y,z+s*.008))); X=np.array([[-.26,-.056,0],[.26,-.056,0],[.26,.056,0],[-.26,.056,0]])+[0,y,z+s*.0195]; P.raw('CARROCERIA','MATRICULA',X,np.tile([0,0,s],(4,1)),np.array([[0,1,2],[0,2,3]])[:,::s])
def opticas(P,c,F,k):
    """Interior de los faros: fondo, proyectores, diurna e intermitente."""
    if k>1: return
    for d in F['opticas']:
        for sg,l in((1,'I'),(-1,'D')):
            for (x,y,R,t) in d['focos']:
                z=c.zf(x,y)-d.get('hondo',.05); n=[24,12][k]
                P.pon('CARROCERIA','CROMO',mueve(torno([(R*.55,-.05),(R*.8,-.025),(R,0),(R+.006,.004),(R+.008,-.003),(R*.6,-.055)],n,'z'),(sg*x,y,z))); nn=f'{t}_{l}'
                if nn not in P.piv: P.nodo(nn,padre='VEHICULO')
                P.pon(nn,t,mueve(torno([(0,.012),(R*.35,.008),(R*.62,-.012)][::-1],n,'z'),(sg*x,y,z-.02)))
            for (pts,ra,t) in d.get('tiras',[]):
                nn=f'{t}_{l}'; 
                if nn not in P.piv: P.nodo(nn,padre='VEHICULO')
                q=[(sg*x,y,c.zf(x,y)-d.get('hondotira',.018)) for x,y in pts]; P.pon(nn,t,tubo(q,ra,[8,5][k]))
def retrovisor(P,c,F,k):
    if k>2: return
    R=F['retro']; n=[3,2,1][k]
    for sg,l in((1,'I'),(-1,'D')):
        nn='RETROVISOR_'+l; pu=F.get('retropadre','PUERTA_D')+l; pu=pu if pu in P.piv else 'VEHICULO'; x0=c.xl(R['z'],R['y']); a,b,h=R['tam']; P.nodo(nn,(sg*x0,R['y'],R['z']),pu,giro='Y',plega=-70*sg)
        cx=x0+R.get('brazo',.06)+a/2
        m=caja(a,h,b,min(h,b)*.42,n+1); V=m[0].copy(); u=(V[:,0]/a+.5); V[:,2]-=.05*u*u; V[:,1]*=1-.18*u; P.pon(nn,R.get('mat','PINTURA'),mueve((V,m[1]),(sg*cx,R['y']+R.get('sube',.05),R['z'])) if sg>0 else espejo(mueve((V,m[1]),(cx,R['y']+R.get('sube',.05),R['z']))),50)
        if k<2:
            P.pon(nn,'PLASTICO',mueve(caja(cx-x0+.02,.035,.06,.014,n),(sg*(x0+(cx-x0)/2-.01),R['y']+R.get('sube',.05)-h*.36,R['z'])))
            P.pon(nn,'ESPEJO',mueve(caja(a*.80,h*.70,.006,.002,1),(sg*cx,R['y']+R.get('sube',.05),R['z']-b/2-.022),(0,sg*4,0)))
            P.pon(nn,'LUZ_INTERMITENTE',mueve(caja(a*.45,.010,.012,.004,1),(sg*(cx+a*.2),R['y']+R.get('sube',.05)+h*.02,R['z']+b/2-.032),(0,sg*16,0)))
def manillas(P,c,F,k):
    if k>1: return
    for d in F.get('manillas',[]):
        for sg,l in((1,'I'),(-1,'D')):
            if l not in d.get('lados','ID'): continue
            z,y=d['pos']; x=c.xl(z,y); nn=d['id']+l; L=d.get('largo',.19); P.pon(nn,'JUNTA',mueve(caja(.004,.05,L*.62,.0015,1),(sg*x,y,z-.01)))
            q=[(sg*(x+.002),y,z+L/2),(sg*(x+.026),y+.002,z+L/2-.03),(sg*(x+.030),y+.002,z),(sg*(x+.026),y+.002,z-L/2+.03),(sg*(x+.002),y,z-L/2)]; P.pon(nn,d.get('mat','PINTURA'),tubo(q,[.011,.013,.0135,.013,.011],[10,6][k]),60)
def limpias(P,c,F,k):
    if k>0: return
    for x0,x1,dz in F.get('limpias',[]):
        y0=F['ylimpia']; q=[]
        for t in np.linspace(0,1,7): x=x0+(x1-x0)*t; y=y0+.045*t*(1-t)*2+F.get('subelimpia',.035)*t; q.append((x,y,c.zf(abs(x),y)+.014))
        P.pon('CARROCERIA','GOMA',tubo(q,[.011,.009,.008,.007,.007,.006,.004],6))
def habitaculo(P,c,F,k):
    """Suelo, salpicadero, volante, asientos, consola y anclas."""
    H=F['hab']; W=F['ancho']/2; ys=H['suelo']; z0,z1=H['zona']
    for a in H['plazas']:
        for n,pos,ex in a.get('anclas',[]): P.nodo(n,pos,'VEHICULO',**ex)
    if k>1: return
    P.nodo('INTERIOR',padre='VEHICULO'); wi=H.get('ancho',W-.10)
    cor=sorted({z0,z1}|{min(max(z+s*(F['Ra']+.02),z0),z1) for z in F['ejes'] for s in(1,-1)})          # el suelo se estrecha entre las ruedas
    for a_,b_ in zip(cor[:-1],cor[1:]):
        m_=(a_+b_)/2; ww=min(wi,W-F.get('pasorueda',.30)-.03) if any(abs(m_-z)<F['Ra'] for z in F['ejes']) else wi
        if b_-a_>.01: P.pon('INTERIOR','SALPICADERO',mueve(caja(2*ww,.04,b_-a_,0),(0,ys-.02,m_)))
    for zu in H.get('umbral',[]):
        for sg in(1,-1): P.pon('INTERIOR','PLASTICO',mueve(caja(wi and (W-.045)-(wi-.10),.09,zu[0]-zu[1],.02,1),(sg*((W-.045)+(wi-.10))/2,ys+.005,(zu[0]+zu[1])/2)))
    if 'tablero' in H:
        zt,yt,ht=H['tablero']; f=[(zt+.42,yt-.05),(zt+.18,yt+.005),(zt+.06,yt),(zt-.0,yt-.045),(zt-.005,yt-.12),(zt+.05,yt-.17),(zt+.07,yt-ht),(zt+.42,yt-ht)]
        m=extr(f,2*H.get('anchotab',wi*.985),'x'); P.pon('INTERIOR','SALPICADERO',m,55)
        vx=H['volante'][0]; P.pon('INTERIOR','SALPICADERO',mueve(caja(.36,.07,.22,.03,2 if k==0 else 1),(vx,yt+.012,zt+.10)))
        if k==0:
            P.pon('INTERIOR','PANTALLA',mueve(caja(.27,.085,.006,.002,1),(vx,yt-.012,zt-.012),(-14,0,0))); P.pon('INTERIOR','PANTALLA',mueve(caja(.24,.14,.012,.005,1),(0,yt-.01,zt-.022),(-8,0,0)))
            for x in(-.10,.10,wi-.14,-wi+.14): P.pon('INTERIOR','PLASTICO',mueve(caja(.13,.055,.012,.005,1),(x,yt-.105,zt-.006)))
            for i in range(3): P.pon('INTERIOR','ALUMINIO',mueve(cil(.019,.016,16,'z',None,.004),(-.07+.07*i,yt-.19,zt+.035)))
            for x,w_ in((vx-.09,.05),(vx+.03,.05),(vx+.13,.045)): P.pon('INTERIOR','ACERO',mueve(caja(w_,.09,.014,.005,1),(x,ys+.13,zt+.16),(-35,0,0)))
    vx,vy,vz,inc,vr=H['volante']; P.nodo('VOLANTE',(vx,vy,vz),'VEHICULO',giro='Z',inclinacion=inc,radio=vr)
    for m,ma in volante(vr,k).items(): P.pon('VOLANTE',m,mueve(mueve(ma,(0,0,0),(inc,180,0)),(vx,vy,vz)))
    for a in H['plazas']:
        x,y,z=a['pos']
        for m,ma in asiento(a.get('w',.50),max(k,H.get('kasiento',0)),a.get('alto',.62),a.get('cab',True),a.get('recl',16),a.get('mats',('TAPICERIA','TAPICERIA_2'))).items(): P.pon('INTERIOR',m,mueve(ma,(x,y,z)),50)
        if a.get('base',True): P.pon('INTERIOR','SALPICADERO',mueve(caja(a.get('w',.5)*.8,max(y-.20-a.get('piso',ys),.03),.42,0),(x,(y-.20+a.get('piso',ys))/2,z+.12)))
    if H.get('consola') and k==0:
        za,zb,h=H['consola']; P.pon('INTERIOR','SALPICADERO',mueve(caja(.20,h,zb-za,.03,2),(0,ys+h/2,(za+zb)/2))); P.pon('INTERIOR','ALUMINIO',mueve(cil(.009,.14,8),(0,ys+h+.06,zb-.16),(12,0,0))); P.pon('INTERIOR','SALPICADERO',mueve(cil(.024,.05,14,'y',.018,.012),(0,ys+h+.13,zb-.175),(12,0,0)))
def colision(p,extra=()):
    W=p['ancho']/2; return [dict(forma='caja',centro=[0,round((p['ymin']+p['ybelt'])/2,3),round((p['zf']+p['zr'])/2,3)],medidas=[round(2*W,3),round(p['ybelt']-p['ymin'],3),round(p['zf']-p['zr'],3)]),*extra]
