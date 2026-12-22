import numpy as np,pickle
from geo import *
import scipy.sparse as sp,pypardiso
from scipy.sparse.csgraph import connected_components as cc
d=dict(np.load('fit3b.npz'));V,F,UV=d['V'],d['F'],d['UV'];n0=len(V);ou=d['ou'].astype(bool);T=tri(F);N=normals(V,T)
c=Xw[I['nor']].copy();cl=Xw[I['nol']];al=Xw[I['alr']];sn=Xw[I['sn']]
# plano de la base de la nariz en ese lado
ax_out=np.array([0,-.35,-1.]);ax_out/=np.linalg.norm(ax_out)
r=np.linalg.norm(V-c,axis=1)
rem=(r<5.0)&(N@ax_out>.05)&ou
rem|=(~ou)&(np.linalg.norm(V-(c+[0,4,7]),axis=1)<13)&(V[:,0]>sn[0]+.5)
keep=~rem[F].any(1);F_,U_=F[keep],UV[keep]
def comp(F_): k,l=cc(sp.coo_matrix((np.ones(3*len(F_)),(np.r_[F_[:,0],F_[:,1],F_[:,2]],np.r_[F_[:,1],F_[:,2],F_[:,3]])),(n0,n0)),False);z=np.bincount(l[F_[:,0]],minlength=k);return l[F_[:,0]]==z.argmax()
m=comp(F_);F_,U_=F_[m],U_[m]
def bnd(F_): e=np.concatenate([F_[:,[i,(i+1)%4]] for i in range(4)]);_,inv,ct=np.unique(np.sort(e,1),axis=0,return_inverse=True,return_counts=True);return e[ct[inv.ravel()]==1]
near=r<20
for _ in range(20):
    e=bnd(F_);cnt=np.bincount(e.ravel(),minlength=n0);bv=cnt>0;bad=((cnt[F_]>2)&near[F_]).any(1)|((bv[F_].sum(1)>=3)&near[F_].all(1))
    if not bad.any(): break
    F_,U_=F_[~bad],U_[~bad];m=comp(F_);F_,U_=F_[m],U_[m]
nx=dict(bnd(F_).tolist());seen=set();loops=[]
for s in [q for q in nx if near[q]]:
    if s in seen: continue
    L=[s];seen.add(s);x=nx[s]
    while x!=s and x in nx: L.append(x);seen.add(x);x=nx[x]
    loops.append(L)
print('bucles',sorted(map(len,loops)));L=np.array(max(loops,key=len));M=len(L);fl=F_.ravel();od=np.argsort(fl);uL=U_.reshape(-1,2)[od[np.searchsorted(fl[od],L)]];uc=uL.mean(0);p=V[L]
# base local
e1=np.array([1,0,0.])-ax_out[0]*ax_out;e1/=np.linalg.norm(e1);e2=np.cross(ax_out,e1)
q=np.c_[(p-c)@e1,(p-c)@e2];th=np.unwrap(np.arctan2(q[:,1],q[:,0]));th=np.linspace(th[0],th[0]+np.sign(th[-1]-th[0])*2*np.pi,M,endpoint=False)*.7+th*.3
ph=.5;a_,b_=3.3,2.2   # óvalo de la narina, eje oblicuo hacia la punta (C, R)
E_=lambda sc,dz:c+((a_*sc*np.cos(th-ph))[:,None]*(np.cos(ph)*e1+np.sin(ph)*e2)+(b_*sc*np.sin(th-ph))[:,None]*(-np.sin(ph)*e1+np.cos(ph)*e2))-ax_out*dz
rim=E_(1.12,.2);rings=[p]
for w in(.2,.4,.6,.8): rings.append(p*(1-w)+rim*w+ax_out*.5*np.sin(np.pi*w))
rings.append(rim);iR=5
for sc,dz in((.98,.9),(.95,2.),(.92,3.6),(.8,5.4),(.55,6.8),(.2,7.4)): rings.append(E_(sc,dz)+np.array([0,.25,0])*dz)
R_=len(rings);ids=[L]+[n0+i*M+np.arange(M) for i in range(R_-1)];rad=np.linspace(1,.06,R_);us=[uc+(uL-uc)*k for k in rad]
VV=np.concatenate([V]+rings[1:]);FF=[F_];UU=[U_];j=np.arange(M);jn=(j+1)%M
for i in range(R_-1): FF.append(np.stack([ids[i][jn],ids[i][j],ids[i+1][j],ids[i+1][jn]],1));UU.append(np.stack([us[i][jn],us[i][j],us[i+1][j],us[i+1][jn]],1))
F2=np.concatenate(FF);U2=np.concatenate(UU);n=len(VV)
E=np.unique(np.sort(np.concatenate([F2[:,[i,(i+1)%4]] for i in range(4)]),1),axis=0);G=sp.coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();dg=np.maximum(np.asarray(G.sum(1)).ravel(),1);Lp=(sp.eye(n)-sp.diags(1/dg)@G).tocsr();L2=(Lp@Lp).tocsr()
def fair(W,z,w): A=L2[z];X=W.copy();X[z]=pypardiso.spsolve((A[:,z]+sp.eye(z.sum())*w).tocsr(),np.asarray(-A[:,~z]@W[~z]+w*W[z]));return X
z=np.zeros(n,bool)
for i in range(1,iR): z[ids[i]]=True
ext=(np.arange(n)<n0)&(np.linalg.norm(VV-c,axis=1)<9.5)&(VV[:,2]<al[2]+1.5)&(VV[:,1]<al[1]+3);lp=np.r_[d['lipm'],np.zeros(n-n0)]>.5;z|=ext&~lp;z&=~(np.linalg.norm(VV-al,axis=1)<1.2);X=fair(VV,z,2e-4)
used=np.zeros(n,bool);used[F2]=True;mp=-np.ones(n,int);mp[used]=np.arange(used.sum());K=n-n0
q=lambda k,fill:np.r_[d[k],np.full(K,fill)][used]
nar=np.zeros(n,np.float32)
for i in range(iR+1,R_): nar[ids[i]]=min(1,(i-iR)/2.)
o=dict(V=X[used],F=mp[F2],UV=U2,ou=q('ou',True),old=q('old',-3),mp=np.where(d['mp']>=0,mp[np.maximum(d['mp'],0)],-1),el=mp[d['el']],er=mp[d['er']],mF=q('mF',0),br=q('br',0),intr=q('intr',0),lipm=q('lipm',0),lring=mp[d['lring']],nar=nar[used]);np.savez('fit3c.npz',**o)
e=np.load('fit3be.npz');np.savez('fit3ce.npz',V=np.concatenate([o['V'],e['V'][n0:]]),F=np.concatenate([o['F'],e['F'][len(F):]-n0+used.sum()]));print('ok',used.sum())
