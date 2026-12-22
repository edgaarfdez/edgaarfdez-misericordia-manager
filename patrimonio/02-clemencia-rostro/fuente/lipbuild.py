import numpy as np,pickle
from geo import *
import scipy.sparse as sp,pypardiso
from scipy.sparse.csgraph import connected_components as cc
from scipy.interpolate import CubicSpline
d=dict(np.load('fit3.npz'));V,F,UV=d['V'],d['F'],d['UV'];mp0=d['mp'];ou=d['ou'].astype(bool);n0=len(V);L4=pickle.load(open('lip4.pkl','rb'))
def sm(q,k=161): s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];s/=s[-1];return CubicSpline(s,q)(np.linspace(0,1,k))
Uo,Ui,Li,Lo=[sm(L4[k]) for k in('lUo','lUi','lLi','lLo')];C0,C1=Uo[0],Uo[-1];ce=(C0+C1)/2+np.array([0,0,1.2])
border=np.r_[Uo,Lo[::-1][1:-1]]
ang=lambda q:np.arctan2(q[:,2]-ce[2],q[:,0]-ce[0]);rad=lambda q:np.hypot(q[:,2]-ce[2],q[:,0]-ce[0])
pa=ang(border);o=np.argsort(pa);pr=rad(border)[o];pa=pa[o];brr=lambda a:np.interp(a,np.r_[pa-2*np.pi,pa,pa+2*np.pi],np.tile(pr,3))
r=rad(V);a=ang(V);front=V[:,1]<ce[1]+24
rem=front&(r<brr(a)+2.6)&(V[:,1]<ce[1]+15)
rem|=(~ou)&(np.linalg.norm(V-(ce+[0,20,0]),axis=1)<48)&(V[:,2]<ce[2]+16)
F_=F[~rem[F].any(1)];U_=UV[~rem[F].any(1)]
def comp(F_): k,l=cc(sp.coo_matrix((np.ones(3*len(F_)),(np.r_[F_[:,0],F_[:,1],F_[:,2]],np.r_[F_[:,1],F_[:,2],F_[:,3]])),(n0,n0)),False);z=np.bincount(l[F_[:,0]],minlength=k);return l[F_[:,0]]==z.argmax()
m=comp(F_);F_,U_=F_[m],U_[m]
def bnd(F_): e=np.concatenate([F_[:,[i,(i+1)%4]] for i in range(4)]);_,inv,c=np.unique(np.sort(e,1),axis=0,return_inverse=True,return_counts=True);return e[c[inv.ravel()]==1]
near=np.linalg.norm(V-ce,axis=1)<34
for _ in range(15):
    e=bnd(F_);cnt=np.bincount(e.ravel(),minlength=n0);bv=cnt>0;bad=((cnt[F_]>2)&near[F_]).any(1)|((bv[F_].sum(1)>=3)&near[F_].all(1))
    if not bad.any(): break
    F_,U_=F_[~bad],U_[~bad];m=comp(F_);F_,U_=F_[m],U_[m]
nx=dict(bnd(F_).tolist());seen=set();loops=[]
for s in [q for q in nx if near[q]]:
    if s in seen: continue
    L=[s];seen.add(s);x=nx[s]
    while x!=s and x in nx: L.append(x);seen.add(x);x=nx[x]
    loops.append(L)
print('bucles',sorted(map(len,loops)));L=np.array(max(loops,key=len));M=len(L)
fl=F_.ravel();od=np.argsort(fl);uL=U_.reshape(-1,2)[od[np.searchsorted(fl[od],L)]];uc=uL.mean(0)
p=V[L]
# parámetro sobre el borde: ángulo -> (labio, t)
A=ang(p);xb=ce[0]+brr(A)*np.cos(A);zb=ce[2]+brr(A)*np.sin(A);up=np.zeros(M,bool);t=np.zeros(M);k=len(Uo);tt=np.linspace(0,1,k)
for i in range(M):
    du=np.hypot(Uo[:,0]-xb[i],Uo[:,2]-zb[i]);dl=np.hypot(Lo[:,0]-xb[i],Lo[:,2]-zb[i]);up[i]=du.min()<dl.min();t[i]=tt[(du if up[i] else dl).argmin()]
# reparto monótono y suave a lo largo del contorno
from scipy.ndimage import gaussian_filter1d
st=np.nonzero(up&~np.roll(up,1))[0][0];ro=np.roll(np.arange(M),-st);u_=up[ro];ku=u_.sum()
for a_,b_ in((0,ku),(ku,M)):
    q=t[ro[a_:b_]];rev=q[0]>q[-1];q=q[::-1] if rev else q;q=np.maximum.accumulate(q);nq=len(q);un=(np.arange(nq)+.5)/nq;q=.35*q+.65*un;q=gaussian_filter1d(q,3,mode='nearest');q=(q-q[0])/(q[-1]-q[0])*(1-1./nq)+.5/nq;t[ro[a_:b_]]=q[::-1] if rev else q
