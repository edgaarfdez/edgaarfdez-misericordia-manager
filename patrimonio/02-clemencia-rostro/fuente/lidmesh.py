import numpy as np,pickle
from R import *
from matplotlib.path import Path
import scipy.sparse as sp,pypardiso
d=dict(np.load('fit2.npz'));V,F=d['V'],d['F'];UV=np.load('uv.npz')['UV'];Ey=pickle.load(open('eyes.pkl','rb'));LID=pickle.load(open('lid.pkl','rb'));ou,h=d['ou'],d['h'];lf,cf=pickle.load(open('lm_mesh.pkl','rb'))
n0=len(V);vlab=np.zeros(n0,int);rem=np.zeros(n0,bool)
polys={}
for s,(a,b) in dict(l=('eLu','eLl'),r=('eRu','eRl')).items():
    c,R,_=Ey[s];pl=np.r_[LID[a],LID[b][::-1][1:-1]];ce=pl.mean(0);polys[s]=(pl,ce)
    q=V[:,[0,2]];D=q-ce[[0,2]];r=np.linalg.norm(D,axis=1);ang=np.arctan2(D[:,1],D[:,0]);pa=np.arctan2(pl[:,2]-ce[2],pl[:,0]-ce[0]);pr=np.hypot(pl[:,2]-ce[2],pl[:,0]-ce[0]);o=np.argsort(pa);rr=np.interp(ang,np.r_[pa[o]-2*np.pi,pa[o],pa[o]+2*np.pi],np.tile(pr[o],3))
    front=V[:,1]<c[1]+14
    rem|=front&(r<rr+3.2)&(r<30)
    rem|=(~ou)&(r<30)&(V[:,2]>c[2]-24)&(np.abs(V[:,0]-c[0])<19)&(np.linalg.norm(V-c,axis=1)<34)
keep=~rem[F].any(1)
# mayor componente conexa de lo que queda
from scipy.sparse.csgraph import connected_components as cc
def comp(F_): 
    k,l=cc(sp.coo_matrix((np.ones(3*len(F_)),(np.r_[F_[:,0],F_[:,1],F_[:,2]],np.r_[F_[:,1],F_[:,2],F_[:,3]])),(n0,n0)),False);z=np.bincount(l[F_[:,0]],minlength=k);return l[F_[:,0]]==z.argmax()
idx=np.nonzero(keep)[0];idx=idx[comp(F[idx])]
def bnd(F_):
    e=np.concatenate([F_[:,[i,(i+1)%4]] for i in range(4)]);key=np.sort(e,1);_,inv,c=np.unique(key,axis=0,return_inverse=True,return_counts=True);return e[c[inv.ravel()]==1]
for _ in range(12):   # contorno simple y sin dientes de sierra
    e=bnd(F[idx]);cnt=np.bincount(e.ravel(),minlength=n0);bv=cnt>0
    near=np.zeros(n0,bool)
    for s in 'lr': near|=np.linalg.norm(V-polys[s][1],axis=1)<30
    f=F[idx];bad=((cnt[f]>2)&near[f]).any(1)|(((bv[f]).sum(1)>=3)&near[f].all(1));
    if not bad.any(): break
    idx=idx[~bad];idx=idx[comp(F[idx])]
