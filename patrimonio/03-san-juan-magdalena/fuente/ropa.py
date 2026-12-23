import pickle,sys,numpy as np
from tela import *; from tela import _T
from skimage.measure import marching_cubes
from scipy.interpolate import CubicSpline, PchipInterpolator
CIN={'mag':.170,'sj':.220}; HEM={'mag':-.715,'sj':-.632}
def smin(a,b,k=.03): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def seg(G,a,b,ra,rb,sy=1.): a=np.array(a);d=np.array(b)-a; t=np.clip(((G-a)@d)/(d@d),0,1); q=G-a-t[...,None]*d; q=q/np.array([1.,1.,sy]); return np.linalg.norm(q,axis=-1)-(ra+(rb-ra)*t)
def limpia(V,F):
    import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components
    n=len(V); A=sp.coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),shape=(n,n)); c=connected_components(A,False)[1]; k=np.bincount(c[F[:,0]]).argmax(); F=F[c[F[:,0]]==k]; u,i=np.unique(F,return_inverse=True); return V[u],i.reshape(-1,3)
def suav(V,F,it=5,fix=None):
    E,_,_=edges(F); import scipy.sparse as sp; n=len(V); A=sp.coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsr(); A=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
    for k in range(it):
        for l in(.5,-.52): d=A@V-V; d=d if fix is None else d*(~fix)[:,None]; V=V+l*d
    return V
def lazos(F):
    E,_,Bd=edges(F); from collections import defaultdict; N=defaultdict(list); [ (N[a].append(b),N[b].append(a)) for a,b in Bd]; seen=set(); L=[]
    for s in N:
        if s in seen: continue
        l=[s]; seen.add(s)
        while True:
            q=[x for x in N[l[-1]] if x not in seen]
            if not q: break
            l.append(q[0]); seen.add(q[0])
        L.append(np.array(l))
    return sorted(L,key=len,reverse=True)
def cuerpo_sdf(D,h=.005):
    V=np.array(D['V']); s=SDF(h).surf(V,D['F']); return s
def torso_sdf(D,h=.005):
    from scipy.spatial import cKDTree
    s=SDF(h).surf(D['V'],D['F']); arm=np.array([any(k in b for k in('lowerarm','wrist','finger','metacarpal','upperarm02')) for b in D['dom']]); I=np.argwhere(s.occ); V=np.array(D['V']); mk=(V.shape[0]); P_=[];A_=[]
    for f in D['F']:
        t=[f[0],f[1],f[2]] if len(f)==3 else list(f); a_=all(arm[i] for i in f); q4=V[t] if len(t)==4 else V[[t[0],t[1],t[2],t[2]]]
        for u in(.125,.375,.625,.875):
            for w in(.125,.375,.625,.875): P_.append((1-u)*(1-w)*q4[0]+u*(1-w)*q4[1]+u*w*q4[2]+(1-u)*w*q4[3]); A_.append(a_)
    A_=np.array(A_); q=cKDTree(np.array(P_)).query(I*h+s.o+h/2)[1]; k=A_[q]; s.occ[tuple(I[k].T)]=False
    L,n=label(s.occ); s.occ=L==np.bincount(L.ravel())[1:].argmax()+1; return s.fin(1.)
def recorta(V,F,s):   # conserva s>0 con borde limpio (interpolado)
    s=np.where(np.abs(s)<1e-5,1e-5,s); P=s>0; k=P[F].sum(1); out=[F[k==3]]; ed={}; NV=[]; n=len(V)
    def cut(a,b):
        q=(min(a,b),max(a,b))
        if q not in ed: t=s[q[0]]/(s[q[0]]-s[q[1]]); ed[q]=n+len(NV); NV.append(V[q[0]]*(1-t)+V[q[1]]*t)
        return ed[q]
    nf=[]
    for f in F[(k==1)|(k==2)]:
        p=P[f]; o=int(np.argmax(p)) if p.sum()==1 else int(np.argmin(p)); a,b,c=f[o],f[(o+1)%3],f[(o+2)%3]; x,y=cut(a,b),cut(a,c); nf+= [(a,x,y)] if p.sum()==1 else [(x,b,c),(x,c,y)]
    V=np.vstack([V,np.array(NV).reshape(-1,3)]); F=np.vstack([out[0],np.array(nf,int).reshape(-1,3)]); u,i=np.unique(F,return_inverse=True); return V[u],i.reshape(-1,3)
