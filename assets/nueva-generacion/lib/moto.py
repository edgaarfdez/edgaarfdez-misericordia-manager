# Motocicletas: volúmenes implícitos (depósito, asiento, carenado) y mecánica modelada pieza a pieza.
from vehiculo import *
def masa(f,lo,hi,h,n,err=.0012,sim=True):
    """Malla de un campo f(P)<0, simétrica en X."""
    X=np.arange(-2*h if sim else lo[0],hi[0]+h,h); Y=np.arange(lo[1],hi[1]+h,h); Z=np.arange(lo[2],hi[2]+h,h); G=np.stack(np.meshgrid(X,Y,Z,indexing='ij'),-1)
    V,T,_,_=marching_cubes(f(G),0,spacing=(h,h,h)); V=V+[X[0],Y[0],Z[0]]
    gr=lambda P:np.stack([f(P+e)-f(P-e) for e in np.eye(3)*1e-3],-1)/2e-3
    for _ in range(3): g=gr(V); V=V-np.clip((f(V)/np.maximum((g*g).sum(1),.1))[:,None]*g,-.01,.01)
    if sim: V,T=parte(V,T,lambda q:q[:,0]); T=T[V[T][:,:,0].mean(1)>0]; T,V=compacta(T,V); V[np.abs(V[:,0])<6e-4,0]=0
    g=gr(V[T].mean(1)); a=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])
    if (a*g).sum()<0: T=T[:,::-1]
    return V,T,(lambda P:(lambda g:g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9))(gr(P)))
def elip(P,c,r): q=(P-np.array(c))/np.array(r); k=np.linalg.norm(q,axis=-1); return (k-1)*min(r)*np.minimum(1,.35+.65*k)
def capsula(P,a,b,r,r2=None,ex=1.):
    a,b=np.array(a,float),np.array(b,float); d=b-a; t=np.clip(((P-a)@d)/(d@d),0,1); q=P-a-t[...,None]*d; q=q*np.array([1/ex,1,1]); return np.linalg.norm(q,axis=-1)-(r+((r if r2 is None else r2)-r)*t)
def caja_s(P,c,b,r,rx=0):
    q=P-np.array(c); 
    if rx: a=np.radians(rx); y,z=q[...,1]*np.cos(a)+q[...,2]*np.sin(a),-q[...,1]*np.sin(a)+q[...,2]*np.cos(a); q=np.stack([q[...,0],y,z],-1)
    q=np.abs(q)-np.array(b)+r; return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r

