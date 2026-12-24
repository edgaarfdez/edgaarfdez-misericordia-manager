import os;os.environ['CAGE']='cage.npz'
import numpy as np,scipy.sparse as sp,pypardiso,sys
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Ro
from scipy.spatial import cKDTree
from subd import cc;import obs;from obs import resamp;from loops import loop
from R import raster,normals,tri
d=np.load('cage.npz');OLD={int(o):i for i,o in enumerate(d['old'])};V0,F=d['V'],d['F'];n=len(V0);S1,Q1,_=cc(F,n);S2,Q2,_=cc(Q1,S1.shape[0]);S=(S2@S1).tocsr();T=tri(Q2);Q=Q2
B=np.array([[1,0,0],[0,0,-1],[0,1,0.]])
def Rc(c): return Ro.from_rotvec(c[:3]).as_matrix()@B
def proj(c,X):
    q=X@Rc(c).T;k=1/(1+q[:,2]*c[6]);return np.c_[c[4]+c[3]*q[:,0]*k,c[5]+c[3]*q[:,1]*k]
def pjac(c,X):   # d(px)/dX  (m,2,3)
    R=Rc(c);q=X@R.T;k=1/(1+q[:,2]*c[6]);J=np.empty((len(X),2,3))
    for a in(0,1): J[:,a]=c[3]*(k[:,None]*R[a]-(q[:,a]*k*k*c[6])[:,None]*R[2])
    return J
# cadenas de rasgo (vértices de la jaula) y su refinado
mir=cKDTree(V0*[-1,1,1]).query(V0)[1]
nb=lambda k,ex:None
def ring(k,side=None):
    from loops import NB
    q=[r for r in NB[k] if abs(V0[r,2]-V0[k,2])<4 and abs(V0[r,0]-V0[k,0])>1.5]
    L,cl=loop(k,min(q,key=lambda r:abs(V0[r,2]-V0[k,2])));assert cl,k;return L
def fine(L,closed=True):  # secuencia de vértices finos a lo largo de una cadena de jaula
    L=list(L)
    for F_,n_ in((F,n),(Q1,S1.shape[0])):
        E=np.sort(np.concatenate([F_[:,[i,(i+1)%4]] for i in range(4)]),1);U=np.unique(E,axis=0);key=U[:,0].astype(np.int64)*10**7+U[:,1];o=[]
        m=len(L)
        for i in range(m if closed else m-1):
            a,b=sorted((L[i],L[(i+1)%m]));j=np.searchsorted(key,a*10**7+b);assert key[j]==a*10**7+b;o+=[L[i],n_+int(j)]
        if not closed:o.append(L[-1])
        L=o
    return np.array(L)
def halves(L):   # anillo -> mitad superior e inferior, de x min a x max
    f=fine(L);X=(S@V0)[f];a,b=X[:,0].argmin(),X[:,0].argmax()
    if a<b: p,q=f[a:b+1],np.r_[f[b:],f[:a+1]][::-1]
    else: p,q=np.r_[f[a:],f[:b+1]],f[b:a+1][::-1]
    X=S@V0;return (p,q) if X[p,2].mean()>X[q,2].mean() else (q,p)
R0_=ring(OLD[0]);R1=ring(OLD[1055]);RC=ring(OLD[151]);RV=ring(OLD[455]);RI=ring(OLD[474])
m_=lambda L:[int(mir[k]) for k in L]
H={'e':halves(R0_),'E':halves(m_(R0_)),'i':halves(R1),'I':halves(m_(R1)),'c':halves(RC),'C':halves(m_(RC)),'v':halves(RV),'m':halves(RI)}
CH={'eLu':H['i'][0],'eRu':H['I'][0],'eLl':H['i'][1],'eRl':H['I'][1],'eLc':H['c'][0],'eRc':H['C'][0],'lUo':H['v'][0],'lLo':H['v'][1],'lUi':H['m'][0],'lLi':H['m'][1]}
X0=S@V0
_fa=[[] for _ in range(n)]
for _i,_f in enumerate(F):
    for _k in _f: _fa[_k].append(_i)