def funde(V,F,e):  # colapsa aristas minimas del borde
    K,i=np.unique(np.round(V/e).astype(int),axis=0,return_inverse=True); i=i.ravel(); W=np.zeros((len(K),3)); np.add.at(W,i,V); W/=np.bincount(i)[:,None]; F=i[F]; F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]; return limpia(W,F)
def cuello_fn(who,D,V):
    J=D['J']; cl=(J['clavicle.L']+J['clavicle.R'])/2; ax=J['head']-cl; ax=np.array([ax[0]*.6,ax[1]*.35,1.]); ax/=np.linalg.norm(ax); ax=ax if ax[2]>0 else -ax; nk=J['neck01']; c=(J['neck01']+J['head'])/2; ax2=(J['head']-nk); ax2=np.array([ax2[0]*.5,ax2[1]*.3,ax2[2]]); ax2/=np.linalg.norm(ax2)
    q=V-nk; al=q@ax2; rr=q-al[:,None]*ax2; rd=np.linalg.norm(rr,axis=1); fr=np.clip(-rr[:,1]/(rd+1e-6),-1,1); return al,rd,fr
def FUERA(a,e): o=np.array([np.sign(a[0]),0,-.22])*.72+(e-a)/np.linalg.norm(e-a)*.28; return o/np.linalg.norm(o)
def blusa(who,D,ST):
    J=D['J']; zc=CIN[who]; h=.0085; lo=np.array([-.42,-.45,zc-.03]); hi=np.array([.42,.30,.66]); n=((hi-lo)/h).astype(int); G=np.stack(np.meshgrid(*[np.arange(k) for k in n],indexing='ij'),-1)*h+lo; d=ST.at(G.reshape(-1,3)).reshape(n); f=gaussian_filter(d,1.2)-(.018 if who=='sj' else .016)
    V,F,_,_=marching_cubes(f.astype(np.float32),0,spacing=(h,)*3); V=V+lo; F=F[:,::-1]; V=suav(V,F,8)
    al,rd,fr=cuello_fn(who,D,V); rc=np.interp(fr,[-1,-.35,.25,1],[.0,.03,.070,.082] if who=='sj' else [.0,.03,.076,.092]); s=np.maximum(rd-rc,-.12-al); s=np.minimum(s,np.where(rd<.14,1.,1.)); V,F=recorta(V,F,np.minimum(s,.05)); al,rd,fr=cuello_fn(who,D,V); V,F=recorta(V,F,(.004 if who=='sj' else .002)-al-(.045 if who=='sj' else .050)*np.clip(fr,0,1)); V,F=limpia(V,F)
    V,F=recorta(V,F,V[:,2]-zc)
    for q in 'RL':
        a,e=J['upperarm01.'+q],J['lowerarm01.'+q]; L=np.linalg.norm(e-a); u=(e-a)/L; ou=FUERA(a,e); t=(V-a)@ou; rr=V-a-t[:,None]*ou; r=np.linalg.norm(rr,axis=1); V,F=recorta(V,F,np.maximum(.014-t,r-.088))
    V,F=limpia(V,F); V,F=funde(V,F,.0032); L=lazos(F); return V,F,L
