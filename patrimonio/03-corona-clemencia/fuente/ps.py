import ctypes,numpy as np,cv2
from sg import *
_p=ctypes.CDLL('/home/claude/w/libps.so'); fp=ctypes.POINTER(ctypes.c_float); ip=ctypes.POINTER(ctypes.c_int); F=lambda a:a.ctypes.data_as(fp)
# candidatos de pendiente
s=np.sinh(np.linspace(-1.9,1.9,37))/np.sinh(1.9)*2.8; CG=np.stack(np.meshgrid(s,s),-1).reshape(-1,2).astype(np.float32); CG=CG[np.hypot(*CG.T)<2.9]; CG=np.ascontiguousarray(CG)
def nrm(g): n=np.stack([-g[...,0],-g[...,1],np.ones_like(g[...,0])],-1); return n/np.linalg.norm(n,axis=-1,keepdims=True)
NB=72
def rbin(r):  # octaedrica (eje z frente)
    a=np.abs(r).sum(-1); x=r[...,0]/a; y=r[...,1]/a; neg=r[...,2]<0; x2=np.where(neg,(1-np.abs(y))*np.sign(x),x); y2=np.where(neg,(1-np.abs(x))*np.sign(y),y); return (x2*.5+.5)*(NB-1),(y2*.5+.5)*(NB-1)
def lookup(E,r): 
    u,v=rbin(r); sh=u.shape; return cv2.remap(E,u.astype(np.float32).reshape(-1,1),v.astype(np.float32).reshape(-1,1),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).reshape(sh) if u.size<32000 else np.concatenate([lookup(E,q) for q in np.array_split(r.reshape(-1,3),r.size//3//30000+1)]).reshape(sh)
class PS:
    """obs: lista (Q (3x3 local->mundo), I log-lum HxW, w HxW, V HxWx3 dir. vista mundo)"""
    def __init__(s,obs,st): s.obs=obs; s.st=st; s.H,s.W=obs[0][1].shape; s.gain=np.zeros(len(obs)); s.off=np.zeros((s.H,s.W),np.float32); s.E=None
    def envmap(s,g,mask,sm=1.2,it=2,use_off=False):
        n=nrm(g); 
        for _ in range(it):
            A=np.zeros((NB,NB)); Bb=np.zeros((NB,NB))
            for k,(Q,I,w,V) in enumerate(s.obs):
                m=mask&(w>0); nn=n[m]@Q.T; v=V[m]; r=2*(nn*v).sum(1,keepdims=True)*nn-v; u,q=rbin(r); d=I[m]-s.gain[k]-(s.off[m] if use_off else 0); ix=(np.round(q).astype(int),np.round(u).astype(int)); np.add.at(A,ix,d*w[m]); np.add.at(Bb,ix,w[m])
            wA=cv2.GaussianBlur(Bb,(0,0),sm)+1e-3; E=cv2.GaussianBlur(A,(0,0),sm)/wA; wide=cv2.GaussianBlur(A,(0,0),6)/(cv2.GaussianBlur(Bb,(0,0),6)+1e-3); t=wA/(wA+3); s.E=(E*t+wide*(1-t)).astype(np.float32); s.wE=wA
            for k,(Q,I,w,V) in enumerate(s.obs):
                m=mask&(w>0); nn=n[m]@Q.T; v=V[m]; r=2*(nn*v).sum(1,keepdims=True)*nn-v; s.gain[k]=np.median(I[m]-lookup(s.E,r)-(s.off[m] if use_off else 0))
            s.gain-=s.gain.mean()
        return s.E
    def solve(s,g0,mask,lam=.02,shr=.8,tau=.25,tile=24):
        out=g0.copy(); nc=nrm(CG); O=len(s.obs); I=np.stack([o[1]-s.gain[k] for k,o in enumerate(s.obs)],-1).astype(np.float32); w=np.stack([o[2] for o in s.obs],-1).astype(np.float32); cost=np.zeros((s.H,s.W),np.float32)
        for y in range(0,s.H,tile):
            for x in range(0,s.W,tile):
                sl=np.s_[y:y+tile,x:x+tile]; m=mask[sl]
                if not m.any(): continue
                Et=np.empty((O,len(CG)),np.float32); cy,cx=min(y+tile//2,s.H-1),min(x+tile//2,s.W-1)
                R=np.stack([ (lambda nn,v:2*(nn@v)[:,None]*nn-v)(nc@Q.T,V[cy,cx]) for Q,_,_,V in s.obs]); Et[:]=lookup(s.E,R.reshape(-1,3)).reshape(O,-1)
                P=int(m.sum()); b=np.empty(P,np.int32); bc=np.empty(P,np.float32); Ii=np.ascontiguousarray(I[sl][m]); wi=np.ascontiguousarray(w[sl][m]); gg=np.ascontiguousarray(g0[sl][m].astype(np.float32))
                _p.nsearch(F(Ii),F(wi),P,O,F(Et),len(CG),F(gg),F(CG),ctypes.c_float(lam),ctypes.c_float(shr),ctypes.c_float(tau),b.ctypes.data_as(ip),F(bc)); t=out[sl]; t[m]=CG[b]; cost[sl][m]=bc
        return out,cost
def poisson(g,h0,mask,st,lam=.02,it=600,w=None):
    """min |grad h - g|^2 + lam|h-h0|^2  (g en mm/mm, x der, y ARRIBA)"""
    from scipy.sparse import diags,coo_matrix; from scipy.sparse.linalg import cg
    H,W=h0.shape; idx=np.arange(H*W).reshape(H,W); w=np.ones((H,W),np.float32) if w is None else w
    a,b=idx[:,:-1].ravel(),idx[:,1:].ravel(); wx=np.minimum(w[:,:-1],w[:,1:]).ravel(); dx=((g[:,:-1,0]+g[:,1:,0])/2*st).ravel()
    c,d=idx[:-1].ravel(),idx[1:].ravel(); wy=np.minimum(w[:-1],w[1:]).ravel(); dy=(-(g[:-1,:,1]+g[1:,:,1])/2*st).ravel()
    r=np.r_[a,b,c,d]; N=H*W; i=np.r_[a,c]; j=np.r_[b,d]; ww=np.r_[wx,wy]; dd=np.r_[dx,dy]
    A=coo_matrix((np.r_[ww,ww,-ww,-ww],(np.r_[i,j,i,j],np.r_[i,j,j,i])),shape=(N,N)).tocsr(); L=lam*np.where(mask,1,.3).ravel(); A=A+diags(L); rhs=L*h0.ravel()+np.bincount(j,ww*dd,N)-np.bincount(i,ww*dd,N)
    x,_=cg(A,rhs,x0=h0.ravel(),maxiter=it,rtol=1e-6); return x.reshape(H,W).astype(np.float32)
