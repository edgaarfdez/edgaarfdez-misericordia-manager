import re
src=open('egg.py').read();exec(src[:src.index("ou=outer(V)")])
import scipy.sparse as sp,pypardiso
n=len(V);E=np.unique(np.sort(np.concatenate([F[:,[i,(i+1)%4]] for i in range(4)]),1),axis=0)
G=sp.coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();deg=np.asarray(G.sum(1)).ravel();L=(sp.eye(n)-sp.diags(1/deg)@G).tocsr()
def dil(m,k=1):
    m=m.copy()
    for _ in range(k): m=m|(G@m.astype(float)>0)
    return m
def hops(m,K):
    h=np.where(m,0,K+1);c=m.copy()
    for i in range(1,K+1): d_=dil(c);h[d_&~c]=i;c=d_
    return h
def solve(V,free,order=2,tgt=None,w=None):
    A=L if order==1 else (L@L)
    A=A[free][:,:];b=-A[:,~free]@V[~free];A=A[:,free]
    if w is not None: A=A+sp.diags(w[free]);b=b+w[free][:,None]*tgt[free]
    o=V.copy();o[free]=pypardiso.spsolve(A.tocsr(),np.asarray(b));return o
at=lambda fb,W:(W[fb[0]]*fb[1][...,None]).sum(1)
ou=outer(V0);inn=~ou&~dil(ear,2)&(V0[:,1]<V0[:,1].min()+95)
print('interior',inn.sum(),'oreja',ear.sum())
W=V.copy()
# 1) orejas -> parche liso (quedan bajo la toca; no documentadas)
e=dil(ear,3);W=solve(W,e,1);e2=dil(e,6);W=solve(W,e2,2)
# 2) arco superciliar de la malla base -> superficie lisa entre pliegue palpebral y frente
def poly(ps): 
    from matplotlib.path import Path; return Path(ps).contains_points(P[:,:2])&ou&(V0[:,1]<V0[:,1].min()+90)
br=poly([(130,120),(330,130),(425,170),(500,130),(720,120),(790,300),(770,395),(690,372),(600,372),(520,395),(478,330),(425,310),(372,330),(330,395),(250,372),(160,372),(80,395),(60,300)])
np.save('br.npy',br)
# 3) óvalo: desplazamiento suave por contornos
SIp=conv(SI);con=[(v,p) for v,po in dict(G=SIp['G']+[np.array(SIX['G'][0],float)],H=SIp['H'],A=SIp['A'],B=SIp['B'],C=SIp['C'],R=SIp['R'],D=[SIp['D'][2][3:]],E=[SIp['E'][3]]).items() for q in po for p in rs(q,18)]
wv=dict(G=1,H=.45,A=1,B=1,C=1,R=.8,D=1,E=.6)
fe=(mF<.02)&ou;rng=np.random.default_rng(0);pk=lambda m,k:rng.choice(np.nonzero(m)[0],min(k,int(m.sum())),False)
i0=pk(fe,420);sk=pk(ou&(V0[:,2]>Xw[I['bil']][2]+45),120);sk=np.r_[sk,pk(ou&(V0[:,1]>V0[:,1].min()+140),120)]
zs=np.linspace(-1.3,.9,700);Wo=W.copy()
face=ou&(V0[:,1]<V0[:,1].min()+130)&~e2&(P[:,1]>250)&(P[:,1]<1080)
neck=(P[:,1]>np.interp(P[:,0],[60,150,250,330,425,520,600,700,800],[760,960,1060,1110,1120,1110,1060,960,760]))
fT=T[(face|(V0[:,2]>Xw[I['bil']][2]))[T].all(1)&~neck[T].any(1)&~e[T].any(1)]
conv_={}
for v,p in con: conv_.setdefault(v,[]).append(p)
def outline(v,W_):
    q,z,_=proj(v,W_);w_,h_=1100,1500;i,zb,u_,v_=raster(np.c_[q,z],fT,w_,h_);return q,i