def manga(who,q,D,h=.0088):
    J=D['J']; a,e,w=J['upperarm01.'+q],J['lowerarm01.'+q],J['wrist.'+q]; k={'magR':.97,'magL':.95,'sjR':.95,'sjL':.97}[who+q]; u=(e-a)/np.linalg.norm(e-a); c=e+(w-e)*k; dn=np.array([0,0,-1.]); ou=FUERA(a,e); P0=np.array([a-ou*.016+[0,0,-.010],a+ou*.022+u*.022+[0,0,-.006],a+(e-a)*.55+ou*.006,e+dn*.004-u*.0,c]); 
    dd=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P0,axis=0),axis=1))]; EZ={'mag':1.05,'sj':1.06}[who]; nt=int(dd[-1]*EZ/h); s=np.linspace(0,dd[-1],nt); C=np.stack([PchipInterpolator(dd,P0[:,i])(s) for i in range(3)],1)
    import scipy.ndimage as nd; C1=nd.gaussian_filter1d(C,nt*.035,axis=0,mode='nearest'); C1[0]=C[0]; C1[-1]=C[-1]; C=C1; T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; bl=np.clip(1-s/.05,0,1)[:,None]; T=T*(1-bl)+ou*bl; T/=np.linalg.norm(T,axis=1)[:,None]
    cir={'mag':(.40,.47,.45),'sj':(.43,.48,.30)}[who]; nu=int(max(cir)/h); th=np.arange(nu)*2*np.pi/nu; tt=s/dd[-1]; ci=np.interp(tt,[0,.55,1],cir); X=np.zeros((nt,nu,3)); N=np.array([0,0,1.])
    N=N
    for i in range(nt):
        N=N-T[i]*(N@T[i]); N/=np.linalg.norm(N); up=np.array([0,0,1.])-T[i]*T[i][2]; 
        if np.linalg.norm(up)>.5: N=N*.8+up/np.linalg.norm(up)*.2; N/=np.linalg.norm(N)
        B=np.cross(T[i],N); R=ci[i]/2/np.pi*(.94+.05*np.sin(th*9+3*np.sin(tt[i]*7))*np.sin(np.pi*tt[i])**.5); cen=C[i]+(dn-T[i]*(dn@T[i]))*(R.mean()*.35*np.clip(tt[i]*2-.6,0,1)); X[i]=cen+np.cos(th)[:,None]*N*R[:,None]+np.sin(th)[:,None]*B*R[:,None]
    id=np.arange(nt*nu).reshape(nt,nu); j2=np.roll(id,-1,1); F=np.vstack([np.stack([id[:-1],id[1:],j2[1:]],-1).reshape(-1,3),np.stack([id[:-1],j2[1:],j2[:-1]],-1).reshape(-1,3)]); L=dd[-1]*EZ
    def rl(E):
        r=E//nu; c=E%nu; dr=(r[:,0]-r[:,1])*L/(nt-1); dc=np.abs(c[:,0]-c[:,1]); dc=np.minimum(dc,nu-dc); return np.hypot(dr,dc*ci[r].mean(1)/nu)
    U=np.stack([np.tile(np.arange(nu)/nu*max(cir),nt),np.repeat(np.linspace(0,L,nt),nu)],1); return X,F,rl,U,(C[-1],T[-1])
def simmanga(who,q,D,S,steps=170):
    X,F,rl,U,(c,t)=manga(who,q,D); nt,nu,_=X.shape; x=X.reshape(-1,3); id=np.arange(nt*nu).reshape(nt,nu)
    def pega(P,off):
        for _ in range(6): g=np.stack([S.at(P+e)-S.at(P-e) for e in np.eye(3)*.005],1); g/=np.linalg.norm(g,axis=1)[:,None]+1e-9; P=P+g*(off-S.at(P))[:,None]*.8
        return P
    top=id[0]; pt=pega(x[top],.005); th=np.arange(nu)*2*np.pi/nu; arc=np.where(np.cos(th)>.80)[0]; P=x[id[-1][arc]]; J=D['J']; w=J['wrist.'+q]; r=.031; 
    ax=t; m=P-c; m-=(m@ax)[:,None]*ax; m/=np.linalg.norm(m,axis=1)[:,None]; P=c+m*(r+.006)
    pins=np.r_[top,id[-1][arc]]; x=drv(x,F,S,rl,pins,np.vstack([pt,P]),steps=steps,bend=6e-7,damp=4.,mu=.5); return dict(x=x,F=F,g=(nt,nu),u=U)
def centro(S,z):
    n=np.arange(-.25,.25,.006); P=np.stack([*[a.ravel() for a in np.meshgrid(n,n,indexing='ij')],np.full(len(n)**2,z)],1); d=S.at(P)<0; return P[d,:2].mean(0)
def anillo(S,z,off,n=720):
    c=centro(S,z); th=np.linspace(0,2*np.pi,n,endpoint=False); r=np.linspace(.32,.02,300); P=np.stack([c[0]+np.cos(th)[:,None]*r,c[1]+np.sin(th)[:,None]*r,np.full((n,300),z)],-1); d=S.at(P.reshape(-1,3)).reshape(n,300); k=(d<off).argmax(1); R=r[k]
    for _ in range(60): R=np.maximum(R,(np.roll(R,1)+np.roll(R,-1))/2)
    return th,R,c
