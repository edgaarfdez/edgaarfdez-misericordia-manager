from cams import *
from sg import *
from ps import *
from ps import _p
import itertools,time
lum=lambda o:o[...,2].astype(np.float32)*.5+o[...,1].astype(np.float32)*.5
def linlog(o): return np.log((lum(o)/255)**2.2+.004).astype(np.float32)
def feat(o,s=2.,hi=4.6): return np.clip(cv2.GaussianBlur(np.log(lum(o)+12),(0,0),s),3.,hi)
def fillm(h):
    m=np.isfinite(h).astype(np.float32); a=np.nan_to_num(h).astype(np.float32); out=a.copy()
    for s in(4,10,25,60):
        w=cv2.GaussianBlur(m,(0,0),s); v=cv2.GaussianBlur(a*m,(0,0),s)/np.maximum(w,1e-6); f=(m==0)&(w>.05); a=np.where(f,v,a).astype(np.float32); m=np.where(f,1,m).astype(np.float32)
    return a
class Inst:
    """plano: o,t,b,n ; o geom=callable(X,Y)->P0,T,B,N"""
    def __init__(s,o=None,t=None,b=None,n=None,geom=None,name=''):
        s.name=name
        if geom is None:
            o,t,b,n=[np.asarray(v,np.float32) for v in(o,t,b,n)]
            geom=lambda X,Y:(o+X[...,None]*t+Y[...,None]*b,np.broadcast_to(t,X.shape+(3,)),np.broadcast_to(b,X.shape+(3,)),np.broadcast_to(n,X.shape+(3,)))
        s.geom=geom; s.p=np.zeros(3); s.q=np.zeros(3); s.D=None
