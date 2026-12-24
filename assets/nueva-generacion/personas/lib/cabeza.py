# Cabezas de ciudadano: forma (MakeHuman CC0), piel pintada por código, ojos, pestañas y pelo de mechones.
# Mismo esqueleto, mismo cuello y mismo espacio que el paquete Movimiento Humano: solo cambia la cabeza.
import os,sys,ctypes,functools,gzip
os.environ.setdefault('MH_DATA','/home/claude/mm/mpfb2/src/mpfb/data')
import numpy as np,cv2
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter,distance_transform_edt
import mh
from esqueleto import cuerpo,TALLAS,IH,HUESOS
from personajes import triang,normales,lin,usa
so=ctypes.CDLL(os.path.join(os.path.dirname(os.path.abspath(__file__)),'raster.so'))
def raster(uv,at,T,N):
    at=np.asarray(at,np.float32); at=at.reshape(len(at),-1); o=np.zeros((N,N,at.shape[1]),np.float32); m=np.zeros((N,N),np.uint8); uv=np.asarray(uv,np.float32); T=np.ascontiguousarray(T,np.int32); P=lambda a,t:a.ctypes.data_as(ctypes.POINTER(t))
    so.raster(P(uv,ctypes.c_float),P(np.ascontiguousarray(at),ctypes.c_float),P(T,ctypes.c_int),len(T),at.shape[1],N,N,P(o,ctypes.c_float),P(m,ctypes.c_ubyte)); return o,m.astype(bool)
sm=lambda a,b,t:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1))
@functools.lru_cache(None)
def macro(gender,age,muscle,weight,race,mezcla):
    b=mh.Base(); b.macro(gender=gender,age=age,muscle=muscle,weight=weight,race=(race,mezcla)); 
    if mezcla<1: b2=mh.Base(); b2.macro(gender=gender,age=age,muscle=muscle,weight=weight,race=('caucasian',1-mezcla)); 
    d=np.array(b.delta)
    if mezcla<1:                                       # la parte universal se cuenta una sola vez
        b3=mh.Base(); b3.macro(gender=gender,age=age,muscle=muscle,weight=weight,race=('caucasian',0.)); d=d+np.array(b2.delta)-np.array(b3.delta)
    d=np.stack([d[:,0],-d[:,2],d[:,1]],1)*.1; return d
@functools.lru_cache(None)
def objetivo(n):
    D=np.zeros((19158,3)); p=os.path.join(mh.DATA,'targets',n+'.target.gz')
    with gzip.open(p,'rt') as f:
        for l in f:
            q=l.split()
            if len(q)==4 and not l.startswith('#'): D[int(q[0])]=[float(q[1]),-float(q[3]),float(q[2])]
    return D*.1
def rasgos(d):
    """{'nose/nose-hump':.5,'l:eyes/eye-scale':-.3} -> desplazamientos; signo elige incr/decr u opuestos."""
    par=(('incr','decr'),('up','down'),('out','in'),('forward','backward'),('convex','concave'),('uncompress','compress'))
    D=0
    for k,v in d.items():
        ca,n=k.split('/'); L=[f'{ca}/{n}'] if ca not in('eyes','cheek','ears') else [f'{ca}/l-{n}',f'{ca}/r-{n}']
        for q in L:
            f=None
            for a,b in par:
                x=f'{q}-{a if v>0 else b}'
                if os.path.exists(os.path.join(mh.DATA,'targets',x+'.target.gz')): f=x; break
            f=f or q; D=D+objetivo(f)*abs(v)
    return D