def falda(who,D,ST,cir=2.35,frz=1.55,h=.0085,seed=1,N=19):
    zc=CIN[who]; th,R,cc=anillo(ST,zc,.012); nt=int((zc-HEM[who])/h); nu=int(cir/h); a=np.arange(nu)*2*np.pi/nu; r0=np.interp(a,th,R,period=2*np.pi); per=np.sum(np.hypot(np.diff(np.r_[r0*np.cos(a),r0[0]*np.cos(a[0])]),np.diff(np.r_[r0*np.sin(a),r0[0]*np.sin(a[0])]))); rng=np.random.default_rng(seed); ph=np.cumsum(rng.uniform(.6,1.5,N)); ph=ph/ph[-1]*2*np.pi; k=np.interp(a,np.r_[0,ph],np.arange(N+1)); wv=np.sin(2*np.pi*k); Lr=(zc-HEM[who]); X=np.zeros((nt+1,nu,3)); U=np.zeros((nt+1,nu,2)); circ=lambda t:per*frz+(cir-per*frz)*np.clip(t*1.35,0,1)
    for i in range(nt+1):
        t=i/nt; q=np.clip(t*2.2,0,1); rr=r0+ (cir/2/np.pi*.80-r0)*t**.8 ; rr=rr+wv*(.010*np.clip(t*12,0,1)+.022*t); X[i]=np.stack([rr*np.cos(a),rr*np.sin(a)*(.92),np.full(nu,zc-Lr*t)],1); U[i]=np.stack([np.arange(nu)*circ(t)/nu,np.full(nu,Lr*t)],1)
    X[...,:2]+=cc; id=np.arange((nt+1)*nu).reshape(nt+1,nu); j2=np.roll(id,-1,1); F=np.vstack([np.stack([id[:-1],id[1:],j2[1:]],-1).reshape(-1,3),np.stack([id[:-1],j2[1:],j2[:-1]],-1).reshape(-1,3)]); return X,U,F,circ,Lr
def simfalda(who,D,S,ST,steps=170):
    X,U,F,circ,Lr=falda(who,D,ST); nt,nu,_=X.shape; x=X.reshape(-1,3); zc=CIN[who]
    # longitudes de reposo: patron plano (columna, fila)
    E,B,_=edges(F); row=np.arange(len(x))//nu; col=np.arange(len(x))%nu
    def rl(E): dr=(row[E[:,0]]-row[E[:,1]])*Lr/(nt-1); dc=np.abs(col[E[:,0]]-col[E[:,1]]); dc=np.minimum(dc,nu-dc); t=(row[E[:,0]]+row[E[:,1]])/2/(nt-1); return np.hypot(dr,dc*circ(t)/nu)
    x=drv(x,F,S,rl,np.arange(nu),x[:nu],steps=steps,bend=6e-7); return x,F,(nt,nu),U.reshape(-1,2)
def drv(x,F,S,rl,pins,pt,steps=200,bend=2e-6,thick=.004,mu=.45,self_=.0085,sub=8,damp=3.,pc=0.,fixed=None,extra=None,v=None):
    E,B,_=edges(F); X=np.ascontiguousarray(x,np.float32).copy(); EE=np.vstack([E,B]); r=np.r_[rl(E),rl(B)]; c=np.r_[np.zeros(len(E)),np.full(len(B),bend)]
    if extra is not None: EE=np.vstack([EE,extra[0]]); r=np.r_[r,extra[1]]; c=np.r_[c,extra[2]]
    p=np.random.default_rng(0).permutation(len(EE)); EE=np.ascontiguousarray(EE[p],np.int32); r=np.ascontiguousarray(r[p],np.float32); c=np.ascontiguousarray(c[p],np.float32); n=len(X); w=np.ones(n,np.float32); w=w if fixed is None else np.where(np.isin(np.arange(n),fixed),0,1).astype(np.float32); v=np.zeros((n,3),np.float32); pi=np.ascontiguousarray(pins,np.int32); pt=np.ascontiguousarray(pt,np.float32); pc=np.ascontiguousarray(np.broadcast_to(np.float32(pc),len(pi)),np.float32); f=lambda a:a.ctypes.data_as(fp); g=lambda a:a.ctypes.data_as(ip); R=ctypes.c_float; o=np.ascontiguousarray(S.o,np.float32)
    _T.sim(n,f(X),f(v),f(w),len(EE),g(EE),f(r),f(c),f(S.g),g(S.n),f(o),R(S.h),R(thick),R(mu),steps,sub,R(1/60),R(damp),R(9.8),R(self_),2,len(pi),g(pi),f(pt),f(pc),R(-.822)); return X.astype(float)