c=lambda C,t:np.stack([np.interp(t,tt,C[:,i]) for i in range(3)],1)
Bo=np.where(up[:,None],c(Uo,t),c(Lo,t));Bi=np.where(up[:,None],c(Ui,t),c(Li,t))
en=np.sin(np.pi*np.clip(t,0,1))**.55
hh=np.linalg.norm(Bo-Bi,axis=1);out=np.zeros((M,3));out[:,1]=-1;out[:,2]=np.where(up,.12,-.10);out/=np.linalg.norm(out,axis=1)[:,None]
rings=[p];K1=6;K2=12
for i in range(1,K1): w=i/K1;rings.append(p*(1-w)+Bo*w)
for i in range(K2+1):
    s=i/K2;pr_=np.sin(np.pi*s)**.75*(1-.25*(s-.5)) if 0<s<1 else 0
    # labio: vientre saliente, borde interior que gira hacia dentro
    b=np.where(up,.28,.44)*hh*en;q=Bo*(1-s)+Bi*s+out*(b*pr_)[:,None];turn=max(0,(s-.72)/.28)**2;q[:,1]+=turn*1.6*en;rings.append(q)
iB,iI=K1,K1+K2
mc=np.array([ce[0],0,ce[2]-1.0])
for (dy,sc) in((2.0,1.02),(5.5,1.08),(11,1.06),(17,.9),(21,.55),(22.5,.2)):
    q=Bi.copy();cent=np.array([mc[0],0,(Ui[80,2]+Li[80,2])/2]);q[:,0]=cent[0]+(Bi[:,0]-cent[0])*min(1,sc)*(.985 if dy<3 else .93);q[:,2]=cent[2]+(Bi[:,2]-cent[2])*sc+np.where(up,1,-1)*en*min(dy,9)*.22;q[:,1]=Bi[:,1]+1.6*en+dy*(.25+.75*en);rings.append(q)
R_=len(rings);n1=n0+(R_-1)*M;ids=[L]+[n0+i*M+np.arange(M) for i in range(R_-1)]
rad_=np.r_[np.linspace(1,.74,K1+1),np.linspace(.74,.26,K2+1)[1:],np.linspace(.26,.05,R_-1-K1-K2+1)[1:]]
us=[uc+(uL-uc)*q for q in rad_]
VV=np.concatenate([V]+rings[1:]);FF=[F_];UU=[U_];j=np.arange(M);jn=(j+1)%M
for i in range(R_-1): FF.append(np.stack([ids[i][jn],ids[i][j],ids[i+1][j],ids[i+1][jn]],1));UU.append(np.stack([us[i][jn],us[i][j],us[i+1][j],us[i+1][jn]],1))
F2=np.concatenate(FF);U2=np.concatenate(UU);n=len(VV)
E=np.unique(np.sort(np.concatenate([F2[:,[i,(i+1)%4]] for i in range(4)]),1),axis=0);G=sp.coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();dg=np.maximum(np.asarray(G.sum(1)).ravel(),1);Lp=(sp.eye(n)-sp.diags(1/dg)@G).tocsr();L2=(Lp@Lp).tocsr()
def fair(W,z,w): A=L2[z];X=W.copy();X[z]=pypardiso.spsolve((A[:,z]+sp.eye(z.sum())*w).tocsr(),np.asarray(-A[:,~z]@W[~z]+w*W[z]));return X
# labio: alisado ligero longitudinal conservando borde e interior
z=np.zeros(n,bool)
for i in range(iB+1,iI-1): z[ids[i]]=True
X=fair(VV,z,3e-3)
z=np.zeros(n,bool)
for i in range(1,iB): z[ids[i]]=True
for _ in range(10): z=z|(G@z.astype(float)>0)
for i in range(iB,R_): z[ids[i]]=False
# no se tocan nariz ni aletas
nb=Xw[[I['all'],I['alr'],I['nol'],I['nor'],I['sn']]]
from scipy.spatial import cKDTree
z&=~((cKDTree(nb[:4]).query(X)[0]<4.5)&(np.arange(n)<n0));z&=~((np.linalg.norm(X-nb[4],axis=1)<3.2)&(X[:,2]>nb[4][2]+.6));X=fair(X,z,1e-6)
# transición labio-piel: un alisado conjunto muy leve
z2=np.zeros(n,bool)
for i in range(iB-2,iB+3): z2[ids[i]]=True
X=fair(X,z2,1.5e-1)
used=np.zeros(n,bool);used[F2]=True;mp=-np.ones(n,int);mp[used]=np.arange(used.sum());q=lambda k,fill:np.r_[d[k],np.full(n-n0,fill)][used]
mpt=np.where(mp0>=0,mp[np.maximum(mp0,0)],-1)
intr=np.zeros(n,np.float32)
for i in range(iI+1,R_): intr[ids[i]]=1
intr[ids[iI]]=.35
lipm=np.zeros(n,np.float32)
for i in range(iB,iI+1): lipm[ids[i]]=1
o=dict(V=X[used],F=mp[F2],UV=U2,ou=q('ou',True),old=q('old',-2),mp=mpt,el=mp[d['el']],er=mp[d['er']],mF=q('mF',0),br=q('br',0),intr=intr[used],lipm=lipm[used],lring=np.array([mp[i] for i in ids[1:]]));np.savez('fit3.npz.new.npz',**o)
import os;os.replace('fit3.npz.new.npz','fit3b.npz');e=np.load('fit3e.npz');Ve,Fe=e['V'][n0:],e['F'][len(F):]-n0;np.savez('fit3be.npz',V=np.concatenate([o['V'],Ve]),F=np.concatenate([o['F'],Fe+used.sum()]));print('ok',used.sum())
