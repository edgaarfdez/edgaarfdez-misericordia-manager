import sys,time
from geo import *
import scipy.sparse as sp,pypardiso
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
import cv2
o=np.load('old.npz');sel=o['l']==0;V=o['V'][sel]*1000;F=o['F'];ix=-np.ones(len(sel),int);ix[sel]=np.arange(sel.sum());F=ix[F[sel[F[:,0]]]];T=tri(F);n=len(V)
# puntos y curvas de la malla de partida
P=np.c_[(V[:,0]/1000+.085)*5600,(1.565-V[:,2]/1000)*5600,-V[:,1]];ID,Z,BU,BV=raster(P,T,900,1250)
def pick(q,rim=False):
    q=np.atleast_2d(q);out=[]
    for x,y in q:
        r=3 if rim else 0
        while True:
            y0,x0=int(y),int(x);w=ID[y0-r:y0+r+1,x0-r:x0+r+1];
            # evita caer en el interior (boca, cuenca): se toma el píxel más próximo al espectador del entorno
            zz=Z[y0-r:y0+r+1,x0-r:x0+r+1]
            if (w>=0).any() and zz.max()>-1e29: j=np.unravel_index(zz.argmax(),zz.shape);break
            r+=1
        yy,xx=y0-r+j[0],x0-r+j[1];out.append((ID[yy,xx],BU[yy,xx],BV[yy,xx]))
    a=np.array(out);f=T[a[:,0].astype(int)];return f,np.c_[1-a[:,1]-a[:,2],a[:,1],a[:,2]]
def resamp(q,k): q=np.asarray(q,float);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];t=np.linspace(0,s[-1],k);return np.c_[np.interp(t,s,q[:,0]),np.interp(t,s,q[:,1])]
lf={k:pick(np.array(p),k in('ulc','llt','lll','llr','eol','eil','eir','eor','ml','mr')) for k,p in B0P.items()};at=lambda fb,W:(W[fb[0]]*fb[1][...,None]).sum(1)
cf={k:pick(resamp(q,26),k in('eLu','eLl','eRu','eRl','lUi','lLi')) for k,q in B0.items()}
ear=((P[:,0]<92)|(P[:,0]>836))&(P[:,1]>370)&(P[:,1]<705);jw=np.array(JAW,float);face=(P[:,1]<np.interp(P[:,0],jw[:,0],jw[:,1])+2)&~ear;Ts=T[face[T].all(1)];Tn=T[~ear[T].any(1)]
sx=Xw[[I[k] for k in('bir','bor','eor','irr','alr','mr')]].sum(0)-Xw[[I[k] for k in('bil','bol','eol','irl','all','ml')]].sum(0);sx/=np.linalg.norm(sx);sc_=np.mean([(Xw[I[a]]+Xw[I[b]])/2 for a,b in(('bil','bir'),('eol','eor'),('irl','irr'),('all','alr'),('ml','mr'))],0)
print('eje simetría',sx.round(3))
# semejanza
K=list(B0P);A_=np.array([at(lf[k],V)[0] for k in K]);B_=np.array([Xw[I[k]] for k in K]);w=np.array([.3 if k in('ulc','llt','llb','lll','llr') else 1 for k in K])
a0=(A_*w[:,None]).sum(0)/w.sum();b0=(B_*w[:,None]).sum(0)/w.sum();U,s,Vt=np.linalg.svd(((A_-a0)*w[:,None]).T@(B_-b0));R=(Vt.T@np.diag([1,1,np.linalg.det(Vt.T@U.T)])@U.T);k_=(s.sum())/((A_-a0)**2*w[:,None]).sum();print('escala',k_)
V0=(V-a0)@R.T*k_+b0
from scipy.spatial import cKDTree
zj=V0[:,2]*0;
_px,_py=P[:,0],P[:,1];jl=np.interp(_px,jw[:,0],jw[:,1]);wn=np.clip((_py-jl-4)/150,0,1);wn=wn*wn*(3-2*wn);wn[ear]=0;wn[(_py<700)]=0
bk=np.clip((V0[:,1]-V0[:,1].min())/60,0,1);ncx=np.median(V0[wn>.99],0)
V0=V0+np.c_[(ncx[0]-V0[:,0])*.26*wn,(ncx[1]-V0[:,1])*.12*wn,0*wn]
# simetría de la malla base (MakeHuman es simétrica) en su propio marco
pa=[('eol','eor'),('eil','eir'),('all','alr'),('ml','mr')];q=[at(lf[b],V0)[0]-at(lf[a],V0)[0] for a,b in pa];ax=sum(q);ax/=np.linalg.norm(ax);cx=np.mean([(at(lf[b],V0)[0]+at(lf[a],V0)[0])/2 for a,b in pa],0)
for _ in range(6):
    mir=V0-2*((V0-cx)@ax)[:,None]*ax;dd,mi=cKDTree(V0).query(mir);g=dd<np.percentile(dd,80);m_=V0[mi]-V0;a2=(m_*np.sign(m_@ax)[:,None])[g&(np.linalg.norm(m_,axis=1)>5)].sum(0);ax=a2/np.linalg.norm(a2);cx=((V0+V0[mi])/2)[g].mean(0)
