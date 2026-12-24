# subdivisión Catmull-Clark como matriz dispersa
import numpy as np,scipy.sparse as sp
def cc(F,n):
    m=len(F);E=np.sort(np.concatenate([F[:,[i,(i+1)%4]] for i in range(4)]),1);U,inv=np.unique(E,axis=0,return_inverse=True);inv=inv.ravel();ne=len(U);ef=np.bincount(inv,minlength=ne)
    fi=np.tile(np.arange(m),4);FP=sp.csr_matrix((np.full(4*m,.25),(np.repeat(np.arange(m),4),F.ravel())),(m,n))
    EF=sp.csr_matrix((np.ones(4*m),(inv,fi)),(ne,m));mid=sp.csr_matrix((np.full(2*ne,.5),(np.repeat(np.arange(ne),2),U.ravel())),(ne,n))
    inn=ef==2;EP=sp.diags(inn*.5)@mid+sp.diags(inn*.25)@(EF@FP)+sp.diags((~inn)*1.)@mid
    val=np.bincount(U.ravel(),minlength=n).astype(float);VE=sp.csr_matrix((np.ones(2*ne),(U.ravel(),np.repeat(np.arange(ne),2))),(n,ne));VF=sp.csr_matrix((np.ones(4*m),(F.ravel(),np.repeat(np.arange(m),4))),(n,m));nf=np.maximum(np.asarray(VF.sum(1)).ravel(),1);v=np.maximum(val,1)
    bnd=np.zeros(n,bool);bnd[U[~inn].ravel()]=True
    I=sp.diags(np.where(bnd,0,(v-3)/v))+sp.diags(np.where(bnd,0,2/v))@sp.diags(1/v)@VE@mid+sp.diags(np.where(bnd,0,1/v))@sp.diags(1/nf)@VF@FP
    BE=VE@sp.diags((~inn)*1.)@mid;nb=np.maximum(np.asarray((VE@sp.diags((~inn)*1.)).sum(1)).ravel(),1);B=sp.diags(np.where(bnd,.5,0))@sp.identity(n)+sp.diags(np.where(bnd,.5,0))@sp.diags(1/nb)@BE
    S=sp.vstack([I+B,EP,FP]).tocsr();e=inv.reshape(4,m).T+n;c=np.arange(m)+n+ne
    Q=np.concatenate([np.stack([F[:,i],e[:,i],c,e[:,(i+3)%4]],1) for i in range(4)]);return S,Q,U
def uvq(FT):   # las UV se subdividen linealmente por esquina
    m=len(FT);mid=(FT+np.roll(FT,-1,1))/2;c=FT.mean(1);return np.concatenate([np.stack([FT[:,i],mid[:,i],c,mid[:,(i+3)%4]],1) for i in range(4)])
