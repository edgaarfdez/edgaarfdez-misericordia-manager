import numpy as np,cv2
def clean_mask(phi,st,hole=1.5,isl=6.):
    m=(phi>0).astype(np.uint8); n,l,s,_=cv2.connectedComponentsWithStats(m,connectivity=4); small=np.isin(l,1+np.where(s[1:,4]*st*st<isl)[0]); phi=np.where(small,-np.abs(phi)-1e-3,phi)
    m=(phi<=0).astype(np.uint8); n,l,s,_=cv2.connectedComponentsWithStats(m,connectivity=4); small=np.isin(l,1+np.where(s[1:,4]*st*st<hole)[0]); return np.where(small,np.abs(phi)+1e-3,phi)
def relief_mesh(X,Y,h,phi,back,st,R=.8,edge=.35,cellmask=None,phid=None):
    """malla cerrada: frente z=h (canto redondeado), dorso z=back. phi>0 dentro. Marching squares con nodos ajustados."""
    H,W=h.shape; ins=phi>0; insd=ins if phid is None else phid>0; d=cv2.distanceTransform(np.pad(insd,1).astype(np.uint8),cv2.DIST_L2,5)[1:-1,1:-1]*st
    th=h-back; t=np.clip(d/R,0,1); pr=np.sqrt(1-(1-t)**2); mid=back+th*edge; zf=mid+(h-mid)*pr; zb=mid+(back-mid)*pr
    V=[];idn=-np.ones((H,W),int); 
    # triangulos marching squares
    a=ins; c=a[:-1,:-1]*1+a[:-1,1:]*2+a[1:,1:]*4+a[1:,:-1]*8; 
    if cellmask is not None: c=np.where(cellmask[:-1,:-1],c,0)
    # vertices nodos
    idn=np.where(a,np.cumsum(a.ravel()).reshape(H,W)-1,-1); nn=a.sum(); P=np.stack([X[a],Y[a]],1); Zf=zf[a]; Zb=zb[a]
    # cruces horizontales y verticales
    hx=a[:,:-1]!=a[:,1:]; vx=a[:-1]!=a[1:]; idh=np.where(hx,np.cumsum(hx.ravel()).reshape(hx.shape)-1+nn,-1); nh=hx.sum(); idv=np.where(vx,np.cumsum(vx.ravel()).reshape(vx.shape)-1+nn+nh,-1)
    def lerp(p0,p1,A0,A1): t=np.clip(p0/(p0-p1+1e-12),.02,.98); return A0+(A1-A0)*t
    e=lambda A:np.r_[lerp(phi[:,:-1][hx],phi[:,1:][hx],A[:,:-1][hx],A[:,1:][hx]),lerp(phi[:-1][vx],phi[1:][vx],A[:-1][vx],A[1:][vx])]
    # z del borde: valor mid del nodo interior
    def zin(M,m0,m1): return np.where(m0,M[0],M[1])
    zeh=np.where(a[:,:-1],mid[:,:-1],mid[:,1:])[hx]; zev=np.where(a[:-1],mid[:-1],mid[1:])[vx]; ze=np.r_[zeh,zev]
    P=np.r_[P,np.stack([e(X),e(Y)],1)]; nb=len(P)-nn; F=[]
    ys,xs=np.mgrid[0:H-1,0:W-1]
    N=[idn[:-1,:-1],idn[:-1,1:],idn[1:,1:],idn[1:,:-1]]; Ee=[idh[:-1,:],idv[:,1:],idh[1:,:],idv[:,:-1]]  # arriba, der, abajo, izq
    # poligonos por caso (nodos n0..3, aristas e0..3), orden horario en imagen (y abajo) -> CCW con y arriba invertido luego
    T={1:['n0','e0','e3'],2:['n1','e1','e0'],4:['n2','e2','e1'],8:['n3','e3','e2'],3:['n0','n1','e1','e3'],6:['n1','n2','e2','e0'],12:['n2','n3','e3','e1'],9:['n3','n0','e0','e2'],5:['n0','e0','e1','n2','e2','e3'],10:['n1','e1','e2','n3','e3','e0'],7:['n0','n1','n2','e2','e3'],14:['n1','n2','n3','e3','e0'],13:['n2','n3','n0','e0','e1'],11:['n3','n0','n1','e1','e2'],15:['n0','n1','n2','n3']}
    g=lambda k,m:(N if k[0]=='n' else Ee)[int(k[1])][m]
    for k,pl in T.items():
        m=c==k
        if not m.any(): continue
        q=[g(p,m) for p in pl]
        for j in range(1,len(q)-1): F.append(np.stack([q[0],q[j+1],q[j]],1))
    F=np.concatenate(F); nP=len(P); Vf=np.c_[P,np.r_[Zf,ze]]; Vb=np.c_[P[:nn],Zb]
    mp=np.r_[np.arange(nn)+nP,np.arange(nn,nP)]; V=np.r_[Vf,Vb]; F2=mp[F][:,::-1]; Fa=np.r_[F,F2]
    if cellmask is not None:
        u,inv=np.unique(Fa,return_inverse=True); V=V[u]; Fa=inv.reshape(-1,3); 
    return V.astype(np.float32),Fa.astype(np.int32),len(F)
def back_of(h,st,t=1.1,s=2.5):
    e=cv2.erode(h.astype(np.float32),np.ones((int(3/st)|1,)*2)); b=cv2.GaussianBlur(e,(0,0),s/st); return np.minimum(b,h-.5)-t+.5
def simp(V,F,n):
    import fast_simplification as fs
    if len(F)<=n: return V,F
    return fs.simplify(V.astype(np.float32),F.astype(np.int32),target_count=int(n),agg=4)
def save(p,**k): np.savez_compressed('/home/claude/w/parts/'+p,**k)

def liso(phi,st,r=.55,s=.32):
    """abre rebabas < r mm y suaviza el contorno"""
    k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*int(round(r/st))+1,)*2); m=cv2.morphologyEx((phi>0).astype(np.uint8),cv2.MORPH_OPEN,k); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,k); f=cv2.GaussianBlur(m.astype(np.float32),(0,0),s/st)*2-1; return f