print('error simetría base mm',np.median(dd),np.percentile(dd,95));okm=dd<3
M0=(a0,b0,R,k_)
0 and print('jw base', (V0[cf['jw'][0]]*cf['jw'][1][...,None]).sum(1)[::5].round(0).tolist(), [ (v,proj(v,(V0[cf['jw'][0]]*cf['jw'][1][...,None]).sum(1))[0][::8].round(0).tolist()) for v in JW])
r=B_-np.array([at(lf[k],V0)[0] for k in K]);print('residuo inicial mm',np.linalg.norm(r,axis=1).round(1))
Vc=V0+RBFInterpolator(np.array([at(lf[k],V0)[0] for k in K]),r,smoothing=.5,kernel='thin_plate_spline',degree=1)(V0)
# aplanar extrapolación lejana
dist=np.min(np.linalg.norm(V0[:,None,:]-np.array([at(lf[k],V0)[0] for k in K])[None],axis=2),axis=1) if n<1 else None
# laplaciano
E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,3]],F[:,[3,0]]]);E=np.unique(np.sort(E,1),axis=0);el=np.linalg.norm(V0[E[:,0]]-V0[E[:,1]],axis=1)
G=sp.coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();deg=np.asarray(G.sum(1)).ravel();h=np.asarray(sp.coo_matrix((np.r_[el,el],(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).sum(1)).ravel()/deg
Lp=sp.diags(1/h)@(sp.eye(n)-sp.diags(1/deg)@G)   # ~ h·ΔD
fk=np.concatenate([(V0[cf[k][0]]*cf[k][1][...,None]).sum(1) for k in cf]);ds=cKDTree(fk).query(V0)[0];rig=1+40*np.clip((ds-9)/22,0,1)**2
BI=(Lp.T@sp.diags(rig)@Lp).tocsr()
CVp=conv(CV);SIp=conv(SI)
jc=np.load('jaw.npy')[:6];jc=np.r_[[[-50,92,-14]],jc];jm=jc-2*((jc-sc_)@sx)[:,None]*sx;jf,jb=cf.pop('jw')
def close3(q,c):
    a,b=c[:-1],c[1:];ab=b-a;t=np.clip(((q[:,None]-a)*ab).sum(2)/(ab**2).sum(1),0,1);x=a+t[...,None]*ab;d=np.linalg.norm(q[:,None]-x,axis=2);j=d.argmin(1);k=np.arange(len(q));return x[k,j],ab[j]/np.linalg.norm(ab[j],axis=1)[:,None],d[k,j],((j==0)&(t[k,0]==0))|((j==len(a)-1)&(t[k,-1]==1))
dm_,mi_=cKDTree(V0).query(V0-2*((V0-cx)@ax)[:,None]*ax);Ob=obs()
def sil(v,Vc,w=1000,hh=1300):
    p,z,_=proj(v,Vc);NN=normals(Vc,T)@CAM[v][0].T*S;i,zb,u_,v_=raster(np.c_[p,z],Tn,w,hh);zz=np.where(i>=0,zb,-1e4);k3=np.ones((3,3),np.uint8);nz=np.abs(interp(NN,Tn,i,u_,v_)[...,2]);e=(i>=0)&(zz-cv2.erode(zz,k3)>4)&(nz<.45);y,x=np.nonzero(e);f=Tn[i[y,x]];Nn=NN[f].mean(1);Nn=Nn[:,:2]*[1,-1];Nn/=np.linalg.norm(Nn,axis=1)[:,None]+1e-9
    return np.c_[x+.5,y+.5],f,np.c_[1-u_[y,x]-v_[y,x],u_[y,x],v_[y,x]],Nn
def closest(q,poly):
    a,b=poly[:-1],poly[1:];ab=b-a;t=np.clip(((q[:,None]-a)*ab).sum(2)/(ab**2).sum(1),0,1);c=a+t[...,None]*ab;d=np.linalg.norm(q[:,None]-c,axis=2);j=d.argmin(1);k=np.arange(len(q));e=ab[j]/np.linalg.norm(ab[j],axis=1)[:,None];return c[k,j],np.c_[-e[:,1],e[:,0]],((j==0)&(t[k,0]==0))|((j==len(a)-1)&(t[k,-1]==1)),d[k,j]
W_v=dict(A=1,B=1,C=1,D=1,E=.8,G=1,R=.9,H=.8,P5=.4,F=.4)
SIp={'D':SIp['D'][:2]+[SIp['D'][2][:3]],'E':SIp['E'][:3]}
it=0
kf=[k for k in cf if k not in('bL','bR','jw')];fk2=np.concatenate([(V0[cf[k][0]]*cf[k][1][...,None]).sum(1) for k in kf]+[(V0[cf[k][0]]*cf[k][1][...,None]).sum(1)[ (np.arange(26)/25>.45) if k=='bL' else (np.arange(26)/25<.55)] for k in('bL','bR')])
ds2=cKDTree(fk2).query(V0)[0];mF=np.clip((ds2-5)/9,0,1);mF=mF*mF*(3-2*mF)
from matplotlib.path import Path
nz_=Path([(330,330),(500,330),(530,560),(545,740),(545,870),(320,870),(310,740),(330,560)]).contains_points(P[:,:2])&(V0[:,1]<V0[:,1].min()+70);mF[nz_]=np.minimum(mF[nz_],0)
G2=sp.diags(1/deg)@G
for _ in range(12): mF=.5*mF+.5*(G2@mF)
Aarea=h**2
for lam,nit,wsym in ((300,5,.03),(60,4,.03),(10,5,.02),(2,5,.012),(.6,6,.006)):
  for _ in range(nit):
    rows=[];cols=[];vals=[];rhs=[];nr=0;st={}
    def add(v,f,b,tg,nrm,wt):   # nrm None => 2 ecuaciones
        global nr
        Rv,sc,tx,ty,kk=CAM[v];pts=(Vc[f]*b[...,None]).sum(1);p,_,q=proj(v,pts);u_=500/sc*.33  # mm aprox
        J=np.stack([sc*q[:,None]*Rv[0],-sc*q[:,None]*Rv[1]],1)*u_   # (m,2,3)
        # se compensa el término de perspectiva: residuo = tg-p
        r_=(tg-p)*u_
        if nrm is not None: J=(J*nrm[...,None]).sum(1,keepdims=True);r_=(r_*nrm).sum(1,keepdims=True)
        m,e,_=J.shape;wt=np.broadcast_to(wt,(m,))
        for a in range(e):
            for c in range(3):
                for t in range(3): rows.append(np.arange(m)+nr);cols.append(f[:,t]+c*n);vals.append(J[:,a,c]*b[:,t]*wt)
            # rhs sobre desplazamiento total D = V - V0
            cur=(J[:,a]*((Vc-V0)[f]*b[...,None]).sum(1)).sum(1);rhs.append((r_[:,a]+cur)*wt);nr+=m
        return np.abs(r_/u_)
    for v in Ob:
        ks=[k for k in Ob[v] if k in lf and k not in('bor','bol')]
        f=np.concatenate([lf[k][0] for k in ks]);b=np.concatenate([lf[k][1] for k in ks]);e=add(v,f,b,np.array([Ob[v][k] for k in ks]),None,W_v[v]*np.array([.6 if k in('bil','bir','sn','nol','nor') else 1.2 for k in ks]));st.setdefault('puntos',[]).append(e)
    for v in CVp:
        for k,poly in CVp[v].items():
            f,b=cf[k];p,z,_=proj(v,(Vc[f]*b[...,None]).sum(1));c,nn,end,dd=closest(p,poly);ok=~end
            if k in('bL','bR'):
                g_=np.arange(len(f))/(len(f)-1);g_=(g_ if k=='bL' else 1-g_);ok&=(g_>.4)&(g_<.97)
            if (v,k) in FULL:
                m_=len(f);g_=np.arange(m_)/(m_-1);g_=(g_ if k=='bL' else 1-g_);g_=(g_>.4)&(g_<.97);e=add(v,f[g_],b[g_],resamp(poly,m_)[g_],None,W_v[v]*.3);st.setdefault(k,[]).append(e);continue
            if ok.sum()<3: continue
            e=add(v,f[ok],b[ok],c[ok],nn[ok],W_v[v]*.7/(1+(dd[ok]/25)**2));st.setdefault(k[0]+k[-1],[]).append(e)
    for v in SIp:
        q,f,b,Ns=sil(v,Vc)
        for poly in SIp[v]+([np.array(q_,float) for q_ in []]):
            s_=resamp(poly,max(6,int(np.linalg.norm(np.diff(poly,axis=0),axis=1).sum()/12)));tg=np.gradient(s_,axis=0);nn=np.c_[-tg[:,1],tg[:,0]];nn/=np.linalg.norm(nn,axis=1)[:,None]
            if v in 'DE': co=np.abs(nn@Ns.T)
            else: cen=np.median(np.array([Ob[v][k] for k in Ob[v]]),0);nn*=np.sign(((s_-cen)*nn).sum(1))[:,None];co=nn@Ns.T
            dd=np.linalg.norm(q[None]-s_[:,None],axis=2)+90*(1-co);j=dd.argmin(1);dm=np.linalg.norm(q[j]-s_,axis=1);ok=(dd.min(1)<110)&(co[np.arange(len(s_)),j]>.7)
            e=add(v,f[j[ok]],b[j[ok]],s_[ok],nn[ok],W_v[v]*.9/(1+(dm[ok]/45)**2));st.setdefault('silueta '+v,[]).append(e)
    for f,c,wt in ():
        q=(Vc[f]*jb[...,None]).sum(1);x_,tn,dj,en=close3(q,c)
        for e1 in range(3):
            M_=np.eye(3)[e1]-tn[:,e1:e1+1]*tn;w_=wt*(~en)
            for cc in range(3):
                for t in range(3): rows.append(np.arange(len(q))+nr);cols.append(f[:,t]+cc*n);vals.append(M_[:,cc]*jb[:,t]*w_)
            rhs.append((M_*(x_-q+((Vc-V0)[f]*jb[...,None]).sum(1))).sum(1)*w_);nr+=len(q)
        st.setdefault('mandibula',[]).append(dj)
    J=sp.coo_matrix((np.concatenate(vals),(np.concatenate(rows),np.concatenate(cols))),(nr,3*n)).tocsr();b=np.concatenate(rhs)
    Ms=np.eye(3)-2*np.outer(sx,sx);i_=np.nonzero(okm)[0];ws=0*h[i_];Sy=sp.vstack([sp.coo_matrix((ws,(np.arange(len(i_)),i_+c*n)),(len(i_),3*n))-sum(sp.coo_matrix((ws*Ms[c,t],(np.arange(len(i_)),mi[i_]+t*n)),(len(i_),3*n)) for t in range(3)) for c in range(3)]).tocsr()
    tg_=(V0[mi[i_]]@Ms.T+2*(sc_@sx)*sx-V0[i_]);bs=np.concatenate([tg_[:,c]*ws for c in range(3)])
    if lam<0:
        lf_=.7 if lam==-1 else .35;KF=4. if lam==-1 else 2.
        if lam==-1 and 'anc' not in globals():
            anc=Vc.copy();up=np.clip((V0[:,2]-(at(lf['bil'],V0)[0,2]+12))/25,0,1);bkk=np.clip((V0[:,1]-V0[:,1].min()-105)/30,0,1);dn=np.clip((_py-1090)/80,0,1);wa=np.maximum(np.maximum(up,bkk),dn)*mF
            wa_=wa*.004*Aarea+1e-6
        Bs=(Lp.T@sp.diags((1-mF)*lf_)@Lp);Fs=(Lp.T@sp.diags(mF*KF)@Lp).tocsr();rF=np.concatenate([-(Fs@V0[:,c])+wa_*(anc-V0)[:,c] for c in range(3)])
        REG=sp.block_diag([Bs+Fs+sp.diags(wa_)]*3)
    else: REG=sp.block_diag([BI*lam]*3);rF=0
    H=(J.T@J+Sy.T@Sy+REG+sp.eye(3*n)*1e-6).tocsr();D=pypardiso.spsolve(sp.triu(H).tocsr() if False else H,J.T@b+Sy.T@bs+rF)
    Vc=V0+D.reshape(3,n).T;it+=1
  print('lam',lam,{k:round(float(np.median(np.concatenate([x.ravel() for x in q]))),1) for k,q in st.items()},flush=True)
np.savez('fit1.npz',mF=mF,ds2=ds2,P=P,sx=sx,sc=sc_,h=h,ear=ear,V=Vc,F=F,V0=V0,a0=a0,b0=b0,R=R,k=k_)
import pickle;pickle.dump((lf,cf),open('lm_mesh.pkl','wb'))