class Patch:
    def __init__(s,insts,x0,x1,y0,y1,st):
        s.st=st; s.I=insts; xs=np.arange(x0,x1,st,np.float32); ys=np.arange(y1,y0,-st,np.float32); s.X,s.Y=np.meshgrid(xs,ys); s.H,s.W=s.X.shape; s.hb=np.zeros_like(s.X); s.E=None; s.cx,s.cy=(x0+x1)/2,(y0+y1)/2; s.occ=None
    def frame(s,i):
        a=np.radians(i.p[2]); dx,dy=s.X-s.cx,s.Y-s.cy; X=s.cx+dx*np.cos(a)-dy*np.sin(a)+i.p[0]; Y=s.cy+dx*np.sin(a)+dy*np.cos(a)+i.p[1]
        if i.D is not None: X=X+i.D[...,0]; Y=Y+i.D[...,1]
        P0,T,B_,N=i.geom(X.astype(np.float32),Y.astype(np.float32)); return P0,(T*np.cos(a)+B_*np.sin(a)),(B_*np.cos(a)-T*np.sin(a)),N
    def pos(s,i,z=0,fr=None):
        P0,T,B_,N=fr or s.frame(i); h=s.hb+i.q[0]+i.q[1]*(s.X-s.cx)+i.q[2]*(s.Y-s.cy)+z; return (P0+h[...,None]*N).astype(np.float32)
    def views(s,i,cand,minc=.6,inside=.95):
        P0,T,B_,N=s.frame(i); c=np.s_[::max(1,s.H//12),::max(1,s.W//12)]; Pn=(P0+s.hb[...,None]*N)[c]; o=[]
        for v in cand:
            cm=cam(v); u,w,z=proj(cm,Pn.astype(np.float32)); d=cm['C']-Pn; dist=np.linalg.norm(d,axis=-1); cs=((d/dist[...,None])*N[c]).sum(-1)
            if (((u>3)&(u<cm['w']-3)&(w>3)&(w<cm['h']-3)).mean()>inside) and np.median(cs)>minc: o.append((v,np.median(cs),(d/dist[...,None])[d.shape[0]//2,d.shape[1]//2],np.median(dist)))
        return o
    def mvs(s,cand,zs,win=9,ang=(4,26),npair=26,keep=.5,minc=.6,inside=.95,trim=.3,P=(.06,.5),every=False):
        V=[]; g=lambda x:cv2.boxFilter(x,-1,(win,win)); s.sc=[]
        for i in s.I:
            vs=s.views(i,cand,minc,inside); prs=[(a,b) for a,b in itertools.combinations(vs,2) if ang[0]<np.degrees(np.arccos(np.clip(a[2]@b[2],-1,1)))<ang[1]]
            prs=sorted(prs,key=lambda p:-(p[0][1]+p[1][1]))[:npair]
            if len(prs)<3: print(i.name,'sin pares',len(vs)); V.append(None); continue
            use=sorted({x[0] for p in prs for x in p}); S=np.empty((len(zs),s.H,s.W),np.float32); fr=s.frame(i)
            for k,z in enumerate(zs):
                G=s.pos(i,z,fr); L={}
                for v in use:
                    l=np.log(lum(sample(v,G))+10); m=g(l); L[v]=(l,m,np.sqrt(np.maximum(g(l*l)-m*m,1e-5))+.05)
                C=np.stack([(g(L[a[0]][0]*L[b[0]][0])-L[a[0]][1]*L[b[0]][1])/(L[a[0]][2]*L[b[0]][2]) for a,b in prs]); n=int(len(prs)*(1-keep)); C.partition(n,0); S[k]=C[n:].mean(0)
            V.append(S.astype(np.float16))
        ok=[v for v in V if v is not None]; A=np.stack(ok).astype(np.float32); A.sort(0); S=A[int(len(ok)*trim):].mean(0); k,cf=sgm(S,*P); s.V=V; s.zs=zs; dz=zs[1]-zs[0]; return s.hb+zs[0]+k*dz,cf
    def tilt(s,h,mask,bs=None,rng=2.4):
        dz=s.zs[1]-s.zs[0]; k=(h-s.hb-s.zs[0])/dz; ds=np.arange(-rng,rng+.01,dz); bh=max(s.H//5,40); bw=max(s.W//3,40)
        for i,V in zip(s.I,s.V):
            if V is None: continue
            blk=[]
            for y in range(0,s.H-bh//2,bh):
                for x in range(0,s.W-bw//2,bw):
                    sl=np.s_[y:y+bh,x:x+bw]; m=mask[sl]
                    if m.sum()<.12*m.size: continue
                    sc=[np.take_along_axis(V[:,sl[0],sl[1]].astype(np.float32),np.clip(np.round(k[sl]+d/dz).astype(int),0,len(s.zs)-1)[None],0)[0][m].mean() for d in ds]; j=int(np.argmax(sc)); blk.append((s.X[sl][m].mean()-s.cx,s.Y[sl][m].mean()-s.cy,ds[j],max(sc)))
            b=np.array(blk)
            if len(b)<3: continue
            w0=np.clip(b[:,3]-.3,0,1)+1e-3; w=w0; A=np.c_[np.ones(len(b)),b[:,0],b[:,1]]
            for _ in range(8):
                Aw=np.r_[A*w[:,None],np.diag([.02,2,2])*1.]; q=np.linalg.lstsq(Aw,np.r_[b[:,2]*w,0,0,0],rcond=None)[0]; w=w0/(1+((A@q-b[:,2])/.5)**2)
            i.q=i.q+q
    def rect(s,i,views): 
        G=s.pos(i); return np.mean([sample(v,G).astype(np.float32) for v in views],0)
    def disp(s,fv,it=2,bs=130,r=8,ft=feat,mirror=False,minc=.6):
        fr=max(2,1)
        for t in range(it):
            Fm=np.array([ft(s.rect(i,fv(i))) for i in s.I]); T=np.median(Fm,0); T=(T+T[:,::-1])/2 if mirror else T; mv=[]
            for i,Fi in zip(s.I,Fm):
                gy=np.arange(0,max(1,s.H-bs+1),bs//2); gx=np.arange(0,max(1,s.W-bs+1),bs//2); U=np.zeros((len(gy),len(gx),3),np.float32)
                for a,y in enumerate(gy):
                    for b,x in enumerate(gx):
                        tt=T[y:y+bs,x:x+bs]
                        if tt.std()<.1: continue
                        y0,y1,x0,x1=max(0,y-r),min(s.H,y+bs+r),max(0,x-r),min(s.W,x+bs+r); M=cv2.matchTemplate(Fi[y0:y1,x0:x1],tt,cv2.TM_CCOEFF_NORMED); _,mx,_,(px,py)=cv2.minMaxLoc(M)
                        if mx>minc: U[a,b]=((x0+px-x)*s.st,-(y0+py-y)*s.st,(mx-minc+.05)**2*tt.std())
                w=U[...,2]; f=lambda c:cv2.GaussianBlur(U[...,c]*w,(0,0),.8)/np.maximum(cv2.GaussianBlur(w,(0,0),.8),1e-5); d=np.stack([cv2.resize(f(0),(s.W,s.H),interpolation=cv2.INTER_LINEAR),cv2.resize(f(1),(s.W,s.H),interpolation=cv2.INTER_LINEAR)],2)
                i.D=d if i.D is None else i.D+d; mv.append(np.abs(d).mean())
        return np.mean(mv)
    def obs(s,cand,minc=.6,inside=.9,mask=None,occ=None):
        O=[]
        for i in s.I:
            fr=s.frame(i); G=s.pos(i,0,fr); Q=np.stack(fr[1:],-1).astype(np.float32)
            for v,_,_,_ in s.views(i,cand,minc,inside):
                c=cam(v); u,w,_=proj(c,G); ins=((u>4)&(u<c['w']-4)&(w>4)&(w<c['h']-4)).astype(np.float32)
                if occ is not None: ins=ins*occ(v,G)
                d=c['C']-G; d/=np.linalg.norm(d,axis=2,keepdims=True); O.append((Q,linlog(sample(v,G)),ins,d.astype(np.float32),v,i.name))
        return O
class PSG(PS):  # Q por pixel
    def refl(s,n,Q,V): nn=np.einsum('...ij,...j->...i',Q,n); return 2*(nn*V).sum(-1,keepdims=True)*nn-V
    def fitgain(s,g,mask):
        n=nrm(g)
        for k,o in enumerate(s.obs):
            m=mask&(o[2]>0)
            if m.sum()>50: s.gain[k]=np.median((o[1][m]-lookup(s.E,s.refl(n[m],o[0][m],o[3][m]))))
    def envmap(s,g,mask,sm=1.,it=2,keepmean=True):
        n=nrm(g)
        for _ in range(it):
            A=np.zeros((NB,NB)); Bb=np.zeros((NB,NB))
            for k,o in enumerate(s.obs):
                m=mask&(o[2]>0); r=s.refl(n[m],o[0][m],o[3][m]); u,q=rbin(r); ix=(np.round(q).astype(int),np.round(u).astype(int)); np.add.at(A,ix,(o[1][m]-s.gain[k])*o[2][m]); np.add.at(Bb,ix,o[2][m])
            wA=cv2.GaussianBlur(Bb,(0,0),sm)+1e-3; E=cv2.GaussianBlur(A,(0,0),sm)/wA; wide=cv2.GaussianBlur(A,(0,0),6)/(cv2.GaussianBlur(Bb,(0,0),6)+1e-3); t=wA/(wA+3); s.E=(E*t+wide*(1-t)).astype(np.float32); s.wE=wA; s.fitgain(g,mask)
            if keepmean: s.gain-=s.gain.mean()
        return s.E
    def solve(s,g0,mask,lam=.02,shr=.8,tau=.25,tile=24):
        out=g0.copy(); nc=nrm(CG); O=len(s.obs); I=np.stack([o[1]-s.gain[k] for k,o in enumerate(s.obs)],-1).astype(np.float32); w=np.stack([o[2] for o in s.obs],-1).astype(np.float32); cost=np.zeros((s.H,s.W),np.float32)
        lam=np.broadcast_to(np.float32(lam),mask.shape)
        for y in range(0,s.H,tile):
            for x in range(0,s.W,tile):
                sl=np.s_[y:y+tile,x:x+tile]; m=mask[sl]
                if not m.any(): continue
                cy,cx=min(y+tile//2,s.H-1),min(x+tile//2,s.W-1); R=[]
                for o in s.obs: nn=nc@o[0][cy,cx].T; v=o[3][cy,cx]; R.append(2*(nn@v)[:,None]*nn-v)
                Et=np.ascontiguousarray(lookup(s.E,np.stack(R).reshape(-1,3)).reshape(O,-1).astype(np.float32)); P=int(m.sum()); b=np.empty(P,np.int32); bc=np.empty(P,np.float32); Ii=np.ascontiguousarray(I[sl][m]); wi=np.ascontiguousarray(w[sl][m]); gg=np.ascontiguousarray(g0[sl][m].astype(np.float32))
                _p.nsearch(F(Ii),F(wi),P,O,F(Et),len(CG),F(gg),F(CG),ctypes.c_float(float(lam[sl][m].mean())),ctypes.c_float(shr),ctypes.c_float(tau),b.ctypes.data_as(ip),F(bc)); t=out[sl]; t[m]=CG[b]; cost[sl][m]=bc
        return out,cost
def grad(h,st): gy,gx=np.gradient(h,st); return np.stack([gx,-gy],-1).astype(np.float32)
def medg(g,k=5): return np.stack([cv2.medianBlur(g[...,0].copy(),k),cv2.medianBlur(g[...,1].copy(),k)],-1)
def psrun(P,cand,mask,goldm,hs,E=None,iters=5,minc=.6,occ=None,mirror=False,lams=(.05,.03,.02,.02),reg=3,inside=.9,verbose=True,shr=.8):
    O=P.obs(cand,minc,inside,occ=occ); 
    if mirror: O=O+[(np.stack([-o[0][:,::-1,:,0],o[0][:,::-1,:,1],o[0][:,::-1,:,2]],-1),o[1][:,::-1],o[2][:,::-1],o[3][:,::-1],o[4],o[5]) for o in O]
    p=PSG(O,P.st); gm=grad(hs,P.st); g=gm.copy(); fixed=E is not None
    if fixed: p.E=E; p.fitgain(cv2.GaussianBlur(gm,(0,0),1),goldm)
    for it in range(iters):
        if not fixed: p.envmap(g,goldm)
        elif it: p.fitgain(g,goldm)
        g,c=p.solve(gm,mask,lam=lams[min(it,len(lams)-1)],shr=shr)
        if mirror: gf=np.stack([-g[:,::-1,0],g[:,::-1,1]],-1); 
    for it in range(reg):
        gp=medg(g,3 if it==reg-1 else 5); g,c=p.solve(gp,mask,lam=.12,shr=shr)
    p.g=g; p.c=c
    if verbose: print('  obs',len(O),'coste %.3f'%c[mask].mean())
    return p
gg=lambda x:cv2.cvtColor(x,cv2.COLOR_GRAY2BGR)
nimg=lambda g:((nrm(g)*.5+.5)*255).astype(np.uint8)[...,::-1]
vis=lambda h,a,b:cv2.applyColorMap(((h-a)/(b-a)*255).clip(0,255).astype(np.uint8),cv2.COLORMAP_TURBO)
def predref(P,p,mask,fv,bs=64,r=5,minc=.3,sig=1.0,mirrored=False):
    """re-registra cada copia contra su imagen predicha (normales+luz)"""
    n=nrm(medg(p.g,3)); mv=[]
    for i in P.I:
        num=0;den=0;nu2=0
        for k,o in enumerate(p.obs[:len(p.obs)//(2 if mirrored else 1)]):
            if o[5]!=i.name or o[4] not in fv: continue
            pr=lookup(p.E,p.refl(n,o[0],o[3])); num=num+pr; nu2=nu2+np.clip(o[1]-p.gain[k],-4.5,1.5); den+=1
        if den==0: continue
        T=np.where(mask,num/den,-4.5).astype(np.float32); Fi=np.where(cv2.dilate(mask.astype(np.uint8),np.ones((2*r+1,2*r+1)))>0,nu2/den,-4.5).astype(np.float32); T=cv2.GaussianBlur(T,(0,0),sig); Fi=cv2.GaussianBlur(Fi,(0,0),sig)
        gy=np.arange(0,max(1,P.H-bs+1),bs//2); gx=np.arange(0,max(1,P.W-bs+1),bs//2); U=np.zeros((len(gy),len(gx),3),np.float32)
        for a,y in enumerate(gy):
            for b,x in enumerate(gx):
                if mask[y:y+bs,x:x+bs].mean()<.25: continue
                tt=T[y:y+bs,x:x+bs]; y0,y1,x0,x1=max(0,y-r),min(P.H,y+bs+r),max(0,x-r),min(P.W,x+bs+r); M=cv2.matchTemplate(Fi[y0:y1,x0:x1],tt,cv2.TM_CCOEFF_NORMED); _,mx,_,(px,py)=cv2.minMaxLoc(M)
                if mx>minc: U[a,b]=((x0+px-x)*P.st,-(y0+py-y)*P.st,(mx-minc+.02)**2)
        w=U[...,2]; f=lambda c:cv2.GaussianBlur(cv2.medianBlur(U[...,c].copy(),3)*w,(0,0),.7)/np.maximum(cv2.GaussianBlur(w,(0,0),.7),1e-5); d=np.stack([cv2.resize(f(0),(P.W,P.H)),cv2.resize(f(1),(P.W,P.H))],2)
        i.D=d if i.D is None else i.D+d; mv.append(np.abs(d).mean())
    return float(np.mean(mv)) if mv else 0