@functools.lru_cache(None)
def topologia(talla):
    c=cuerpo(talla); b=c['base']; P=c['P']; A=c['A']; S=c['S']; nk=A['neck_01'][0]; F=[[i for i,_ in f] for g,f in b.faces if g=='body']; T_=[[t for _,t in f] for g,f in b.faces if g=='body']
    ver=(P[:,2]>nk[2]-.06*S)&(np.abs(P[:,0])<.10*S); k=[i for i,f in enumerate(F) if ver[f].all()]; vt=np.array(b.vt)
    # quita interior de la boca y cuencas ocultas: islas UV separadas de la piel del rostro
    UVm=np.array([vt[t].mean(0) for t in T_]); boca=[F[i] for i in k if UVm[i,0]>.70 and UVm[i,1]<.15]; k=[i for i in k if (UVm[i,0]>.62 and .15<UVm[i,1]<.83) or (UVm[i,1]>.80 and UVm[i,0]<.62)]; F=[F[i] for i in k]; T_=[T_[i] for i in k]
    vi=np.unique(np.concatenate([np.array(f) for f in F])); r=-np.ones(len(P),int); r[vi]=np.arange(len(vi)); T=np.array([[r[f[0]],r[f[j]],r[f[j+1]]] for f in F for j in range(1,len(f)-1)])
    uvm=np.zeros((len(vi),2)); [uvm.__setitem__(r[a],vt[t]) for f,g in zip(F,T_) for a,t in zip(f,g)]
    masc={}
    for n in('lips','eyelids','ears'): im=cv2.imread(os.path.join(mh.DATA,f'textures/mpfb_{n}.jpg'),0); masc[n]=im[np.clip(((1-uvm[:,1])*2047).astype(int),0,2047),np.clip((uvm[:,0]*2047).astype(int),0,2047)]/255.
    V=P[vi]; g=lambda n:np.unique(np.concatenate([[i for i,_ in f] for q,f in b.faces if q==n])); oj={s:g(f'helper-{s}-eye') for s in 'lr'}; e=P[oj['l']].mean(0); cen=np.array([0,e[1]+.075*S,e[2]-.022*S])
    d=V-cen; th=np.arctan2(d[:,0],-d[:,1]); el=np.arctan2(d[:,2],np.hypot(d[:,0],d[:,1])); u=.5+.5*np.sign(th)*(np.abs(th)/np.pi)**.62; ga=lambda x:np.sign(x)*(np.abs(x)/(np.pi/2))**.72; v=.5-.5*ga(el); v=.02+.96*v
    # costura trasera
    T2=T.copy(); V2=list(range(len(vi))); ext=[]; uv=np.c_[u,v]; tt=th[T]; cruza=(np.abs(tt).max(1)>2.2)&(tt.min(1)<0)&(tt.max(1)>0); m={}
    for t in np.flatnonzero(cruza):
        pos=(tt[t]>0).sum()>=2
        for j in range(3):
            a=T[t,j]
            if (th[a]>0)!=pos:
                if (a,pos) not in m: m[(a,pos)]=len(V2); V2.append(a); w=2*np.pi-abs(th[a]); ext.append([.5+(1 if pos else -1)*.5*(w/np.pi)**.62,v[a]])
                T2[t,j]=m[(a,pos)]
    uv=np.vstack([uv,np.array(ext).reshape(-1,2)]); uv[:,0]=.5+(uv[:,0]-.5)*.965; V2=np.array(V2)
    pe=[]; 
    for s in 'lr':
        for q in(1,2):
            f=[[i for i,_ in ff] for gg,ff in b.faces if gg==f'helper-{s}-eyelashes-{q}']; tf=[[t for _,t in ff] for gg,ff in b.faces if gg==f'helper-{s}-eyelashes-{q}']; pe.append((f,tf,q))
    return dict(boca=boca,vi=vi[V2],T=T2,uv=uv,masc={n:x[V2] for n,x in masc.items()},ojos=oj,pest=pe,vt=vt,cen=cen,S=S,nk=nk,c=c)
def forma(talla,f):
    """Posiciones de toda la malla con la cabeza nueva. El cuello bajo no se mueve: encaja con cualquier prenda de la talla."""
    c=cuerpo(talla); P=c['P'].copy(); alt,mod=TALLAS[talla]; esc=c['S']; m0=dict(mod); q=dict(gender=f.get('genero',m0['gender']),age=f.get('edad',m0['age']),muscle=f.get('musculo',m0['muscle']),weight=f.get('peso',m0['weight']))
    base=mh.Base(); base.macro(**mod); B0=np.array(base.v)+np.array(base.delta); B0=np.stack([B0[:,0],-B0[:,2],B0[:,1]],1)*.1; k=alt/np.ptp(B0[:13380,2])
    B1=np.array(base.v); B1=np.stack([B1[:,0],-B1[:,2],B1[:,1]],1)*.1+macro(q['gender'],q['age'],q['muscle'],q['weight'],f.get('origen','caucasian'),f.get('mezcla',1.))
    r=rasgos(f.get('rasgos',{})); B1=B1+r
    if f.get('asim',0): g=np.random.default_rng(f.get('sem',0)); [B1.__iadd__(objetivo(f'asym/{n}')*g.uniform(0,1)*f['asim']) for n in g.choice(sorted({x[:-10] for x in os.listdir(os.path.join(mh.DATA,'targets/asym')) if x.endswith('.gz')}),4,replace=False)]
    nk,hd=c['A']['neck_01'][0],c['A']['head'][0]; an=(np.abs(P[:,2]-(nk[2]+.035*esc))<.03*esc)&(np.abs(P[:,0])<.09*esc)&(np.arange(len(P))<13380)
    cab=(P[:,2]>hd[2])&(np.arange(len(P))<13380)&(np.abs(P[:,0])<.12*esc); k1=k*np.ptp(B0[cab][:,2])/np.ptp(B1[cab][:,2])*(1+f.get('tam',0)); D=(B1-B1[an].mean(0))*k1-(B0-B0[an].mean(0))*k
    w=sm(nk[2]+.02*esc,nk[2]+.085*esc,P[:,2])*(np.abs(P[:,0])<.14*esc); return P+D*w[:,None]
def ruido(p,esc,sem):
    """Ruido de valor suave en 3D (tres octavas)."""
    g=np.random.default_rng(sem); o=0
    for k in range(3):
        R=g.random((24,24,24),np.float32); q=p*esc*2**k+100; i=np.floor(q).astype(int); f=q-i; f=f*f*(3-2*f); i%=24; j=(i+1)%24; a=0
        for x in(0,1):
            for y in(0,1):
                for z in(0,1): a=a+R[(i,j)[x][...,0],(i,j)[y][...,1],(i,j)[z][...,2]]*(f[...,0] if x else 1-f[...,0])*(f[...,1] if y else 1-f[...,1])*(f[...,2] if z else 1-f[...,2])
        o=o+(a-.5)/2**k
    return o