FF=[F[idx]];UU=[UV[idx]];VV=[V];nv=n0;info={}
e=bnd(F[idx]);nxt={}
for a,b in e: nxt[a]=b
for s,(la,lb) in dict(l=('eLu','eLl'),r=('eRu','eRl')).items():
    c,R,_=Ey[s];pl,ce=polys[s];st=[a for a in nxt if np.linalg.norm(V[a]-ce)<30];loops=[];seen=set()
    for a in st:
        if a in seen: continue
        L=[a];seen.add(a);x=nxt[a]
        while x!=a and x in nxt and len(L)<3000: L.append(x);seen.add(x);x=nxt[x]
        loops.append(L)
    L=max(loops,key=len);print(s,'bucles',[len(x) for x in loops]);M=len(L);L=np.array(L)
    # UV del contorno
    uvl={}
    for f,u in zip(F[idx],UV[idx]):
        pass
    fl=F[idx].ravel();ul=UV[idx].reshape(-1,2);order=np.argsort(fl);pos=np.searchsorted(fl[order],L);uL=ul[order[pos]];uc=uL.mean(0)
    p=V[L];# correspondencia por ángulo, repartida por longitud en la curva
    A=np.unwrap(np.arctan2(p[:,2]-ce[2],(p[:,0]-ce[0])));sg=np.sign(A[-1]-A[0])
    cl=np.r_[pl,pl[:1]];pa=np.unwrap(np.arctan2(cl[:,2]-ce[2],cl[:,0]-ce[0]));sp_=np.sign(pa[-1]-pa[0]);
    if sp_<0: cl=cl[::-1];pa=pa[::-1]
    pa=pa-pa[0];base=np.arctan2(cl[0,2]-ce[2],cl[0,0]-ce[0]);t=np.mod(A-base,2*np.pi)
    A2=np.r_[pa,];inner=np.stack([np.interp(t,A2,cl[:,i]) for i in range(3)],1)
    # suavizar reparto
    for _ in range(30): inner=.5*inner+.25*(np.roll(inner,1,0)+np.roll(inner,-1,0)) if False else inner
    ev=inner-c;inner=c+ev/np.linalg.norm(ev,axis=1)[:,None]*(R+.55)
    K=9;rings=[p]
    for k in range(1,K+1):
        w=k/K;q=p*(1-w)+inner*w;e_=q-c;r_=np.linalg.norm(e_,axis=1);rad=np.maximum(r_,R+.55+(1-w)*.6);rings.append(c+e_/r_[:,None]*rad[:,None])
    rings[-1]=inner
    # canto del párpado y cara interna
    cen=np.array([ce[0],0,ce[2]]);d2=inner-ce;d2[:,1]=0;d2/=np.linalg.norm(d2,axis=1)[:,None]
    def on(q,rad): e_=q-c;return c+e_/np.linalg.norm(e_,axis=1)[:,None]*rad
    edge=[on(inner-d2*.18,R+.42),on(inner-d2*.26,R+.2),on(inner-d2*.2,R+.03),on(inner+d2*.6,R-.05),on(inner+d2*2.5,R-.2)]
    allr=rings[1:]+edge;tot=len(allr);VV.append(np.concatenate(allr));ids=[L]+[nv+i*M+np.arange(M) for i in range(tot)];
    us=[uL]+[uc+(uL-uc)*(1-.93*(i+1)/tot*(1 if i<K else 1)) for i in range(tot)]
    j=np.arange(M);jn=(j+1)%M
    for i in range(tot):
        FF.append(np.stack([ids[i][jn],ids[i][j],ids[i+1][j],ids[i+1][jn]],1));UU.append(np.stack([us[i][jn],us[i][j],us[i+1][j],us[i+1][jn]],1))
    info[s]=dict(edge=ids[K],ring=np.concatenate(ids[1:K]),M=M);nv+=tot*M
V=np.concatenate(VV);F=np.concatenate(FF);U=np.concatenate(UU)
# alisado biarmónico del anillo y 5 mm de piel contigua
n=len(V);E=np.unique(np.sort(np.concatenate([F[:,[i,(i+1)%4]] for i in range(4)]),1),axis=0);G=sp.coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();dg=np.maximum(np.asarray(G.sum(1)).ravel(),1);Lp=(sp.eye(n)-sp.diags(1/dg)@G).tocsr();L2=(Lp@Lp).tocsr()
fr=np.zeros(n,bool)
for s in 'lr': fr[info[s]['ring']]=True
z=fr.copy()
for _ in range(9): z=z|(G@z.astype(float)>0)
for s in 'lr':
    ed=info[s]['edge'];z[ed[0]:ed[0]+6*info[s]['M']]=False
A=L2[z];X=V.copy();X[z]=pypardiso.spsolve((A[:,z]+sp.eye(z.sum())*1e-6).tocsr(),np.asarray(-A[:,~z]@V[~z]+1e-6*V[z]))
for s in 'lr':
    c,R,_=Ey[s];e_=X-c;r=np.linalg.norm(e_,axis=1);i=z&(r<R+.6)&(e_[:,1]<6);X[i]=c+e_[i]/r[i][:,None]*(R+.6)
A_=None
used=np.zeros(n,bool);used[F]=True;mp=-np.ones(n,int);mp[used]=np.arange(used.sum())
q=lambda k,fill=0:np.r_[d[k],np.full(n-n0,fill)][used]
np.savez('fit3.npz',V=X[used],F=mp[F],UV=U,ou=q('ou',True),old=np.r_[np.arange(n0),-np.ones(n-n0,int)][used],mp=mp[:n0],el=mp[info['l']['edge']],er=mp[info['r']['edge']],mF=q('mF'),br=q('br'))
import sys
from eyes_ball import ball
Vs=[X[used]];Fs=[mp[F]];o=used.sum()
for s in 'lr': p,f=ball(*Ey[s]);Vs.append(p);Fs.append(f[:,::-1]+o);o+=len(p)
np.savez('fit3e.npz',V=np.concatenate(Vs),F=np.concatenate(Fs));print('vértices',used.sum(),'caras',len(F))
