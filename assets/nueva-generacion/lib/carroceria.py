# Carrocerías por superficie implícita: perfiles de diseño -> malla limpia, partida en paneles reales.
import numpy as np
from skimage.measure import marching_cubes
from malla import *

class Cuerpo:
    def __init__(s,p):
        s.p=p; s.deck=curva(p['deck']); s.planta=curva(p['planta']); s.lado=curva(p['lado'])
        s.fr=curva(p['frente']); s.re=curva(p['zaga']); s.techo=curva(p['techo']); s.bajo=curva(p['bajo'])
        s.hom=curva(p['hombro']) if 'hombro' in p else None
        s.para=curva(p['parabrisas']) if 'parabrisas' in p else None; s.lun=curva(p['luneta']) if 'luneta' in p else None
        s.rail=curva(p['rail']) if 'rail' in p else None
    def ancho(s,z,y):
        w=s.planta(z)*s.lado(y); p=s.p
        if s.hom is not None:                       # nervio de hombro: arista viva por encima y tensión por debajo
            u=y-s.hom(z); w=w+p.get('nervio',.018)*np.where(u<=0,.6*np.exp(-(np.minimum(u,0)/.06)**2),.6-1.6*paso(0,.065,u))
        if 'faldon' in p: h=p['faldon'](z) if callable(p['faldon']) else p['faldon']; w=w-.022*np.exp(-((y-h)/.05)**2)
        for za in p['ejes']:                        # aletas
            r=np.hypot(z-za,y-p['r']); w=w+p.get('aleta',.02)*np.exp(-(np.maximum(r-p['Ra'],0)/.075)**2)*(y<p['r']+p['Ra']+.2)
        return w
    def d(s,P):
        x,y,z=np.abs(P[...,0]),P[...,1],P[...,2]; p=s.p; w=s.ancho(z,y); w0=p['ancho']/2; u=np.clip(x/w0,0,1.2)
        lat=x-w; fr=z-(p['zf']+s.fr(y)-p['arcof']*u**p.get('expf',2.6)); re=-(z-(p['zr']-s.re(y)+p['arcor']*u**p.get('expr',3.)))
        dk=(y-(s.deck(z)-p.get('coronadeck',.05)*u**2.2))*.9; ba=s.bajo(z)-y
        a=smax(lat,fr*.93,p.get('rcf',.26)); a=smax(a,re*.95,p.get('rcr',.2)); a=smax(a,dk,p.get('rd',.09)); a=smax(a,ba,.05)
        if 'cabina' in p or s.para is not None:
            yb=s.deck(z); yt=s.techo(z); wb=np.minimum(w,s.planta(z)*p.get('wbelt',.96)); wt=s.rail(z)
            t=np.clip((y-p['ybelt'])/(p['ytecho']-p['ybelt']),0,1.3); wc=wb+(wt-wb)*(.82*t+.18*t*np.abs(t))
            c=(x-wc)*.96; c=smax(c,(y-(yt-p.get('coronatecho',.045)*(x/np.maximum(wt,.1))**2))*.98,p.get('rrail',.10))
            c=smax(c,(z-(s.para(y)-p.get('arcop',.16)*(x/w0)**2))*p.get('cosp',.72),p.get('rp',.07)); c=smax(c,(s.lun(y)+p.get('arcol',.08)*(x/w0)**2-z)*p.get('cosl',.9),p.get('rl',.07)); c=smax(c,s.deck(z)-.07-y,.02)
            a=smin(a,c,p.get('union',.05))
        return a
    def grad(s,P,h=2e-3):
        g=np.stack([(s.d(P+e)-s.d(P-e)) for e in np.eye(3)*h],-1)/(2*h); return g
    def normal(s,P): g=s.grad(P); return g/np.maximum(np.linalg.norm(g,axis=-1,keepdims=True),1e-9)
    def pega(s,V,n=4):
        for _ in range(n):
            g=s.grad(V); d=s.d(V); st=(d/np.maximum((g*g).sum(1),.15))[:,None]*g; st=np.clip(st,-.02,.02); ej=V[:,0]==0; st[ej,0]=0; V=V-st
        return V
    def zf(s,x,y): return s._busca(lambda t:np.stack([np.full_like(t,x),np.full_like(t,y),t],-1),np.linspace(s.p['zf']+.2,0,900))
    def zr(s,x,y): return s._busca(lambda t:np.stack([np.full_like(t,x),np.full_like(t,y),t],-1),np.linspace(s.p['zr']-.2,0,900))
    def xl(s,z,y): return s._busca(lambda t:np.stack([t,np.full_like(t,y),np.full_like(t,z)],-1),np.linspace(s.p['ancho']/2+.2,0,900))
    def yt(s,x,z): return s._busca(lambda t:np.stack([np.full_like(t,x),t,np.full_like(t,z)],-1),np.linspace(s.p['ytecho']+.3,.3,900))
    def _busca(s,f,t):
        d=s.d(f(t)); i=np.flatnonzero(d<0); 
        if len(i)==0 or i[0]==0: return float(t[len(t)//2])
        i=i[0]; return float(t[i-1]+(t[i]-t[i-1])*d[i-1]/(d[i-1]-d[i]))
    def malla(s,h=.022):
        p=s.p; W=p['ancho']/2+.06; X=np.arange(-2*h,W+h,h); Y=np.arange(p['ymin']-.06,p['ytecho']+.10,h); Z=np.arange(p['zr']-.12,p['zf']+.12,h)
        G=np.stack(np.meshgrid(X,Y,Z,indexing='ij'),-1); D=s.d(G); V,T,_,_=marching_cubes(D,0,spacing=(h,h,h)); V=V+[X[0],Y[0],Z[0]]
        V=s.pega(V); f=lambda q:q[:,0]; V,T=parte(V,T,f); T=T[V[T][:,:,0].mean(1)>0]; T,V=compacta(T,V); V[np.abs(V[:,0])<6e-4,0]=0
        n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); 
        if (n*s.normal(V[T].mean(1))).sum()<0: T=T[:,::-1]
        return V,T

def etiqueta_simplifica(V,T,L,n,err,ejefijo=False,N=None,peso=.05):
    """Simplifica la malla entera con las fronteras entre etiquetas como costuras comunes."""
    k=L.max()+1; key=T*k+L[:,None]; u,i=np.unique(key,return_inverse=True); T2=i.reshape(-1,3); V2=V[u//k]; lv=(u%k)
    if ejefijo or N is not None:                                     # el plano de simetría no se toca: las dos mitades encajan aunque difieran
        import meshoptimizer as mo, ctypes as ct
        PF=ct.POINTER(ct.c_float); PU=ct.POINTER(ct.c_uint); Z=ct.c_size_t; fn=mo.simplifier.lib.meshopt_simplifyWithAttributes
        fn.argtypes=[PU,PU,Z,PF,Z,Z,PF,Z,PF,Z,ct.POINTER(ct.c_ubyte),Z,ct.c_float,ct.c_uint,PF]; fn.restype=Z
        L_=np.zeros(len(V2),np.uint8); L_[V2[:,0]==0]=int(ejefijo); I=T2.astype(np.uint32).ravel(); D=np.zeros_like(I); e=np.zeros(1,np.float32); X=np.asarray(V2,np.float32); at=np.asarray(N[u//k],np.float32) if N is not None else np.zeros((len(V2),1),np.float32); pw=np.full(at.shape[1],peso if N is not None else 0,np.float32)
        m=mo.simplify_with_attributes(D,I,X,at,pw,vertex_lock=L_,target_index_count=int(n)*3,target_error=float(err),options=mo.SIMPLIFY_ERROR_ABSOLUTE,result_error=e); T3=D[:m].reshape(-1,3).astype(int)
    else: T3=simplifica(V2,T2,n,err)
    return V2,T3,lv[T3[:,0]]
def bordes(T):
    E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); m=E.max()+1; a=E[:,0]*m+E[:,1]; b=E[:,1]*m+E[:,0]; return E[~np.isin(a,b)]
def grosor(V,N,T,g,canto=True):
    """Cara interior a distancia g y canto en el borde."""
    q=np.unique(np.round(V/1e-5).astype(np.int64),axis=0,return_index=True,return_inverse=True); Tq=q[2].ravel()[T]; Vq,Nq=V[q[1]],N[q[1]]; n=len(Vq)
    Vi=Vq-Nq*g; Vi[Vq[:,0]==0,0]=0; Ti=Tq[:,::-1]
    out=[(Vi,-Nq,Ti)]
    if canto:
        B=bordes(Tq); B=B[~((Vq[B[:,0],0]==0)&(Vq[B[:,1],0]==0))]
        if len(B):
            a,b=B.T; m=len(B); X=np.vstack([Vq[a],Vq[b],Vi[a],Vi[b]]); i=np.arange(m); t=np.vstack([np.stack([i,i+2*m,i+m],1),np.stack([i+m,i+2*m,i+3*m],1)]); e=Vq[b]-Vq[a]; nn=np.cross(e,Nq[a]); nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9); out.append((X,np.tile(nn,(4,1)),t))
    return out