def moto(F,k=0):
    P=Pieza(); e1,e2=F['ejes']; r1,r2=F['r']; w1,w2=F['neum']; h=[.011,.018,.035,.05][k]; er=[.0008,.003,.010,.025][k]
    rake=np.radians(F['rake']); cab=np.array([0,F['ycab'],e1-(F['ycab']-r1)*np.tan(rake)-F['avance']]); eje=np.array([0,np.cos(rake),-np.sin(rake)])
    P.nodo('VEHICULO'); P.nodo('CARROCERIA',padre='VEHICULO'); P.nodo('DIRECCION',cab,'VEHICULO',eje=[round(float(x),4) for x in eje],giro='eje',maximo=38)
    P.nodo('RUEDA_D',(0,r1,e1),'DIRECCION',giro='X',radio=r1,direccion=True); P.nodo('RUEDA_T',(0,r2,e2),'VEHICULO',giro='X',radio=r2)
    def pon(n,m,f,lo,hi,cortes=(),n_=None):
        V,T,no=masa(f,np.array(lo),np.array(hi),h,0); et=np.zeros(len(T),int); L=[m]
        for g,_ in cortes: V,T=parte(V,T,g)
        et=np.zeros(len(T),int); C=V[T].mean(1)
        for g,mm in cortes:
            if mm not in L: L.append(mm)
            et[g(C)<0]=L.index(mm)
        V,T,et=etiqueta_simplifica(V,T,et,(n_ or 4000)//[1,4,14,40][k],er,False,no(V) if k<2 else None,.03)
        N=no(V); N[V[:,0]==0,0]=0; N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
        for i,mm in enumerate(L):
            q=T[et==i]
            if len(q): P.raw(n,mm,V,N,q); P.raw(n,mm,V*[-1,1,1],N*[-1,1,1],q[:,::-1])
    # --- ruedas ---
    ns=[44,24,14,10][k]
    for n,r,w,z,rd in(('RUEDA_D',r1,w1,e1,F['disco'][0]),('RUEDA_T',r2,w2,e2,F['disco'][1])):
        rl=F['llanta']; a=w/2; pf=[(rl,-a*.62),(rl+.012,-a*.80),(r*.55+rl*.45,-a),(r-.022,-a*.86),(r-.006,-a*.5),(r,0),(r-.006,a*.5),(r-.022,a*.86),(r*.55+rl*.45,a),(rl+.012,a*.80),(rl,a*.62)] if k<2 else [(rl,-a*.6),(r-.03,-a),(r,0),(r-.03,a),(rl,a*.6)]
        P.pon(n,'NEUMATICO',mueve(torno(pf,ns,'x'),(0,r,z)))
        P.pon(n,'LLANTA_GRIS',mueve(torno([(rl-.018,-a*.5),(rl+.006,-a*.72),(rl+.008,-a*.62),(rl+.001,-a*.6),(rl+.001,a*.6),(rl+.008,a*.62),(rl+.006,a*.72),(rl-.018,a*.5),(rl-.026,0),(rl-.018,-a*.5)][::1],ns,'x'),(0,r,z)))
        if k<3:
            ac=ops.unary_union([Point(0,0).buffer(.042,8)]+[affinity.rotate(Polygon([(.02,-.017),(rl-.012,-.010),(rl-.012,.010),(.02,.017)]),i*360/F['palos']+j,origin=(0,0)) for i in range(F['palos']) for j in((-9,9) if F.get('dobles') else (0,))]); V,T=extr(ac,.024 if k<2 else .02); P.pon(n,'LLANTA_GRIS',mueve((V[:,[2,1,0]]*[1,1,-1],T),(0,r,z)))
            P.pon(n,'ACERO',mueve(cil(.022,w*.95+.05,14 if k<2 else 6,'x'),(0,r,z)))
        if k<2:
            for sg in((1,-1) if n=='RUEDA_D' and F.get('dosdiscos') else (1,)):
                P.pon(n,'ACERO',mueve(torno([(rd*.62,-.0025),(rd,-.0025),(rd,.0025),(rd*.62,.0025),(rd*.62,-.0025)],ns,'x'),(sg*(a+.012),r,z)))
        if n=='RUEDA_T' and k<2 and F.get('corona',1): P.pon(n,'ACERO',mueve(torno([(.06,-.003),(.108,-.003),(.108,.003),(.06,.003),(.06,-.003)],[36,18][k],'x'),(-(a+.014),r,z)))
    # --- dirección: horquilla, manillar, mandos ---
    d=lambda t:cab+eje*t; ab=(cab[1]-r1)/np.cos(rake); pie=np.array([0,r1,e1]); av=np.array([0,np.sin(rake),np.cos(rake)])*F['avance']
    t8=[14,8,5,4][k]; sx=w1/2+.045
    for sg in(1,-1):
        o=np.array([sg*sx,0,0]); top=d(.03)+av+o; P.pon('DIRECCION','ACERO',tubo([d(-ab*.56)+av+o,top],.0205,t8)); P.pon('DIRECCION',F.get('matbotella','ALUMINIO'),tubo([pie+o,d(-ab*.45)+av+o],[.029,.027],t8))
    if k<3:
        for t in(-.02,-.20): P.pon('DIRECCION','PLASTICO',mueve(caja(2*sx+.06,.032,.075,.012,1),d(t)+av*.6,(-F['rake'],0,0)))
        P.pon('DIRECCION','ACERO',mueve(cil(.012,2*sx+.02,8,'x'),pie))
    m=F['manillar']; q=[(m['ancho'],m['y']-.03+m.get('caida',0),m['z']-.075),(m['ancho']*.62,m['y'],m['z']-.015),(.10,m['y']-.015,m['z']+.02),(0,m['y']-.03,m['z']+.025)]; q=q+[(-x,y,z) for x,y,z in q[:-1][::-1]]
    P.pon('DIRECCION','PLASTICO',tubo(q,.0115,t8))
    for sg,l in((1,'I'),(-1,'D')):
        a0,a1=np.array(q[0])*[sg,1,1],np.array(q[1])*[sg,1,1]; P.pon('DIRECCION','GOMA',tubo([a0,a0+(a1-a0)*.52],.0175,t8)); P.nodo('ANCLA_MANO_'+l,a0+(a1-a0)*.26,'DIRECCION',tipo='mano')
        if k<2:
            c=a0+(a1-a0)*.62; P.pon('DIRECCION','PLASTICO',mueve(caja(.055,.045,.05,.012,1),c)); P.pon('DIRECCION','ALUMINIO',tubo([c+[0,.0,.03],c+[sg*.05,-.004,.062],a0+[-sg*.01,-.012,.066]],[.007,.006,.005],6))
            rr=np.array([sg*F['retro'][0],F['retro'][1],F['retro'][2]]); nn='RETROVISOR_'+l; P.nodo(nn,c,'DIRECCION'); P.pon(nn,'PLASTICO',tubo([c+[0,.015,0],c+[sg*.012,.09,.0],rr],.0055,6)); R=torno([(0,-.016),(.045,-.014),(.058,0),(.054,.006),(0,.006)],[24,12][k],'z'); R=mueve(R,e=(1.25,.85,-1)); P.pon(nn,'PLASTICO',mueve(R,rr)); P.pon(nn,'ESPEJO',mueve(cil(.05,.002,[24,12][k],'z'),rr-[0,0,.0075],e=(1.25,.85,1)))
    # --- bastidor y mecánica ---
    Z0=cab[2]
    for f in F['volumenes']: f(P,pon,F,k,cab)
    # guardabarros delantero
    g=lambda Q:np.maximum(np.maximum(np.abs(np.hypot(Q[...,1]-r1,Q[...,2]-e1)-(r1+.022))-.004,np.abs(Q[...,0])-(w1/2+.018)+.35*np.maximum(np.hypot(Q[...,1]-r1,Q[...,2]-e1)-(r1+.016),0)),np.abs(np.arctan2(Q[...,2]-e1,Q[...,1]-r1)+.18)*r1-.62*r1)
    if k<3:
        n=[22,12,7][k]; an=np.linspace(-.85,.55,n); pr=[(w1/2+.020,-.028),(w1/2+.018,-.004),(w1/2*.6,.012),(0,.016)]; pr=pr+[(-x,y) for x,y in pr[:-1][::-1]]; mm=len(pr)
        A=np.array([[[x,r1+(r1+.018+y)*np.cos(t),e1+(r1+.018+y)*np.sin(t)] for x,y in pr] for t in an]); X=A.reshape(-1,3); i,j=np.meshgrid(range(n-1),range(mm-1),indexing='ij'); i,j=i.ravel(),j.ravel(); b=i*mm+j; T=np.vstack([np.stack([b,b+1,b+mm],1),np.stack([b+1,b+mm+1,b+mm],1)]); fn=np.cross(X[T[:,1]]-X[T[:,0]],X[T[:,2]]-X[T[:,0]]); 
        if ((X[T].mean(1)-[0,r1,e1])*fn).sum()<0:T=T[:,::-1]
        P.pon('DIRECCION',F.get('matguarda','PINTURA'),(X,T),60); X2=X-(X-[0,r1,e1])*[0,.012,.012]; P.pon('DIRECCION','PLASTICO',(X2,T[:,::-1]),60)
        for sg in(1,-1): P.pon('DIRECCION','PLASTICO',tubo([(sg*(w1/2+.018),r1+(r1-.005)*np.cos(-.1),e1+(r1-.005)*np.sin(-.1)),(sg*sx,r1+.16,e1-.11)],.007,5))
    for a in F['plazas']: P.nodo(a[0],a[1],'VEHICULO',tipo='asiento')
    for sg,l in((1,'I'),(-1,'D')): P.nodo('ANCLA_PIE_'+l,(sg*F['estribo'][0],F['estribo'][1],F['estribo'][2]),'VEHICULO',tipo='pie')
    P.nodo('ANCLA_ACCESO_CONDUCTOR',(.75,0,-.05),'VEHICULO',tipo='acceso')
    return P

def naked_volumenes(P,pon,F,k,cab):
    e1,e2=F['ejes'];r1,r2=F['r']; t8=[12,8,5,4][k]
    # depósito
    def dep(Q):
        x,y,z=np.abs(Q[...,0]),Q[...,1],Q[...,2]; a=elip(Q,(0,.835,.185),(.165,.155,.275)); b=caja_s(Q,(0,.80,.10),(.115,.11,.22),.06,-10); d=smin(a,b,.08); rod=.075*np.exp(-(((z+.02)/.12)**2+((y-.76)/.10)**2)); d=np.maximum(d,x-(.158-rod)) if False else d+rod*(x>.02)*.55
        return smax(d,.735-.10*(z-.1)-y,.03)
    pon('CARROCERIA','PINTURA',dep,(0,.62,-.16),(.20,1.02,.50),[(lambda Q:np.maximum(np.abs(Q[:,1]-.80-.10*Q[:,2])-.011,.02-Q[:,2]),'PINTURA_2')],5200)
    if k==0: P.pon('CARROCERIA','ACERO',mueve(cil(.036,.012,24,'y',.033,.004),(0,.988,.20),(4,0,0)))
    # asiento y colín
    ay=lambda z:.815+.075*paso(-.16,-.42,z)+.055*paso(-.36,-.80,z)
    def asi(Q): x,y,z=np.abs(Q[...,0]),Q[...,1],Q[...,2]; w=.135-.055*paso(-.12,.04,z)-.045*paso(-.40,-.78,z); return smax(smax(smax(x-w,np.abs(y-ay(z)+.035)-.045-.0*x+.35*x*x,.05),z-.03,.04),-.72-z,.05)
    pon('CARROCERIA','TAPICERIA',asi,(0,.68,-.80),(.18,1.02,.08),(),2400)
    def col(Q): x,y,z=np.abs(Q[...,0]),Q[...,1],Q[...,2]; w=.128-.055*paso(-.35,-.88,z); c=ay(z)-.085; return smax(smax(smax(x-w,np.abs(y-c-.012*paso(-.5,-.9,z))-.048+.030*paso(-.5,-.88,z),.03),z+.10,.03),-.88-z,.03)
    pon('CARROCERIA','PINTURA',col,(0,.62,-.92),(.17,1.0,-.05),[(lambda Q:np.maximum(-(np.abs(Q[:,2]+.875)-.02),9*(np.abs(Q[:,2]+.875)>.02)-.01),'PLASTICO')] if 0 else (),2200)
    # luz trasera, intermitentes, portamatrículas
    y=ay(-.88)-.075
    for sg,l in((1,'I'),(-1,'D')):
        P.nodo('LUZ_POSICION_'+l,padre='VEHICULO'); P.pon('LUZ_POSICION_'+l,'LUZ_POSICION',mueve(caja(.056,.034,.03,.008,1),(sg*.030,y,-.883)))
        for z0,yy,ld in((e1-.27,.855,'D'),(-.84,.76,'T')):
            pa='DIRECCION' if ld=='D' else 'VEHICULO'; nn=f'LUZ_INTERMITENTE_{ld}_{l}'; P.nodo(nn,padre=pa)
            if k<3: P.pon(nn,'PLASTICO',mueve(cil(.007,.075,6,'x'),(sg*.12,yy,z0))); P.pon(nn,'LUZ_INTERMITENTE',mueve(caja(.075,.026,.032,.012,[2,1,1][k]),(sg*.185,yy,z0)))
    P.nodo('LUZ_FRENO_C',padre='VEHICULO'); P.pon('LUZ_FRENO_C','LUZ_FRENO',mueve(caja(.10,.012,.03,.004,1),(0,y+.026,-.880)))
    if k<2:
        P.pon('CARROCERIA','PLASTICO',mueve(caja(.045,.26,.018,.006,1),(0,.725,-.865),(18,0,0))); X=np.array([[-.11,-.082,0],[.11,-.082,0],[.11,.082,0],[-.11,.082,0]])@rot(14).T+[0,.60,-.925]
        P.pon('CARROCERIA','PLASTICO',mueve(caja(.225,.17,.006,.002,1),(0,.60,-.920),(14,0,0))); n=np.array([0,0,-1])@rot(14).T; P.raw('CARROCERIA','MATRICULA',X,np.tile(n,(4,1)),np.array([[0,2,1],[0,3,2]]))
    # faro
    c=np.array([0,.885,e1-.235])
    def faro(Q): return smax(elip(Q,c-[0,0,.06],(.118,.108,.15)),Q[...,2]-c[2]-.03,.02)
    pon('DIRECCION','PINTURA_2',faro,(0,.74,c[2]-.24),(.15,1.02,c[2]+.06),(),1400)
    n=[36,18,10,8][k]; P.pon('DIRECCION','CROMO',mueve(torno([(.055,-.02),(.088,.0),(.094,.010),(.099,.008),(.098,-.006),(.06,-.03)],n,'z'),c+[0,0,.028]))
    for l,sg in(('I',1),('D',-1)):
        P.nodo('LUZ_CRUCE_'+l,padre='DIRECCION')
    P.pon('LUZ_CRUCE_I','LUZ_CRUCE',mueve(torno([(.086,.0),(.05,.010),(0,.014)],n,'z'),c+[0,0,.024])); P.nodo('LUZ_DIURNA_C',padre='DIRECCION')
    if k<2: P.pon('LUZ_DIURNA_C','LUZ_DIURNA',mueve(toro(.074,.0045,n,6,'z'),c+[0,0,.033])); P.pon('DIRECCION','PLASTICO',mueve(caja(.17,.095,.045,.02,2),(0,1.035,cab[2]+.105),(-38,0,0))); P.pon('DIRECCION','PANTALLA',mueve(caja(.135,.066,.004,.001,1),(0,1.054,cab[2]+.090),(-38,0,0)))
    # chasis: vigas laterales, basculante, subchasis
    for sg in(1,-1):
        s=lambda *q:[(sg*a,b,c_) for a,b,c_ in q]
        P.pon('CARROCERIA','ACERO',tubo(s((.045,cab[1]-.05,cab[2]-.01),(.115,.74,.22),(.135,.60,-.10),(.120,.42,-.22)),[.026,.026,.026,.022],t8),60)
        if k<3: P.pon('CARROCERIA','ACERO',tubo(s((.045,cab[1]-.13,cab[2]+.02),(.12,.55,.33),(.125,.42,.24)),.017,t8),60); P.pon('CARROCERIA','ACERO',tubo(s((.11,.68,-.14),(.10,.745,-.45),(.07,.80,-.76)),.012,t8),60)
        P.pon('CARROCERIA','LLANTA_GRIS',tubo(s((.115,.41,-.21),(.112,.375,-.45),(.108,r2,e2)),[.034,.030,.024],t8),60)
        if k<2:
            P.pon('CARROCERIA','PLASTICO',mueve(caja(.10,.014,.028,.006,1),(sg*F['estribo'][0],F['estribo'][1],F['estribo'][2]))); P.pon('CARROCERIA','LLANTA_GRIS',tubo(s((.135,.44,-.20),(.150,.34,-.17)),.009,6)); P.pon('CARROCERIA','PLASTICO',mueve(caja(.075,.012,.024,.005,1),(sg*.165,.50,-.50)))
            P.pon('CARROCERIA','LLANTA_GRIS',tubo(s((.115,.60,-.33),(.150,.51,-.49)),.008,6))
    # motor bicilíndrico, radiador, escape
    P.pon('CARROCERIA','LLANTA_GRIS',mueve(caja(.25,.22,.40,.05,[2,1,1,0][k] or 1),(0,.40,.03))); P.pon('CARROCERIA','PLASTICO',mueve(caja(.27,.26,.17,.03,1),(0,.60,.135),(-18,0,0)))
    if k<2:
        for i in range(7 if k==0 else 0): P.pon('CARROCERIA','ACERO',mueve(caja(.285,.006,.185,0),(0,.505+.027*i,.165-.0085*i),(-18,0,0)))
        for sg,R,z in((1,.088,.06),(-1,.098,-.02),(-1,.062,.17)): P.pon('CARROCERIA','ACERO',mueve(cil(R,.05,[28,14][k],'x',R*.9 if sg>0 else R,.012),(sg*.142,.40,z)))
        P.pon('CARROCERIA','PLASTICO',mueve(caja(.30,.24,.035,.008,1),(0,.56,.365),(-14,0,0)))
        if k==0:
            for i in range(9): P.pon('CARROCERIA','ACERO',mueve(caja(.27,.005,.012,0),(0,.465+.023*i,.392-.0055*i),(-14,0,0)))
            P.pon('CARROCERIA','PLASTICO',tubo([(-.108,r2+.112,e2+.02),(-.112,.475,-.25),(-.112,.40,-.17),(-.112,.335,-.25),(-.108,r2-.108,e2+.02)],.007,6))
        # muelle trasero
        a=np.linspace(0,14*np.pi,[110,40][k]); P.pon('CARROCERIA','PINTURA_M',tubo(np.stack([.036*np.cos(a),.44+.20*a/a[-1],-.27+.036*np.sin(a)-.03*a/a[-1]],1),.0065,[6,4][k])); P.pon('CARROCERIA','ACERO',tubo([(0,.40,-.265),(0,.68,-.305)],.014,8))
    for x in(.055,-.055): P.pon('CARROCERIA','ACERO',tubo([(x,.60,.25),(x,.52,.37),(x*.9,.36,.355),(x*.7-.02,.235,.22),(-.05,.215,.0),(-.10,.225,-.22)],.019,t8),60)
    P.pon('CARROCERIA','ACERO',tubo([(-.10,.225,-.20),(-.135,.27,-.36),(-.165,.36,-.50)],[.021,.022,.030],t8),60); P.pon('CARROCERIA','PLASTICO',tubo([(-.165,.355,-.49),(-.170,.375,-.53),(-.180,.485,-.80),(-.181,.492,-.82)],[.034,.052,.050,.040],[20,12,7,5][k]),50)
    if k<2:
        P.pon('CARROCERIA','ACERO',tubo([(-.180,.480,-.79),(-.182,.500,-.836)],[.022,.022],12),50); P.nodo('PATA_CABRA',(.12,.30,-.08),'VEHICULO',giro='X',abre=-80); P.pon('PATA_CABRA','ACERO',tubo([(.12,.30,-.08),(.17,.16,-.12),(.235,.012,-.17)],[.012,.011,.010],8)); P.pon('PATA_CABRA','ACERO',mueve(caja(.05,.008,.06,.003,1),(.24,.008,-.175)))
        for sg in(1,-1): P.pon('CARROCERIA','PLASTICO',tubo([(sg*.07,2*r2+.035,e2+.02),(sg*.108,r2+.02,e2+.03)],.006,5))
        P.pon('CARROCERIA','PLASTICO',mueve(caja(.16,.012,.30,.005,1),(0,2*r2+.045,e2+.06),(-14,0,0)))
        for sg in(1,-1): P.pon('DIRECCION','ACERO',mueve(caja(.035,.10,.055,.012,1),(sg*(F['neum'][0]/2+.02),r1+.10,e1-.115),(20,0,0))) if sg>0 or F.get('dosdiscos') else None
def naked():
    return dict(constructor=moto,id='MM-VEH-M01',nombre='Nordes',clase='motocicleta naked de media cilindrada',matricula='7302 IAE',ejes=(.715,-.715),r=(.302,.318),neum=(.120,.160),llanta=.216,disco=(.150,.115),palos=5,dobles=1,rake=24.5,avance=.035,ycab=.93,
     manillar=dict(ancho=.385,y=1.055,z=.395),retro=(.40,1.235,.40),estribo=(.205,.335,-.17),volumenes=[naked_volumenes],plazas=[('ANCLA_CONDUCTOR',(0,.86,-.13)),('ANCLA_PASAJERO_1',(0,.955,-.52))],
     mats=dict(PINTURA=dict(color='#8f1d1f'),PINTURA_2=dict(color='#17181b'),PINTURA_M=dict(color='#b3261e',rug=.4)),variantes={'Rojo':'#8f1d1f','Grafito':'#33363a','Azul ría':'#1f4468','Blanco':'#dddeda','Verde':'#3f5b3c'},ancho=.80,alto=1.28,largo_m=2.08)