PIEL={'porcelana':('#e8bfa6','#c4625a'),'clara':('#dcae91','#b9594f'),'rosada':('#deaa93','#bd564d'),'media':('#cb9c80','#a85a4b'),'oliva':('#bf957a','#9c5647'),'tostada':('#a87c62','#87493c'),'morena':('#805a47','#693a32'),'oscura':('#56392d','#4a2724')}
IRIS={'castano':('#4b2c17','#7a4d27'),'miel':('#6b4a22','#a07a3c'),'verde':('#4d5a34','#8b9360'),'gris':('#5a6770','#93a2aa'),'azul':('#3f5f7d','#86a8c2'),'negro':('#22140d','#3d2617')}
def s2l(h): return np.array(lin(h))
def piel(top,P,f,N=1024):
    vi=top['vi']; V=P[vi]; S=top['S']; NV=normales(V,top['T']); ml=top['masc']['lips'].copy(); q=V[ml>.5]; zc=(q[:,2].max()+q[:,2].min())/2; rr=((V[:,0]/(np.ptp(q[:,0])/2*.97))**2+((V[:,2]-zc)/(np.ptp(q[:,2])/2*.80))**2)<1; ml[rr&(V[:,1]<q[:,1].max()+.012*S)]=1.; at=np.c_[V,NV,ml,top['masc']['eyelids'],top['masc']['ears']]; I,m=raster(top['uv'],at,top['T'],N)
    p=I[...,:3]; n=I[...,3:6]; lab=I[...,6]; oj=P[top['ojos']['l']]; e=oj.mean(0); er=np.linalg.norm(oj-e,axis=1).max(); er=(oj[:,2].max()-oj[:,2].min())/2; x,y,z=p[...,0],p[...,1],p[...,2]; ax=np.abs(x); fr=sm(.2,-.35,n[...,1])
    L=V[top['masc']['lips']>.5]; bz=(L[:,2].max()+L[:,2].min())/2; bh=np.ptp(L[:,2]); bw=np.ptp(L[:,0])/2; nar=V[np.argmin(V[:,1]+1e3*(np.abs(V[:,0])>.012*S))]; k=er/.0125
    ed=f.get('edad',.55); g=np.random.default_rng(f.get('sem',0)); base,rojo=map(s2l,PIEL[f.get('piel','clara')]); fem=f.get('genero',1)<.5; nino=ed<.3
    r1=ruido(p,45/S,f.get('sem',0)); r2=ruido(p,160/S,f.get('sem',0)+1); r3=ruido(p,700/S,f.get('sem',0)+2)
    C=base*(1+.05*r1+.06*r2+.05*r3)[...,None]; R=.10+.10*np.clip(r2,-1,1)
    gs=lambda cx,cz,sx,sz:np.exp(-((ax-cx)/sx)**2-((z-cz)/sz)**2)*fr
    R=R+.42*gs(e[0]*1.35,nar[2]+.004*k,.021*k,.017*k)*(1.15 if nino else 1)+.38*gs(0,nar[2],.011*k,.010*k)+.10*gs(0,bz-.026*k,.016*k,.011*k)+.35*I[...,8]*.8+.08*gs(0,e[2]+.05*k,.05*k,.02*k)
    do=np.linalg.norm(np.stack([ax-e[0],(z-e[2])*1.25],-1),axis=-1); R=R+.28*np.exp(-((do-er*1.0)/(.0045*k))**2)*fr
    R=np.clip(R,0,.75)[...,None]; C=C*(1-R)+(C*.35+rojo*.65)*R
    oj_=np.exp(-(((ax-e[0]*.93)/(.014*k))**2+((z-(e[2]-.0145*k))/(.0050*k))**2))*fr*(.10+.30*max(ed-.5,0)*2); C=C*(1-oj_[...,None]*np.array([.55,.75,.62]))         # ojeras
    # labios
    lb=sm(.30,.72,gaussian_filter(lab,1.2*N/1024))*fr; lc=(rojo*.62+base*.30)*(np.array([.92,.62,.66]) if f.get('labios') else 1); lc=lc*(1-.05*np.sin(x/S*2600+3*r2))[...,None]; C=C*(1-lb[...,None]*.80)+lc*lb[...,None]*.80
    co=np.exp(-((z-bz)/(.0011*k))**2)*(ax<bw*1.02)*fr*lb; 
    # borde de los párpados junto al ojo
    de=np.minimum(np.linalg.norm(p-e,axis=-1),np.linalg.norm(p-e*[-1,1,1],axis=-1)); bo=np.exp(-((np.maximum(de-er*1.0,0))/(.0014*k))**2)*fr; C=C*(1-.55*bo[...,None]*np.array([.7,1,.95]))
    # nariz: orificios
    # vello facial
    pelo=s2l(f.get('pelo','#3a271b')); barba=f.get('barba',0.); alt=np.zeros((N,N),np.float32)
    zona=sm(bz+.018*k,bz+.002*k,z)*sm(e[2]-.02*k,e[2]-.045*k,z)*(sm(-.45,.1,1-0*z))*(y<e[1]+.075*S); zb=np.clip(sm(nar[2]-.004*k,nar[2]-.014*k,z)*fr*(ax<.034*k)+sm(e[2]-.028*k-.9*np.maximum(.052*k-ax,0),e[2]-.050*k-.9*np.maximum(.052*k-ax,0),z)*(y<e[1]+.062*S),0,1)*(1-lb)*sm(top['nk'][2]-.005*S,top['nk'][2]+.022*S,z)
    if not fem and not nino and ed>.42:
        pt=g.random((N,N)).astype(np.float32); pt=gaussian_filter((pt>.80).astype(np.float32),.6*N/1024); d=zb*(.16+.05*r1)*f.get('sombra',.8); C=C*(1-d[...,None])+(base*.25+pelo*.35)*d[...,None]; d=np.clip(zb*pt*1.5,0,1)*f.get('sombra',.8)*.35; C=C*(1-d[...,None])+pelo*.6*d[...,None]
    if ed<.62 and f.get('pecas',0): pc=(gaussian_filter(g.random((N,N)).astype(np.float32),1.6*N/1024)); pc=sm(.565,.60,pc)*(gs(e[0]*.9,nar[2]+.012*k,.032*k,.016*k)+gs(0,nar[2]+.012*k,.02*k,.014*k)); C=C*(1-np.clip(pc*f['pecas'],0,.6)[...,None]*np.array([.35,.6,.75]))
    if ed>.70: mn=sm(.10,.32,ruido(p,95/S,f.get('sem',0)+9))*(ed-.70)*1.0; C=C*(1-np.clip(mn,0,.35)[...,None]*np.array([.35,.55,.7]))
    # trazos de pelo: cejas, barba y nacimiento
    lx=(uvx:=None); tr=[]
    fm=m&(n[...,1]<-.05); yy,xx=np.nonzero(fm); kd=cKDTree(np.c_[x[fm],z[fm]]); aUV=lambda q:(lambda i:np.c_[xx[i],yy[i]])(kd.query(q)[1])
    lam=np.zeros((N,N),np.uint8); esc4=16
    dens=f.get('cejas',1.); nce=int((150 if fem else 210)*dens); arq=f.get('arco',.5); al=(.0185+.0025*(fem))*k*(1+.0*ed)
    for sg in(1,-1):
        t=g.beta(1.15,1.25,nce); an=(.0048 if fem else .0062)*k*(1-.55*t)*(1-.3*(t<.08)); off=g.uniform(-.5,.5,nce)*an; cx=e[0]-.0155*k+t*.0345*k; cz=e[2]+al+(.0055*np.sin(np.pi*np.clip(t*.80,0,1))*(.5+arq)-.0045*t**2.2*(1+arq))*k+off
        ang=np.radians(78-62*np.clip(t*1.6,0,1)-22*sm(.6,1,t))+g.normal(0,.16,nce); lo=g.uniform(.0045,.0075,nce)*k*(1-.25*t); q0=np.c_[sg*cx,cz]; q1=q0+np.c_[sg*np.cos(ang),np.sin(ang)]*lo[:,None]*.55; q2=q1+np.c_[sg*np.cos(ang-.45),np.sin(ang-.45)]*lo[:,None]*.45
        a,b,c_=aUV(q0),aUV(q1),aUV(q2)
        for i in range(nce):
            if np.abs(a[i]-c_[i]).max()<N*.05: cv2.polylines(lam,[np.round(np.array([a[i],b[i],c_[i]])*esc4).astype(int)],False,int(g.uniform(170,255)),max(1,round(N/1024*1.15)),cv2.LINE_AA,4)
    if barba>0 and not fem:
        zz=np.argwhere(zb*fr>.3); s_=zz[g.integers(0,len(zz),int(9000*barba*(N/1024)))] if len(zz) else []
        for (j,i) in s_:
            l=g.uniform(4,11)*N/1024; a=np.arctan2(1,.35*np.sign(i-N/2))+g.normal(0,.35); cv2.line(lam,(int(i*esc4),int(j*esc4)),(int((i+l*np.cos(a))*esc4),int((j+l*np.sin(a))*esc4)),int(g.uniform(150,255)),1,cv2.LINE_AA,4)
    lam=gaussian_filter(lam.astype(np.float32),.45*N/1024)/255; pc=pelo*.7; C=C*(1-lam[...,None]*.92)+pc*lam[...,None]*.92
    # cuero cabelludo teñido bajo el pelo
    cu=cuero(top,p,e,k,f); q=np.clip(cu*(1.0+.5*r3)*f.get('cubre',1.),0,1)[...,None]*.96; C=C*(1-q)+pelo*.42*q
    # relieve: poros, arrugas y pelo
    po=g.random((N,N)).astype(np.float32); po=gaussian_filter(po,.8*N/1024)-gaussian_filter(po,2.2*N/1024); H=po*(1.05 if not nino else .4)*(1-lb*.5)+lam*1.1+r3*.10*(0 if nino else 1)
    H=H-.9*lb*np.cos(x/S*2600+3*r2)*.14
    if ed>.60:
        a=(ed-.60)*2.6; fz=(z-(e[2]+.034*k))/(.030*k); fm_=np.exp(-(fz**4))*fr*(ax<.045*k); H=H-1.5*a*fm_*np.maximum(np.sin((z/k*1000)/1.35+.9*np.sin(x/k*45)+r1*2.5),.2)**2*(1+r2)
        cr=np.exp(-(((ax-(e[0]+.020*k))/(.010*k))**2+((z-e[2])/(.013*k))**2))*sm(.9,-.2,n[...,1]); H=H-1.4*a*cr*np.maximum(np.sin(np.arctan2(z-e[2],ax-e[0]-.006*k)*13+r2*2),0)**2
        uo=np.exp(-(((ax-e[0])/(.014*k))**2+((z-(e[2]-.013*k))/(.006*k))**2))*fr; H=H-1.0*a*uo*np.maximum(np.sin((z-.3*(ax-e[0])**2/k*30)/k*2600+r2),0)**2
    H=gaussian_filter(np.where(m,H,0),.35*N/1024).astype(np.float32); gx=cv2.Sobel(H,cv2.CV_32F,1,0,ksize=3)/8; gy=cv2.Sobel(H,cv2.CV_32F,0,1,ksize=3)/8; am=1.15*1024/N*(N/1024); nn=np.stack([-gx*am,gy*am,np.ones_like(gx)],-1); nn/=np.linalg.norm(nn,axis=-1,keepdims=True)
    rg=.52+.06*r2+.10*(1-fr)-.10*gs(0,nar[2],.014*k,.03*k)-.06*gs(0,e[2]+.04*k,.04*k,.02*k)-.16*lb+.25*cu; 
    # rellena fuera de las islas
    ii=distance_transform_edt(~m,return_distances=False,return_indices=True); C=C[ii[0],ii[1]]; nn=nn[ii[0],ii[1]]; rg=rg[ii[0],ii[1]]
    C=np.clip(C,0,1); C=np.where(C<=.0031308,12.92*C,1.055*C**(1/2.4)-.055); return (C*255+.5).astype(np.uint8),((nn*.5+.5)*255+.5).astype(np.uint8),(np.stack([np.ones_like(rg),np.clip(rg,.2,1),np.zeros_like(rg)],-1)*255).astype(np.uint8),dict(e=e,er=er,k=k,bz=bz,nar=nar)
