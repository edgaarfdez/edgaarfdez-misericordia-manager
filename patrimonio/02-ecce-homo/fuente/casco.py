from cam import *
from scipy.sparse import coo_matrix,vstack,diags
from scipy.sparse.linalg import spsolve
c=np.array([0,-1.25,.45]); NA,NE=180,110   # azimut (0=frente, + = izq. figura), elevación
az=np.linspace(-np.pi,np.pi,NA,endpoint=False); el=np.linspace(-np.pi/2*.98,np.pi/2*.98,NE)
def dirs(a,e): return np.stack([np.sin(a)*np.cos(e),np.cos(a)*np.cos(e),np.sin(e)],-1)
def idx(d): a=np.arctan2(d[...,0],d[...,1]); e=np.arcsin(np.clip(d[...,2],-1,1)); return ((a+np.pi)/(2*np.pi)*NA)%NA,np.clip((e-el[0])/(el[1]-el[0]),0,NE-1.001)
def filas(d):
    i,j=idx(d); i0=np.floor(i).astype(int);j0=np.floor(j).astype(int);fi,fj=i-i0,j-j0;n=len(d); rr=np.tile(np.arange(n),4); cc=np.concatenate([j0*NA+i0%NA,j0*NA+(i0+1)%NA,(j0+1)*NA+i0%NA,(j0+1)*NA+(i0+1)%NA]); w=np.concatenate([(1-fi)*(1-fj),fi*(1-fj),(1-fi)*fj,fi*fj]); return coo_matrix((w,(rr,cc)),(n,NA*NE)).tocsr()
S668=(np.array([(72,500),(72,420),(85,340),(110,270),(150,190),(210,130),(270,80),(330,65),(390,75),(440,80),(500,82),(560,120),(620,140),(670,175),(700,215),(730,280)])*2/1.4+[1350,1550])
S619=np.array([(855,860),(860,820),(885,785),(935,715),(955,640),(985,575),(1060,527),(1120,515),(1180,513),(1240,516),(1300,530),(1360,575),(1400,625),(1425,685),(1455,755),(1477,800),(1472,850)])*4608/2212
def dens(P,k=10):
    P=np.array(P,float); return np.vstack([P[i]+(P[i+1]-P[i])*t for i in range(len(P)-1) for t in np.linspace(0,1,k,endpoint=False)])
def ajusta(V,lam=6.):
    d=V-c; r_=np.linalg.norm(d,axis=1); d=d/r_[:,None]; ang=np.arctan2(d[:,0],d[:,1])
    pelo=(V[:,2]>1.0)&(V[:,1]>-2.)|((V[:,2]>.35)&(np.abs(V[:,0])>1.05))|((np.abs(V[:,0])>1.35)&(V[:,2]>-.2)&(V[:,1]<-.9)); pelo&=(V[:,2]<2.0)&(r_<2.6); A1=filas(d[pelo]); b1=r_[pelo]; w1=np.sqrt(400/max(1,pelo.sum()))*3
    I=np.arange(NA*NE).reshape(NE,NA); R=[];C=[];W=[];n=0
    for j in range(NE):
        cs=max(np.cos(el[j]),.05); a=I[j]; lft=np.roll(a,1);rgt=np.roll(a,-1); up=I[min(j+1,NE-1)];dn=I[max(j-1,0)]; wa=min(1/cs**1,4); k=np.arange(n,n+NA); n+=NA
        for q,w in((a,-2*wa-2),(lft,wa),(rgt,wa),(up,1),(dn,1)): R.append(k);C.append(q);W.append(np.full(NA,w))
    Lp=coo_matrix((np.concatenate(W),(np.concatenate(R),np.concatenate(C))),(n,NA*NE)).tocsr(); r=np.full(NA*NE,1.75)
    # simetría débil respecto al plano medio
    sym=coo_matrix((np.r_[np.ones(NA*NE),-np.ones(NA*NE)],(np.r_[np.arange(NA*NE),np.arange(NA*NE)],np.r_[I.ravel(),I[:,(-np.arange(NA))%NA].ravel()])),(NA*NE,NA*NE)).tocsr()
    for it in range(12):
        Ds=[];bs=[]
        for k,Sx in(('P1130668',S668),('P1130619',S619)):
            o,dr=rayo(k,dens(Sx)); t0=(c-o)@dr.T; t=t0[:,None]+np.linspace(-2.2,2.2,241)[None]; P=o+dr[:,None]*t[...,None]-c; q=np.linalg.norm(P,axis=-1); rd=(filas((P/q[...,None]).reshape(-1,3))@r).reshape(q.shape); m=(q/rd).argmin(1); i=np.arange(len(m)); Ds.append(P[i,m]/q[i,m][:,None]); bs.append(q[i,m])
        A2=filas(np.vstack(Ds)); b2=np.concatenate(bs); A=vstack([A1*w1,A2*3.,Lp*lam,sym*.25]).tocsr(); b=np.r_[b1*w1,b2*3.,np.zeros(Lp.shape[0]+NA*NE)]; r=spsolve((A.T@A).tocsc(),A.T@b)
    print('error silueta',np.abs(A2@r-b2).mean().round(3),'medidos',np.abs(A1@r-b1).mean().round(3)); return r
def malla(r):
    a,e=np.meshgrid(az,el); V=c+dirs(a,e).reshape(-1,3)*r[:,None]; I=np.arange(NA*NE).reshape(NE,NA); a,b_,cc,d=I[:-1],np.roll(I,-1,1)[:-1],np.roll(I,-1,1)[1:],I[1:]; F=np.vstack([np.stack([a,b_,cc],-1).reshape(-1,3),np.stack([a,cc,d],-1).reshape(-1,3)]); return V,F
if __name__=='__main__':
    from sup import ver
    d=np.load('mvs/s1.npz'); r=ajusta(d['V']); np.save('mvs/casco.npy',r); V,F=malla(r); ver(np.vstack([d['V'],V]),np.vstack([d['F'],F+len(d['V'])]),'/home/claude/ref/k.jpg',az=((0,0),(60,0),(-60,0),(90,0),(-90,0),(180,0)))
    print(V[:, 1].min(),V[:,2].max(),np.abs(V[:,0]).max())