def simblusa(who,D,S,ST,steps=130):
    V,F,L=blusa(who,D,ST); zc=CIN[who]; print(who,'blusa',len(V),len(F),'lazos',[(len(l),np.round(V[l].mean(0),2).tolist()) for l in L]); th,R,cc=anillo(ST,zc,.014); wa=min(L,key=lambda l:V[l,2].mean()+(9 if len(l)<90 else 0)); sis=[l for l in L if l is not wa and len(l)>60 and abs(V[l,0].mean())>.12]; ids={id(q) for q in sis}|{id(wa)}; nk=np.concatenate([l for l in L if id(l) not in ids and V[l,2].mean()>zc+.18]); cc_=V[nk].mean(0); nk=nk[np.argsort(np.arctan2(V[nk,1]-cc_[1],V[nk,0]-cc_[0]))]
    tgt=V[wa].copy(); a=np.arctan2(tgt[:,1]-cc[1],tgt[:,0]-cc[0]); rr=np.interp(a%(2*np.pi),th,R,period=2*np.pi); tgt[:,0]=cc[0]+rr*np.cos(a); tgt[:,1]=cc[1]+rr*np.sin(a); tgt[:,2]=zc
    X=V.copy(); ang=np.arctan2(V[:,1]-cc[1],V[:,0]-cc[0]); tw=np.clip((.40-V[:,2])/.12,0,1); n=np.stack([np.cos(ang),np.sin(ang),0*ang],1); X+=n*(np.sin(ang*17+1.3*np.sin(ang*3))*.006*tw)[:,None]
    def rl(E): d=V[E[:,0]]-V[E[:,1]]; t=tw[E].mean(1); hz=np.hypot(d[:,0],d[:,1]); return np.sqrt((hz*(1.02+.28*t))**2+(d[:,2]*(1.02+.06*t))**2)
    ps=np.concatenate(sis) if sis else np.zeros(0,int); x=drv(X,F,S,rl,np.r_[wa,nk,ps],np.vstack([tgt,V[nk],V[ps]]),steps=steps,bend=7e-7,pc=0.,damp=4.); return x,F,dict(cintura=wa,cuello=nk,sisas=sis)
def cortina(cur,W0,W1,h=.0088,folds=0,amp=0.,zend=None,seed=0):
    # cur: [(s, puntos)]; cada curva cae en vertical hasta zend(s); patron plano W(t) x L(s)
    tp=np.array([c[1][0] for c in cur],float); sl=np.linalg.norm(np.diff(tp,axis=0),axis=1); ful=np.where((tp[1:,2]>.425)&(tp[:-1,2]>.425),2.2,1.13); s0=np.r_[0,np.cumsum(sl*ful)]; W0=s0[-1]; s0=s0/W0; W1=max(W1,W0*1.05); print('   W0',round(W0,2),'W1',W1); nu=int(max(W0,W1)/h)+1; su=np.linspace(0,1,nu); Lmax=0; P=[]
    for s,p in cur:
        p=np.array(p,float); nr=np.hypot(*p[-1,:2]); kk=max(1.,min(.385/nr,1.9)); p=np.vstack([p,[p[-1,0]*kk,p[-1,1]*kk,zend(s)]]) if p[-1,2]>zend(s) else p; d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; P.append((p,d)); Lmax=max(Lmax,d[-1])
    nt=int(Lmax/h)+1; g=np.stack([np.stack([PchipInterpolator(d,p[:,k])(np.linspace(0,d[-1],nt)) for k in range(3)],1) for p,d in P]); X=PchipInterpolator(s0,g,axis=0)(su).transpose(1,0,2); Ls=PchipInterpolator(s0,[d[-1] for _,d in P])(su)
    if folds:
        T=np.gradient(X,axis=1); Nn=np.stack([T[...,1],-T[...,0],0*T[...,0]],-1); Nn/=np.linalg.norm(Nn,axis=-1)[...,None]+1e-9; rng=np.random.default_rng(seed); e=np.cumsum(rng.uniform(.7,1.4,folds)); k=np.interp(su,np.r_[0,e/e[-1]],np.arange(folds+1)); X=X+Nn*(np.sin(2*np.pi*k)[None,:]*amp*np.clip(np.linspace(0,1,nt)*6,0,1)[:,None])[...,None]
    t=np.linspace(0,1,nt); Wt=W0+(W1-W0)*np.clip(t*1.6,0,1); U=np.stack([(su[None]-.5)*Wt[:,None],t[:,None]*Ls[None]],-1); id=np.arange(nt*nu).reshape(nt,nu); F=np.vstack([np.stack([id[:-1,:-1],id[1:,:-1],id[1:,1:]],-1).reshape(-1,3),np.stack([id[:-1,:-1],id[1:,1:],id[:-1,1:]],-1).reshape(-1,3)]); return X,U,F