def linea(th,e,k,f):
    """Altura (z) de la línea de nacimiento del pelo según el ángulo alrededor de la cabeza (0 = frente)."""
    a=np.abs(th); fr=e[2]+(.0585+f.get('frente',0.))*k; ent=f.get('entradas',.3); h=fr+.012*k*ent*np.exp(-((a-.62)/.2)**2)+.0*a; pat=e[2]-.006*k; nu=e[2]-(.075+f.get('nuca',0.))*k
    h=np.where(a>.80,fr+(pat-fr)*sm(.80,1.18,a),h); h=np.where(a>1.18,pat+(e[2]+.022*k-pat)*sm(1.20,1.36,a),h); h=np.where(a>1.62,(e[2]+.022*k)+(nu-(e[2]+.022*k))*sm(1.75,2.25,a),h); return h
def cuero(top,p,e,k,f):
    c=top['cen']; th=np.arctan2(p[...,0],-(p[...,1]-c[1]-.012*k)); r=ruido(p,420/top['S'],5)*.006*k; d=p[...,2]-linea(th,e,k,f)+r; q=sm(-.004*k,.010*k,d)
    if f.get('calva',0): cz=(p[...,2]-e[2])/k; a=np.abs(th); q=q*(1-f['calva']*sm(.052,.074,cz-.022*sm(1.2,2.6,a)+0*a)); q=q*(1-f['calva']*sm(1.42,1.15,a)*sm(.0,.02,cz))
    return q