_ad=[set() for _ in range(n)]
for _f in F:
    for _i in range(4): _ad[_f[_i]].add(int(_f[(_i+1)%4]));_ad[_f[(_i+1)%4]].add(int(_f[_i]))
def nlay(c,m):   # capas concéntricas alrededor del fondo de la fosa nasal
    s={c};cur={c};out=[]
    for _ in range(m): nx={int(j) for k in cur for fi in _fa[k] for j in F[fi]}-s;out.append(nx);s|=nx;cur=nx
    return out
def order(L):
    L=set(L);o=[min(L)];
    while len(o)<len(L): o.append(next(j for j in sorted(_ad[o[-1]]) if j in L and j not in o))
    return o
NOS=[nlay(395,4),nlay(int(mir[395]),4)];NRIM=[order(q[2]) for q in NOS]
for _k,_r in zip(('noL','noR'),NRIM): _f=fine(_r);CH[_k]=np.r_[_f,_f[:1]]
alar=[k for k in range(n) if 682<V0[k,2]<695 and V0[k,1]<-138 and abs(V0[k,0])<24]
LM={'eil':H['i'][0][-1],'eol':H['e'][0][0],'eir':H['I'][0][0],'eor':H['E'][0][-1],'ml':H['m'][0][0],'mr':H['m'][0][-1],'cud':OLD[455],'uli':OLD[474],'prn':OLD[297],'sn':OLD[317],'all':min(alar,key=lambda k:V0[k,0]),'alr':max(alar,key=lambda k:V0[k,0])}
f=CH['lUo'];x=X0[f];l=(x[:,0]<-1)&(x[:,0]>-12);r=(x[:,0]>1)&(x[:,0]<12);LM['cpl']=f[l][x[l,2].argmax()];LM['cpr']=f[r][x[r,2].argmax()]
ear=[k for k in range(n) if abs(V0[k,0])>72 and V0[k,1]>-70 and V0[k,2]>660];eL=[k for k in ear if V0[k,0]<0];LM['etl']=max(eL,key=lambda k:V0[k,2]);LM['etr']=int(mir[LM['etl']]);LM['ebr']=int(mir[min(eL,key=lambda k:V0[k,2])])
LM={k:int(v) for k,v in LM.items()}
if __name__=='__main__':
    print({k:(v,X0[v].round(1).tolist()) for k,v in LM.items()});print({k:(len(v),X0[v[0]].round(0).tolist(),X0[v[-1]].round(0).tolist()) for k,v in CH.items()})
    b=np.load('ba2.npz');V=list(b['V']);C={v:b['C'][i].copy() for i,v in enumerate(V)};N=list(b['N']);XB={k:b['X'][i] for i,k in enumerate(N)}
    ks=[k for k in LM if k in XB and k not in('etl','etr','ebr')];A=X0[[LM[k] for k in ks]];Y=np.array([XB[k] for k in ks]);ma,my=A.mean(0),Y.mean(0);U,s,Vt=np.linalg.svd((Y-my).T@(A-ma));Dg=np.diag([1,1,np.linalg.det(U@Vt)]);Rm=U@Dg@Vt;sc=(s*np.diag(Dg)).sum()/((A-ma)**2).sum()

    o=np.load('v4_anterior/fit.npz');O={str(v):c for v,c in zip(o['Vw'],o['C'])};Vo=o['V'];w_=(V0[:,1]<-40)&(V0[:,2]>610)&(V0[:,2]<790)
    A=V0[w_];Y=Vo[w_];ma,my=A.mean(0),Y.mean(0);U,s,Vt=np.linalg.svd((Y-my).T@(A-ma));Dg=np.diag([1,1,np.linalg.det(U@Vt)]);Rm=U@Dg@Vt;sc=(s*np.diag(Dg)).sum()/((A-ma)**2).sum()
    print('giro del plano sagital',Ro.from_matrix(Rm).as_euler('xyz',degrees=True).round(2))
    off=Rm.T@my-ma*sc;V=V0*sc+off;XP=off[0];C={}
    for v in obs.P: c=O[str(v)].copy();c[:3]=Ro.from_matrix(Ro.from_rotvec(c[:3]).as_matrix()@B@Rm@B.T).as_rotvec();C[str(v)]=c
    BR3={k:q@Rm for k,q in np.load('v4_anterior/brow3d.npz').items()}
    M3=np.array([-1.,1,1]);CS=np.array([2*XP,0,0]);WS=float(os.environ.get('WS','.25'));WL=float(os.environ.get('WL','60'))
    if os.path.exists('brow_s.npz'): BR3=dict(np.load('brow_s.npz'))
    if os.path.exists('fit_s.npz') and os.environ.get('CALIENTE'):
        o=np.load('fit_s.npz');V=o['V'];C={str(v):c for v,c in zip(o['Vw'],o['C'])}
    for v in C: C[v][6]=np.clip(C[v][6],.0004,.002)
    W2={'N2':1.6,'N1':1.,'N3':.8}
    # vecindad de la jaula
    e=np.unique(np.sort(np.concatenate([F[:,[i,(i+1)%4]] for i in range(4)]),1),axis=0);G=sp.coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr();L=(sp.identity(n)-sp.diags(1/np.asarray(G.sum(1)).ravel())@G).tocsr();L2=(L@L).tocsr()
    VR=V.copy()
    def contour(c,X,Nm,near=None):
        cen=-Rc(c)[2]/max(c[6],1e-9) if c[6]>1e-7 else -Rc(c)[2]*1e6;vd=X-cen;s_=(Nm*vd).sum(1);p=Q[:,[0,1,2,3]];ed=np.concatenate([np.c_[Q[:,i],Q[:,(i+1)%4]] for i in range(4)]);m=(s_[ed[:,0]]<0)!=(s_[ed[:,1]]<0);ed=ed[m];w=s_[ed[:,0]]/(s_[ed[:,0]]-s_[ed[:,1]]);return ed,w
    def terms(V,it,tot):
        X=S@V;Nm=normals(X,T);I=[];Jx=[];Rr=[];Ww=[];info={}
        def add(idx,w,J,r,wt):  # idx (m,k) finos, w (m,k), J (m,3), r (m,), wt
            I.append((idx,w));Jx.append(J);Rr.append(r);Ww.append(wt)
        for v,c in C.items():
            sc_=c[3];wv=W2.get(v,1.)
            for k,p in obs.P[v].items():
                if k not in LM or (v[0]=='N' and k in('cpl','cpr')): continue
                g=.06 if k=='prn' else .3 if k in('eol','eor') else .5 if k in('all','alr','sn','prn','cud','uli','cpl','cpr') else 1.
                if v=='N2' and k in('sn','mr','alr','eor'): g=.25
                x=X[LM[k]][None];J=pjac(c,x)[0]/sc_;r=(np.array(p)-proj(c,x)[0])/sc_
                for a in(0,1): add(np.array([[LM[k]]]),np.ones((1,1)),J[a][None],r[a:a+1],np.array([1.2*wv*g/max(1,abs(r[a])/2.5)]))
            for k,q in obs.CV.get(v,{}).items():
                if k not in CH: continue
                f=CH[k];P=proj(c,X[f]);q=resamp(q,9);a,b=P[:-1],P[1:];ab=b-a;l2=(ab**2).sum(1)+1e-9;t=np.clip(((q[:,None]-a)*ab).sum(2)/l2,0,1);cp=a+t[...,None]*ab;dd=((q[:,None]-cp)**2).sum(2);j=dd.argmin(1);i=np.arange(len(q));tt=t[i,j];r=(q-cp[i,j])/sc_
                x=X[f[j]]*(1-tt[:,None])+X[f[j+1]]*tt[:,None];J=pjac(c,x)/sc_;nn=np.c_[-ab[j,1],ab[j,0]]/np.sqrt(l2[j])[:,None]
                rn=(r*nn).sum(1);wt=np.full(len(q),.9*wv*(.6 if k in('eLc','eRc','lUo','lLo') else 1.3 if k[:2]=='no' else 1.)/np.sqrt(len(q)/8))/np.maximum(1,np.abs(np.linalg.norm(r,axis=1))/3)
                add(np.c_[f[j],f[j+1]],np.c_[1-tt,tt],np.einsum('ma,mac->mc',nn,J),rn,wt);info.setdefault(k,[]).append(np.abs(rn))
            sil=[(q,1.) for q in obs.SI.get(v,[])]+[(obs.CV[v][k],.6) for k in('nl','nr') if v in obs.CV and k in obs.CV[v]]
            if sil:
                ed,w=contour(c,X,Nm);x=X[ed[:,0]]*(1-w[:,None])+X[ed[:,1]]*w[:,None];P=proj(c,x);Nc=Nm[ed[:,0]]*(1-w[:,None])+Nm[ed[:,1]]*w[:,None];n2=(Nc@Rc(c).T)[:,:2];n2/=np.linalg.norm(n2,axis=1,keepdims=True)+1e-9
                kt=cKDTree(P)
                for q,g in sil:
                    q=resamp(q,11);tg=np.gradient(q,axis=0);tg/=np.linalg.norm(tg,axis=1,keepdims=True);nq=np.c_[-tg[:,1],tg[:,0]];cen=q.mean(0)
                    D,j=kt.query(q,k=60);al=np.abs((n2[j]*nq[:,None]).sum(2));cost=D/sc_+12*(1-al);b=cost.argmin(1);i=np.arange(len(q));jj=j[i,b];r=(q-P[jj])/sc_;ok=(al[i,b]>.6)&(D[i,b]/sc_<(25 if it<tot*.4 else 12))
                    rn=(r*n2[jj]).sum(1);J=pjac(c,x[jj])/sc_;wt=ok*g*wv/np.sqrt(max(len(q),1)/14)/np.maximum(1,np.abs(rn)/4)
                    add(ed[jj],np.c_[1-w[jj],w[jj]],np.einsum('ma,mac->mc',n2[jj],J),rn,wt);info.setdefault('sil_'+v,[]).append(np.abs(rn[ok]))
        if True:
            bz={k:q+[0,2.2,0] for k,q in BR3.items()};l_,r_=bz['l'],bz['r'];g_=np.linspace(0,1,14)[1:-1,None];mid=l_[0]*(1-g_)+r_[0]*g_;mid[:,1]+=3.2*np.sin(np.pi*g_[:,0]);mid[:,2]-=1.5*np.sin(np.pi*g_[:,0]);arco=np.r_[l_[::-4],mid,r_[::4]]
            fren=np.concatenate([arco+[0,.10*h+h*h/150.,h] for h in(9,18,28)])
            bz['f']=np.repeat(fren,2,0)
            for s_ in 'lrf':
                q=bz[s_][::2];u_=np.c_[.9*(q[:,0]-XP)/50*np.abs((q[:,0]-XP)/50),-np.ones(len(q)),np.full(len(q),.12)];u_/=np.linalg.norm(u_,axis=1,keepdims=True);j=[]
                fr_=np.where((Nm[:,1]<.3)&(np.abs(X[:,2]-q[:,2].mean())<45))[0]
                for q0,u0 in zip(q,u_): w0=X[fr_]-q0;pe=w0-(w0@u0)[:,None]*u0;j.append(fr_[np.linalg.norm(pe,axis=1).argmin()])
                j=np.array(j);r=((q-X[j])*u_).sum(1);add(j[:,None],np.ones((len(q),1)),u_,r,np.full(len(q),float(os.environ.get('WB','1.2'))/np.sqrt(5.)*(.3 if s_=='f' else 1.)));info['ceja_'+s_]=[np.abs(r)]
        return X,I,Jx,Rr,Ww,info
    def assemble(I,Jx,Rr,Ww):
        rows=[];cols=[];vals=[];rr=[];o=0
        for (ix,w),J,r,wt in zip(I,Jx,Rr,Ww):
            m,k=ix.shape
            for a in range(k):
                for c in range(3): rows.append(o+np.arange(m));cols.append(ix[:,a]*3+c);vals.append(w[:,a]*J[:,c]*wt)
            rr.append(r*wt);o+=m
        return sp.csr_matrix((np.concatenate(vals),(np.concatenate(rows),np.concatenate(cols))),(o,3*S.shape[0])),np.concatenate(rr)
    S3=sp.kron(S,sp.identity(3)).tocsr();L23=sp.kron(L2,sp.identity(3)).tocsr();L13=sp.kron(L,sp.identity(3)).tocsr();TOT=int(sys.argv[1]) if len(sys.argv)>1 else 60;LBF=float(os.environ.get('LBF','2'))
    Pm=sp.csr_matrix((np.ones(n),(np.arange(n),mir)),(n,n));Dm=(sp.identity(3*n)-sp.kron(Pm,sp.diags(M3))).tocsr();c0_=np.tile(CS,n)   # D(V)=V-espejo(V)
    LDm=(L13@Dm).tocsr();SYM=(WS*Dm.T@Dm+WL*(LDm.T@LDm)).tocsr()
    def refine(V):
        X=S@V;Nm=normals(X,T)
        for v,c in C.items():
            sc0=c[3];pts=[(LM[k],p,(.25 if k in('all','alr','sn','prn','cud','uli') else 1.)) for k,p in obs.P[v].items() if k in LM];pi=np.array([a for a,_,_ in pts]);pp=np.array([b for _,b,_ in pts]);pw=np.array([g for *_,g in pts])
            cur=[(resamp(q,12),CH[k]) for k,q in obs.CV.get(v,{}).items() if k in CH];ed,w=contour(c,X,Nm);xs=X[ed[:,0]]*(1-w[:,None])+X[ed[:,1]]*w[:,None];sl=[resamp(q,14) for q in obs.SI.get(v,[])]
            def f(z):
                cc_=c+z*np.array([.02,.02,.02,.1,10,10,.0002]);r=[((proj(cc_,X[pi])-pp)*pw[:,None]/sc0).ravel()]
                for q,h in cur: D,_=cKDTree(proj(cc_,X[h])).query(q);r.append(D/sc0/np.sqrt(len(q)/6))
                if sl:
                    kt=cKDTree(proj(cc_,xs))
                    for q in sl: D,_=kt.query(q);r.append(np.minimum(D/sc0,8)/np.sqrt(len(q)/10))
                return np.r_[np.concatenate(r),(cc_[6]/.0008-1)*1.5]
            s_=least_squares(f,np.zeros(7),loss='soft_l1',f_scale=1.5,max_nfev=25,bounds=(np.r_[-np.full(6,np.inf),(.00025-c[6])/.0002],np.r_[np.full(6,np.inf),(.0022-c[6])/.0002]));C[v]=c+s_.x*np.array([.02,.02,.02,.1,10,10,.0002])
    for it in range(TOT):
        if it%5==0: refine(V)
        X,I,Jx,Rr,Ww,info=terms(V,it,TOT);A,r=assemble(I,Jx,Rr,Ww);A=(A@S3).tocsr()
        fr=it/TOT;lb=10.*(1-fr)**2+LBF;ls=.02
        M=(A.T@A+lb*L23.T@L23+.15*lb*L13.T@L13+ls*(1-fr)*sp.identity(3*n)+1e-4*sp.identity(3*n)+SYM).tocsr()
        dV=(V-VR).ravel();g=A.T@r-lb*(L23.T@(L23@dV))-.15*lb*(L13.T@(L13@dV))
        dd_=Dm@V.ravel()-c0_;g=g-WS*(Dm.T@dd_)-WL*(LDm.T@(L13@dd_))
        V=V+pypardiso.spsolve(M,g).reshape(-1,3)
        if it in(8,18): VR=V.copy()
        if it%10==9 or it==TOT-1: print(it,'curvas %.2f'%np.median(np.concatenate([x for k,q in info.items() if k[:3]!='sil' for x in q])),{k:round(float(np.median(np.concatenate(q))),2) for k,q in info.items()},flush=True)
    print('asimetría mm p50/p95/max',np.percentile(np.linalg.norm((Dm@V.ravel()-c0_).reshape(-1,3),axis=1)[w_],[50,95,100]).round(2));np.savez('fit_s.npz',XP=XP,brl=BR3['l'],brr=BR3['r'],V=V,C=np.array(list(C.values())),Vw=list(C))
    print({v:Ro.from_rotvec(c[:3]).as_euler('yxz',degrees=True).round(1).tolist()+[round(1/c[6])] for v,c in C.items()})