def simcortina(X,U,F,S,alf=None,steps=260,bend=7e-7,pinrow=0,extra_pins=None,mu=.55,self_=.009,thick=.005):
    nt,nu,_=X.shape; x=X.reshape(-1,3); u=U.reshape(-1,2); rl=lambda E:np.linalg.norm(u[E[:,0]]-u[E[:,1]],axis=1); top=np.arange(nu); d=S.at(x); 
    pins=top; pt=x[top].copy(); G=np.stack([S.at(pt+e)-S.at(pt-e) for e in np.eye(3)*.006],1); G/=np.linalg.norm(G,axis=1)[:,None]+1e-9; pt=pt+G*(np.clip(.006-S.at(pt),-.02,.05))[:,None]
    if alf is not None:
        extra_pins=None; ii=[int(np.argmin(np.linalg.norm(x-q,axis=1))) for q in alf]; P=np.array(alf,float)
        for _ in range(8): g=np.stack([S.at(P+e)-S.at(P-e) for e in np.eye(3)*.006],1); g/=np.linalg.norm(g,axis=1)[:,None]+1e-9; P=P+g*(.007-S.at(P))[:,None]*.7
        extra_pins=(np.array(ii),P)
    if extra_pins is not None: pins=np.r_[pins,extra_pins[0]]; pt=np.vstack([pt,extra_pins[1]])
    return drv(x,F,S,rl,pins,pt,steps=steps,bend=bend,mu=mu,self_=self_,thick=thick,damp=3.)
MANTO={'sj':dict(
  delante=dict(cur=[(0,[(-.105,-.10,.465),(-.108,-.165,.36),(-.112,-.19,.15)]),(.5,[(-.15,-.08,.475),(-.165,-.165,.36),(-.185,-.20,.12)]),(1,[(-.195,-.03,.475),(-.205,-.14,.37),(-.245,-.17,.10)])],W0=.40,W1=.68,folds=5,amp=.018,zend=lambda s:-.525-.03*np.sin(3.1*s)),
  capa=dict(cur=[(0,[(-.14,-.085,.475),(-.162,-.17,.42),(-.200,-.245,.372),(-.165,-.275,.10)]),(.10,[(-.15,-.07,.485),(-.205,-.185,.41),(-.268,-.235,.355),(-.310,-.265,.10)]),(.24,[(-.155,-.04,.49),(-.27,-.12,.40),(-.345,-.16,.25),(-.355,-.16,.05)]),(.38,[(-.145,.0,.50),(-.26,.03,.42),(-.33,.05,.25),(-.34,.05,.05)]),(.52,[(-.11,.045,.50),(-.20,.13,.38),(-.25,.16,.15)]),(.66,[(-.03,.095,.44),(-.08,.17,.30),(-.10,.20,.08)]),(.79,[(.07,.12,.33),(.05,.18,.20),(.04,.20,.0)]),(.90,[(.15,.08,.235),(.165,.15,.15),(.165,.18,.0)]),(1,[(.105,-.120,.225),(.135,-.165,.13),(.140,-.175,.0)])],W0=1.02,W1=2.35,alf=[(-.195,-.245,.365),(-.215,-.240,.368),(-.240,-.235,.362),(-.262,-.225,.350)],folds=12,amp=.012,zend=lambda s:np.interp(s,[0,.3,.6,.8,.9,1],[-.47,-.47,-.48,-.46,-.40,-.34]))),
 'mag':dict(capa=dict(cur=[(0,[(-.075,-.10,.445),(-.100,-.170,.36),(-.150,-.215,.262),(-.205,-.205,.05)]),(.10,[(-.085,-.09,.455),(-.150,-.160,.38),(-.215,-.195,.262),(-.265,-.19,.05)]),(.22,[(-.095,-.055,.465),(-.19,-.13,.39),(-.312,-.105,.23),(-.325,-.11,.0)]),(.36,[(-.09,.0,.475),(-.22,-.0,.39),(-.34,.0,.22),(-.345,.0,.0)]),(.50,[(-.06,.045,.475),(-.15,.12,.36),(-.22,.145,.10)]),(.62,[(.0,.065,.44),(-.02,.15,.30),(-.03,.18,.0)]),(.74,[(.09,.07,.345),(.11,.16,.21),(.12,.19,.0)]),(.86,[(.205,.06,.305),(.275,.10,.18),(.285,.11,.0)]),(.93,[(.275,.03,.300),(.345,.03,.16),(.35,.03,.0)]),(1,[(.285,-.075,.260),(.325,-.105,.14),(.33,-.11,.0)])],W0=.98,W1=2.25,folds=12,amp=.012,zend=lambda s:np.interp(s,[0,.08,.3,.6,.80,.92,1],[-.35,-.45,-.53,-.59,-.57,-.47,-.42]))) }