def ojo(f,N=512):
    a,b=map(s2l,IRIS[f.get('iris','castano')]); g=np.random.default_rng(f.get('sem',0)+5); yy,xx=np.mgrid[0:N,0:N]; u=(xx+.5)/N*2-1; v=(yy+.5)/N*2-1; r=np.hypot(u,v); t=np.arctan2(v,u); ri,rp=.40,.145
    C=np.ones((N,N,3))*np.array([.70,.66,.62]); C=C*(1-.22*sm(.55,1.,r))[...,None]; C[...,1:]*=(1-.10*sm(.5,1,r))[...,None]
    ve=np.zeros((N,N),np.uint8)
    for i in range(26):
        q=g.uniform(0,2*np.pi); R=np.linspace(.98,g.uniform(.5,.75),14); w=q+np.cumsum(g.normal(0,.035,14)); cv2.polylines(ve,[np.round(np.c_[(R*np.cos(w)+1)*N/2,(R*np.sin(w)+1)*N/2]*16).astype(int)],False,int(g.uniform(40,120)),1,cv2.LINE_AA,4)
    ve=gaussian_filter(ve/255.,.8)[...,None]; C=C*(1-ve*.6)+np.array([.55,.10,.08])*ve*.6
    ra=np.interp((t+np.pi)/(2*np.pi)*180,np.arange(181),np.r_[(q_:=gaussian_filter(g.random(180),.8,mode='wrap')),q_[0]]); ra=(ra-ra.mean())/ra.std(); q=np.clip((r-rp)/(ri-rp),0,1); I=a*(1-sm(.0,.75,1-q)[...,None])+b*sm(.0,.75,1-q)[...,None]; I=a+(b-a)*(np.exp(-((q-.35)/.32)**2))[...,None]; I=I*(1+.22*ra)[...,None]*(1-.72*sm(.80,1.0,q))[...,None]*1.35
    w=sm(ri+.018,ri-.018,r)[...,None]; C=C*(1-w)+I*w; w=sm(rp+.018,rp-.012,r)[...,None]; C=C*(1-w)+.004*w
    C*=(1-.42*sm(.05,-.62,v))[...,None]                                     # sombra del párpado superior
    C=np.clip(C,0,1); C=np.where(C<=.0031308,12.92*C,1.055*C**(1/2.4)-.055); return (C*255).astype(np.uint8)