LAM=[1.]*7+[.8]*5
for it in range(12):
    src_=[];d_=[];s_=[];er={};NV=normals(Wo,T)
    for po_v,po in dict(G=SIp['G']+[np.array(SIX['G'][0],float)],H=SIp['H'],A=SIp['A'],B=SIp['B'],C=SIp['C'],R=SIp['R'],D=[SIp['D'][2][3:]],E=[SIp['E'][3]]).items():
        q,i=outline(po_v,Wo);R,s,tx,ty,k=CAM[po_v];sc_px=np.linalg.norm(R[0])*s
        for pl in po:
            pp=rs(pl,18)
            if len(pp)<2: continue
            tg=np.gradient(pp,axis=0);nn=np.c_[-tg[:,1],tg[:,0]];nn/=np.linalg.norm(nn,axis=1)[:,None]
            cen=np.array([.5*(proj(po_v,Xw[I['sn']][None])[0][0]+proj(po_v,Xw[I['ml']][None])[0][0])])[0]
            if po_v in 'DE': cen=proj(po_v,(V0[ou].mean(0))[None])[0][0]
            nn*=np.sign(((pp-cen)*nn).sum(1))[:,None]
            for p,nr in zip(pp,nn):
                t=np.arange(-70,71);x=np.round(p[0]+nr[0]*t).astype(int);y=np.round(p[1]+nr[1]*t).astype(int);ok=(x>=0)&(y>=0)&(x<1100)&(y<1500);g=np.zeros(len(t),bool);g[ok]=i[y[ok],x[ok]]>=0
                if not g.any(): continue
                j=np.nonzero(g)[0].max()
                if j==len(t)-1: continue
                vv=fT[i[y[j],x[j]]][0];mm=-t[j]/sc_px;er.setdefault(po_v,[]).append(mm)
                dn=R.T@np.array([nr[0],-nr[1],0]);dn/=np.linalg.norm(dn)
                src_.append(Wo[vv]);d_.append(dn*mm*.8);s_.append((3 if wv[po_v]>.5 else 14)*(1+(mm/8)**2))
    if it in(0,3,7,11): print(it,{v:(round(float(np.median(x)),1),round(float(np.percentile(np.abs(x),90)),1)) for v,x in er.items()})
    if it==11: break
    X=np.r_[Wo[i0],Wo[sk],src_];Y=np.r_[np.zeros((len(i0)+len(sk),3)),d_];S_=np.r_[np.full(len(i0),.4),np.full(len(sk),6),s_]
    f=RBFInterpolator(X,Y,kernel='linear',smoothing=S_*.5,degree=0);m=np.clip(mF,0,1)[:,None];dW=f(Wo)
    for _ in range(25): dW=.4*dW+.6*sp.diags(1/deg)@(G@dW)
    Wo=Wo+dW*m
    if it in(3,5,7): # superficie tensa: se elimina toda arruga no medida en mejillas y mandíbula
        fr=ou&(mF>.05)&(V0[:,1]<V0[:,1].min()+150)&(P[:,1]>380)&(P[:,1]<1250);Wo=solve(Wo,fr,2,Wo,np.full(n,2.5e-5))
W=Wo
# relleno del arco superciliar
W1=solve(W,br,2,W,np.full(n,2e-6));W=W1
# 4) interior de boca y cuencas recogido hacia dentro
h=hops(ou,14)
c_m=at(lf['ml'],W)[0]*.5+at(lf['mr'],W)[0]*.5
for nm,cen,back,sh in (('b',c_m,26,.3),('l',(at(lf['eol'],W)[0]+at(lf['eil'],W)[0])/2,19,.35),('r',(at(lf['eor'],W)[0]+at(lf['eir'],W)[0])/2,19,.35)):
    r=np.linalg.norm(V[:,[0,2]]-cen[[0,2]],axis=1);reg=inn&(r<(75 if nm=='b' else 36))
    if nm!='b': reg&=V[:,2]>at(lf['all'],W)[0][2]+12
    if nm=='b': reg&=V[:,2]<at(lf['sn'],W)[0][2]-2
    deep=reg&(h>5);cb=cen+[0,back,0];t=cb+(V-cb)*[sh,sh,sh];W2=W.copy();W2[deep]=t[deep];fr_=reg&~deep;W=solve(W2,fr_,1);print(nm,reg.sum(),deep.sum())
np.savez('fit.npz',V=W,F=F,mF=mF,P=P,ear=ear,sx=sx,sc=sc,ou=ou,inn=inn,h=h,br=br)