def todo(who,save=True):
    D=pickle.load(open(f'cuerpo_{who}.pkl','rb')); S0=cuerpo_sdf(D).fin(1.); ST=torso_sdf(D); R={}
    x,F,L=simblusa(who,D,ST,ST); th,Rr,cc=anillo(ST,CIN[who],.016); R['blusa']=dict(x=x,F=F,L=L); R['cinto']=dict(th=th,R=Rr,c=cc,z=CIN[who]); xf,Ff,g,Uf=simfalda(who,D,ST,ST); R['falda']=dict(x=xf,F=Ff,g=g,u=Uf); print('falda',len(xf))
    S1=cuerpo_sdf(D); S1.surf(x,F,fill=False); S1.surf(xf,Ff,fill=False); 
    zi=lambda z:int((z-S1.o[2])/S1.h)
    for k in range(zi(HEM[who]+.02),zi(CIN[who])+1): S1.occ[:,:,k]=binary_fill_holes(S1.occ[:,:,k])
    S1.fin(1.)
    for q in 'RL': m=simmanga(who,q,D,S1); R['manga'+q]=m; print('manga',q,m['g']); 
    from scipy.spatial import cKDTree
    sb=cuerpo_sdf(D); I=np.argwhere(sb.occ); VV=np.array(D['V']); qi=cKDTree(VV).query(I*sb.h+sb.o+sb.h/2)[1]
    for q in 'RL':
        ar=np.array([(('arm' in b) or 'wrist' in b) and b.endswith(q) for b in D['dom']]); m=SDF(sb.h).surf(R['manga'+q]['x'],R['manga'+q]['F'],fill=False); k=ar[qi]; m.occ[tuple(I[k].T)]=True
        for ax in range(3):
            o=np.moveaxis(m.occ,ax,0); rg=np.where(o.any((1,2)))[0]
            for z in rg: o[z]=binary_fill_holes(o[z])
        S1.occ|=m.occ
    S1.fin(1.)
    for nm,c in MANTO[who].items():
        X,U,Fm=cortina(c['cur'],c['W0'],c['W1'],folds=c['folds'],amp=c['amp'],zend=c['zend']); xm=simcortina(X,U,Fm,S1,alf=c.get('alf'),thick=.0065); R[nm]=dict(x=xm,F=Fm,u=U.reshape(-1,2),g=X.shape[:2],W=(c['W0'],c['W1'])); print(nm,len(xm)); S1.surf(xm,Fm,fill=False); S1.fin(1.)
    pickle.dump(R,open(f'ropa_{who}.pkl','wb')); return R
if __name__=='__main__':
    import time; t=time.time(); todo(sys.argv[1]); print('s',round(time.time()-t))