def malla_ojo(c,r,n=20):
    V=[];U=[];T=[]; rin=np.linspace(0,np.pi*.62,11)
    for a in rin:
        for j in range(n): t=j*2*np.pi/n; b=1+.045*np.exp(-(a/.33)**2)*1.0; V.append([np.sin(a)*np.cos(t)*b,-np.cos(a)*b,np.sin(a)*np.sin(t)*b]); s=np.sin(a) if a<np.pi/2 else 1; U.append([.5+.5*s*np.cos(t)*.98,.5-.5*s*np.sin(t)*.98])
    for i in range(10):
        for j in range(n): q=(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j); T+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])]
    V=np.array(V);T=np.array(T); fn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); T=T if (fn*V[T].mean(1)).sum()>0 else T[:,::-1]; T=T[np.linalg.norm(np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]),axis=1)>1e-9]; return V*r+c,V/np.linalg.norm(V,axis=1,keepdims=True),np.array(U),T
def tex_pest(N=512):
    g=np.random.default_rng(3); im=np.zeros((N,N),np.uint8)
    for i in range(58):
        x=(i+.5)/58*N+g.normal(0,2); l=g.uniform(.60,.93)*N; cu=26*(x/N-.35)+g.normal(0,7); t=np.linspace(0,1,7); q=np.c_[x+cu*t**1.6,N-1-l*t]
        for j in range(6): cv2.line(im,tuple((q[j]*16).astype(int)),tuple((q[j+1]*16).astype(int)),255,[4,3,3,2,2,1][j],cv2.LINE_AA,4)
    return np.dstack([np.full((N,N,3),12,np.uint8),im])
def tex_pelo(N=512,sem=1,rizo=0.):
    """Atlas de mechones: 4 columnas, raíz arriba. RGB = luminosidad de hebra, A = recorte."""
    g=np.random.default_rng(sem); L=np.zeros((N,N),np.float32); A=np.zeros((N,N),np.float32); w=N//4
    for c in range(4):
        for i in range(74 if c<3 else 34):
            x0=g.normal(.5,.19 if c<3 else .25); x0=np.clip(x0,.08,.92); f=g.uniform(-.10,.10); lo=g.uniform(.72,1.) if g.random()<.75 else g.uniform(.4,.8); y=np.linspace(0,lo,18); x=x0+(.5-x0)*.55*y**2.2+f*y+(.035+rizo*.12)*np.sin(y*(5+rizo*18)+g.uniform(0,6)); q=np.c_[np.clip(x,.03,.97)*w+c*w,y*(N-2)]; im=np.zeros((N,N),np.uint8); cv2.polylines(im,[np.round(q*16).astype(int)],False,255,2 if g.random()<.5 else 1,cv2.LINE_AA,4); a=im.astype(np.float32)/255*(np.clip((lo-np.linspace(0,1,N))/.12,.25,1))[:,None]; v=g.uniform(.55,1.15); L=L*(1-a)+v*a; A=np.maximum(A,a)
    L=np.where(A>.02,L/np.maximum(A,.02)*np.minimum(1,A+.0),.75); L=np.clip(L,.35,1.2)/1.2; L=L*(.72+.28*np.linspace(0,1,N))[:,None]; return np.dstack([(np.clip(L,0,1)*255).astype(np.uint8)]*3+[(np.clip(A*1.25,0,1)*255).astype(np.uint8)])
def pelo(top,P,f,dat,dens=1.):
    """Mechones sobre el cráneo. Estilo: largo por zonas, dirección de peinado, volumen y rizo."""
    st=dict(ESTILOS[f['corte']]); st.update(f.get('estilo',{})); 
    if st.get('nada'): return None
    e,k=dat['e'],dat['k']; c=top['cen'].copy(); g=np.random.default_rng(f.get('sem',0)+11); V=P[top['vi']]; T=top['T']; NV=normales(V,T); C=V[T].mean(1); ar=np.linalg.norm(np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]),axis=1)
    pk=cuero(top,C,e,k,f); th=np.arctan2(C[:,0],-(C[:,1]-c[1]-.012*k)); or_=(top['masc']['ears'][T].mean(1)>.2); w=ar*(pk>.35)*~or_*(1+2.2*np.exp(-((C[:,2]-linea(th,e,k,f)-.004*k)/(.010*k))**2)*(np.abs(th)<1.3)); n=int(st.get('n',620)*dens); st['ancho']=st.get('ancho',.013)*(1 if dens>=1 else min(dens**-.55,2.2)); i=g.choice(len(T),n,p=w/w.sum()); b=g.dirichlet([1,1,1],n); r0=(V[T[i]]*b[...,None]).sum(1); n0=(NV[T[i]]*b[...,None]).sum(1); n0/=np.linalg.norm(n0,axis=1,keepdims=True)
    a=np.arctan2(r0[:,0],-(r0[:,1]-c[1])); alto=np.clip((r0[:,2]-e[2])/(.105*k),-1,1.1); lz=lambda q:q if np.isscalar(q) else np.interp(np.abs(a),[0,.9,1.7,np.pi],q)
    lar=(lz(st['lado'])*(1-sm(.25,.8,alto))+lz(st['arriba'])*sm(.25,.8,alto))*k*g.uniform(.82,1.12,n); m=st.get('seg',6); raya=st.get('raya',None)
    # dirección inicial: peinado
    ab=np.array([0,0,-1.]); at=np.array([0,1.,0]); la=np.c_[np.sign(r0[:,0]-(raya if raya is not None else 0)*k),np.zeros(n),np.zeros(n)]; pe=st['peine']                 # (abajo, atrás, lado)
    d=ab*pe[0]+at*pe[1]+la*pe[2]; rad=r0-c; rad/=np.linalg.norm(rad,axis=1,keepdims=True)
    if st.get('remolino'): co=np.array([0,c[1]+.055*k,e[2]+.095*k]); q=r0-co; q/=np.linalg.norm(q,axis=1,keepdims=True); d=d*(1-st['remolino'])+q*st['remolino']
    if st.get('moño'): d=(np.array([0,c[1]+.095*k,e[2]+st['moño']*k])-r0); d/=np.linalg.norm(d,axis=1,keepdims=True)
    d=d+g.normal(0,st.get('desorden',.12),(n,3)); vol=st.get('vol',.010)*k; tr=cKDTree(V); p=r0-n0*.001*k; X=[p]; di=d-n0*(d*n0).sum(1,keepdims=True)*(1-st.get('punta',0)); di/=np.linalg.norm(di,axis=1,keepdims=True); di=di+n0*st.get('alza',.35); di/=np.linalg.norm(di,axis=1,keepdims=True); capa=g.uniform(.25,1.,n)
    for s in range(1,m+1):
        t=s/m; paso=lar/m; p=p+di*paso[:,None]; q,j=tr.query(p); nn=NV[j]; al=((p-V[j])*nn).sum(1); min_=vol*capa*np.sin(np.pi*min(t*.8+.18,1))**.6*(1 if t<1 else .8)+.0015*k; p=p+nn*np.maximum(min_-al,0)[:,None]*(q<.05*k)[:,None]
        fa=(p[:,1]<c[1]+.0*k)&(p[:,2]<e[2]+.048*k)&(p[:,2]>e[2]-.30*k)&(~np.isin(f['corte'],['flequillo','pixie'])); lx=(.070*k if f['corte'] not in('corto_clasico',) else 0)*sm(e[2]+.048*k,e[2]+.018*k,p[:,2]); sgx=np.where(r0[:,0]-(raya or 0)*k>=0,1,-1); p[:,0]=np.where(fa,sgx*np.maximum(p[:,0]*sgx,lx),p[:,0]); ex=np.maximum(al-min_*1.6,0)*(q<.04*k)*st.get('pega',.6); p=p-nn*ex[:,None]; X.append(p)
        u=p-X[-2]; u/=np.maximum(np.linalg.norm(u,axis=1,keepdims=True),1e-9); gr=st.get('peso',.35); di=u*(1-gr)+ (ab*gr if not st.get('moño') else di*gr); 
        if st.get('rizo'): di=di+np.stack([np.sin(t*st['rizo']*6+a*7),np.cos(t*st['rizo']*6+a*5),.4*np.sin(t*st['rizo']*8+a*9)],1)*.35*min(st['rizo'],1.4)
        di/=np.linalg.norm(di,axis=1,keepdims=True)
    X=np.stack(X,1); D=np.gradient(X,axis=1); D/=np.maximum(np.linalg.norm(D,axis=2,keepdims=True),1e-9); q,j=tr.query(X.reshape(-1,3)); NN=NV[j].reshape(X.shape); s_=np.cross(D,NN); s_/=np.maximum(np.linalg.norm(s_,axis=2,keepdims=True),1e-9); an=st.get('ancho',.013)*k*g.uniform(.75,1.25,n); pf=np.interp(np.linspace(0,1,m+1),[0,.2,.75,1],[.75,1,.9,.55]); W=s_*(an[:,None]*pf[None])[...,None]/2; co=NN*(.0012*k)
    VV=np.stack([X-W,X+W],2).reshape(-1,3); NM=np.stack([NN-s_*.45,NN+s_*.45],2).reshape(-1,3); cr=VV-c; cr/=np.linalg.norm(cr,axis=1,keepdims=True); NM=NM*.6+cr*.4; NM/=np.linalg.norm(NM,axis=1,keepdims=True); col=g.integers(0,3,n); col=np.where(g.random(n)<.12,3,col); uv=np.zeros((n,m+1,2,2)); uv[...,0,0]=(col/4+.012)[:,None]; uv[...,1,0]=(col/4+.238)[:,None]; uv[...,1]=np.linspace(.01,.985,m+1)[None,:,None]; T=[]
    o=np.argsort(capa); base_=(np.arange(n)*(m+1)*2)
    for s in range(m): q=base_[o]+2*s; T+=[np.c_[q,q+1,q+2],np.c_[q+1,q+3,q+2]]
    T=np.stack(T,1).reshape(-1,3); tono=(1+g.normal(0,.09,n))*(.78+.22*capa); alz=np.linspace(.72,1.05,m+1); cv=(tono[:,None]*alz[None]).repeat(2,1).reshape(-1); return dict(V=VV,N=NM,UV=uv.reshape(-1,2),T=T,C=cv,cuello=(X[...,2]<top['nk'][2]+.0).any())
Z=np.array
ESTILOS=dict(
 corto_clasico=dict(lado=.018,arriba=.046,peine=(.30,.75,.55),raya=.030,vol=.0075,n=1500,ancho=.0085,seg=5,peso=.22,desorden=.10),
 corto_punta=dict(lado=.016,arriba=.034,peine=(.0,.35,.1),alza=.9,punta=.7,vol=.011,n=1700,ancho=.0075,seg=4,peso=.05,desorden=.25,pega=.3),
 rapado=dict(lado=.008,arriba=.013,peine=(.5,.6,.0),vol=.0025,n=1500,ancho=.008,seg=3,peso=.2),
 flequillo=dict(lado=.034,arriba=.066,peine=(.35,-.9,.25),vol=.010,n=1400,ancho=.0095,seg=6,peso=.30,remolino=.5),
 peinado_atras=dict(lado=.040,arriba=.085,peine=(.1,1.,.05),vol=.010,n=1400,ancho=.0095,seg=6,peso=.22),
 rizado_corto=dict(lado=.030,arriba=.045,peine=(.2,.3,.2),alza=.8,vol=.022,n=1700,ancho=.0095,seg=6,peso=.1,rizo=1.3,desorden=.5,pega=.2),
 corona=dict(lado=.026,arriba=.012,peine=(.6,.8,.0),vol=.0045,n=1100,ancho=.008,seg=4,peso=.35),
 media_melena=dict(lado=[.11,.15,.15,.13],arriba=[.15,.18,.18,.17],peine=(.40,1.0,.9),raya=.0,vol=.017,n=1300,ancho=.014,seg=9,peso=.42),
 bob=dict(lado=[.09,.11,.11,.09],arriba=[.13,.145,.145,.13],peine=(.40,.85,1.),raya=.022,vol=.018,n=1300,ancho=.014,seg=8,peso=.42),
 largo_liso=dict(lado=[.2,.26,.27,.27],arriba=[.26,.31,.32,.31],peine=(.40,.95,.9),raya=.004,vol=.016,n=1300,ancho=.015,seg=12,peso=.45),
 largo_ondulado=dict(lado=[.18,.23,.24,.24],arriba=[.24,.28,.29,.28],peine=(.40,.95,.9),raya=.02,vol=.017,n=1300,ancho=.016,seg=13,peso=.42,rizo=.28),
 moño=dict(lado=.105,arriba=.125,peine=(0,1,0),moño=.005,vol=.008,n=1300,ancho=.011,seg=7,peso=.10,desorden=.05,alza=.15,bola=1),
 cola=dict(lado=.105,arriba=.125,peine=(0,1,0),moño=.045,vol=.008,n=1300,ancho=.011,seg=7,peso=.10,desorden=.05,alza=.15,cola=1),
 corto_mayor=dict(alza=.18,lado=.036,arriba=.058,peine=(.35,.7,.5),raya=.02,vol=.019,n=1500,ancho=.010,seg=6,peso=.34,rizo=.30,desorden=.10),
 pixie=dict(lado=.040,arriba=.075,peine=(.45,-.45,.6),raya=-.02,vol=.014,n=1400,ancho=.010,seg=6,peso=.32),
 calvo=dict(nada=1,lado=0,arriba=0,peine=(0,0,0)))
