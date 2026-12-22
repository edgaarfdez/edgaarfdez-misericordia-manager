import numpy as np,pickle
from geo import *
from scipy.optimize import least_squares
from scipy.spatial import cKDTree
import scipy.sparse as sp,pypardiso
d=dict(np.load('fit3c.npz'));V,F=d['V'],d['F'];T=tri(F);n=len(V);brow=pickle.load(open('brow.pkl','rb'));lf,cf=pickle.load(open('lm_mesh.pkl','rb'));mp=d['mp'];Ey=pickle.load(open('eyes.pkl','rb'));LID=pickle.load(open('lid.pkl','rb'));ou=d['ou'].astype(bool)
sx,sc=np.load('fit1.npz')['sx'],np.load('fit1.npz')['sc']
at=lambda fb,W:(W[mp[fb[0]]]*fb[1][...,None]).sum(1)
E=np.unique(np.sort(np.concatenate([F[:,[i,(i+1)%4]] for i in range(4)]),1),axis=0);G=sp.coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();dg=np.maximum(np.asarray(G.sum(1)).ravel(),1);A1=sp.diags(1/dg)@G;L=(sp.eye(n)-A1).tocsr();L2=(L@L).tocsr()
def fair(W,z,w):
    A=L2[z];X=W.copy();X[z]=pypardiso.spsolve((A[:,z]+sp.eye(z.sum())*w).tocsr(),np.asarray(-A[:,~z]@W[~z]+w*W[z]));return X
def ray(v,p):
    R,s,tx,ty,k=CAM[v];a=(p[0]-tx)/s;b=(ty-p[1])/s;Ri=np.linalg.inv(R);return lambda z:np.c_[a*(1-z*k),b*(1-z*k),z]@Ri.T
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# --- cuello: cilindro elíptico tangente a los bordes vistos, con anchura mínima visible
zs=np.linspace(-1.3,.9,700);NL=[('A',(652,1090)),('A',(652,1190)),('H',(500,1100)),('H',(503,1178)),('C',(487,930)),('C',(487,1110)),('R',(382,1090)),('R',(382,1130))]
IN=[('A',(193,1120)),('A',(197,1190)),('C',(108,850)),('C',(150,960)),('G',(155,1080)),('B',(98,1000)),('B',(95,1120)),('R',(745,1110))]
def g_(x,v,p):
    cx,cy,a,b,lx,ly=x;Q=ray(v,p)(zs);dz=Q[:,2]-(sc[2]-70);return (np.hypot((Q[:,0]-cx-lx*dz)/a,(Q[:,1]-cy-ly*dz)/b).min()-1)*40
fn=lambda x:np.r_[[g_(x,*q) for q in NL],[max(0,g_(x,*q)+1)*1. for q in IN],(x[2]/x[3]-1)*12,(x[4])*40,(x[5]+.15)*40,(x[2]-42)*.35]
q=least_squares(fn,[sc[0]-3,70,42,42,0,-.15]);NK=q.x;print('cuello',NK.round(2),'residuo',q.fun[:16].round(1))
cx,cy,a,b,lx,ly=NK;dz=V[:,2]-(sc[2]-70);c=np.c_[cx+lx*dz,cy+ly*dz];e=V[:,:2]-c;an=np.arctan2(e[:,1]/b,e[:,0]/a);tg=np.c_[c[:,0]+a*np.cos(an),c[:,1]+b*np.sin(an),V[:,2]]
# solo bajo la línea mandíbula-cuello
P=np.load('fit1.npz')['P'];old=d['old'];py=np.where(old>=0,P[np.maximum(old,0),1],0);px=np.where(old>=0,P[np.maximum(old,0),0],0)
jl=np.interp(px,[60,150,250,330,425,520,600,700,800],[740,935,1040,1095,1110,1095,1040,935,740]);w=ss(py-jl,10,120)*(old>=0)*ou
W=V*(1-w[:,None])+tg*w[:,None]
z=(py-jl>-12)&(py-jl<190)&(old>=0)&ou;W=fair(W,z,1.5e-6)
ft=np.r_[LID['eLu'],LID['eLl'],LID['eRu'],LID['eRl'],Xw[[I[q] for q in('all','alr','nol','nor','sn','ml','mr')]],pickle.load(open('lip4.pkl','rb'))['lLo']];z=(old>=0)&ou&(cKDTree(ft).query(V)[0]>17)&(V[:,2]<20)&(V[:,1]<130)&(py<1150)&(np.abs((V-sc)@sx)>24);W=fair(W,z,6e-6)
# entorno de la boca y ojera: sin bultos heredados
L4=pickle.load(open('lip4.pkl','rb'));db=cKDTree(np.r_[L4['lUo'],L4['lLo']]).query(W)[0];nn_=cKDTree(Xw[[I['all'],I['alr'],I['nol'],I['nor'],I['sn']]]).query(W)[0];z=ou&(d['lipm']<.5)&(d['intr']<.05)&(db>1.6)&(db<19)&(nn_>6)&(W[:,1]<45);W=fair(W,z,1.2e-5)
from prof import fitprof,PRO as PROF
u_=np.abs((W-sc)@sx);fa=ou&(W[:,1]<90);rng_=np.random.default_rng(0);C_=lambda m,k:rng_.choice(np.nonzero(m)[0],min(k,int(m.sum())),False)
lipz=d['lipm']>.5;nse=cKDTree(Xw[[I['all'],I['alr'],I['nol'],I['nor']]]).query(W)[0]<9
anch=W[np.unique(np.r_[C_(fa&(W[:,2]>12),220),C_(fa&(u_>40),160),C_(fa&(W[:,2]<-80),80),C_(nse&ou,60),C_(lipz,220)])]
zone=ss(-W[:,2],-6,12)*(1-ss(u_,36,46))*(W[:,1]<85)*(1-ss(-W[:,2],70,84))*(~lipz)*(d['intr']<.01)
bl=lipz|(cKDTree(np.r_[L4['lUo'],L4['lLo']]).query(W)[0]<1.5)
for _ in range(6): zone=np.minimum(zone,.5*zone+.5*(A1@zone))
W,L4=fitprof(W,T,anch,zone,L4,A1,its=26,sx=sx,sc=sc,block=bl);pickle.dump(L4,open('lip4s.pkl','wb'))
z=ou&(~lipz)&(d['intr']<.05)&(zone>.02)&(cKDTree(np.r_[L4['lUo'],L4['lLo']]).query(W)[0]>2.5)&(~nse);W=fair(W,z,5e-5)
# --- filtrum y labio superior: se elimina el pellizco heredado y se modela un surco ancho y suave
sn=Xw[I['sn']];cud=L4['lUo'][10]
sn=W[ou][np.argmin(np.linalg.norm(W[ou]-sn,axis=1))]
N=normals(W,T);ax=cud-sn;Lm=np.linalg.norm(ax);ax/=Lm;t=(W-sn)@ax/Lm;off=((W-sn)-((W-sn)@ax)[:,None]*ax)@sx;env=ss(t,.18,.5)*(1-ss(t,.9,1.15))*(np.linalg.norm(W-(sn+cud)/2,axis=1)<13)*ou*(d['lipm']<.5)
W=W+N*(env*(-.6*np.exp(-(off/1.8)**2)+.45*np.exp(-((np.abs(off)-3.8)/1.4)**2)))[:,None]
# hondura de las narinas
N=normals(W,T)
for kn in('nol',):
    c_=Xw[I[kn]];r=np.linalg.norm(W-c_,axis=1);W=W+np.array([0,.45,.9])*(3.2*np.exp(-(r/2.6)**2)*(old>=0)*(N[:,2]<.2))[:,None]
# --- cejas: arista viva sobre la línea pintada, hueco orbitario debajo
N=normals(W,T);fr=ou&(W[:,1]<W[ou,1].min()+75);D=np.zeros(n)
for k in('bL','bR'):
    c_=brow[k];c_=c_ if np.linalg.norm(c_[0]-sn)<np.linalg.norm(c_[-1]-sn) else c_[::-1]   # de cabeza a cola
    ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c_,axis=0),axis=1))];s_=np.linspace(0,ln[-1],80);C=np.stack([np.interp(s_,ln,c_[:,i]) for i in range(3)],1)
    dd,j=cKDTree(C).query(W);v=W-C[j];tn=np.gradient(C,axis=0)[j];tn/=np.linalg.norm(tn,axis=1)[:,None];up=np.cross(N,tn);up*=np.sign(up[:,2:3]);h=(v*up).sum(1);u=s_[j]/ln[-1];over=np.linalg.norm(v-(v*up).sum(1)[:,None]*up,axis=1)
    amp=(1-ss(u,.35,1.)*.72)*np.exp(-(over/3.)**2)*fr
    D+=amp*(1.15*np.exp(-((h-.8)/1.5)**2)-1.7*np.exp(-((h+4.6)/2.9)**2))
    # cresta vertical desde la cabeza de la ceja hacia la frente (visible en G, A y R)
    H0=C[0];up0=np.array([0,0,1.])+.12*sx*(1 if k=='bR' else -1);up0/=np.linalg.norm(up0);r=W-H0;hh=r@up0;la=r@sx;D+=fr*(1.0*np.exp(-((la)/2.3)**2)*ss(hh,-3,2)*(1-ss(hh,9,22)))
hL,hR=[(lambda c_:c_[0] if np.linalg.norm(c_[0]-sn)<np.linalg.norm(c_[-1]-sn) else c_[-1])(brow[k]) for k in('bL','bR')];m=(hL+hR)/2;r=W-m;hw=abs((hR-hL)@sx)/2
D-=fr*.8*np.exp(-((r@sx)/(hw*.55))**2)*ss(r[:,2],-6,3)*(1-ss(r[:,2],8,20))
for _ in range(3): D=.5*D+.5*(A1@D)
W=W+N*D[:,None]
# --- pliegue del párpado superior
N=normals(W,T);D=np.zeros(n)
for k in('eLc','eRc'):
    if k in cf and (mp[cf[k][0]]>=0).all():
        pass
# surco mentolabial bajo el labio inferior
lo=L4['lLo'];dd,j=cKDTree(lo).query(W);bel=lo[j][:,2]-W[:,2];u=j/20.;D-=ou*(d['lipm']<.5)*.9*np.exp(-((bel-4.6)/2.6)**2)*ss(u,.12,.4)*(1-ss(u,.6,.9))*(W[:,1]<lo[10,1]+22)
D-=ou*(d['lipm']<.5)*.0
for _ in range(4): D=.5*D+.5*(A1@D)
# cerco del ojo: sin zanja bajo el párpado inferior ni en el lagrimal
W=W+N*D[:,None]
# --- ajuste conjunto final de contornos: compensa el encogimiento de los alisados
SIp=conv(SI);nk=(py>np.interp(px,[60,150,250,330,425,520,600,700,800],[740,935,1040,1095,1110,1095,1040,935,740])+25)&(old>=0);Tm=T[~nk[T].any(1)]
LN={'A':SIp['A'],'B':SIp['B'],'C':SIp['C'],'R':SIp['R'],'G':[np.array([q for q in p if q[0]>560 and q[1]<1040]) for p in SIp['G']],'D':PROF['D'],'E':[PROF['E'][1][1:]]};LN={k:[p for p in v if len(p)>1] for k,v in LN.items()}
zone=ss(-W[:,2],-34,6)*(1-ss(W[:,1],110,150))*(1-ss(-W[:,2],95,125))
eyd=cKDTree(np.r_[LID['eLu'],LID['eLl'],LID['eRu'],LID['eRl']]).query(W)[0];zone*=ss(eyd,6,22)
# labios y nariz se mueven solo como bloque suave (sin arrugas): atenuación amplia
lpd=cKDTree(np.r_[L4['lUo'],L4['lLo'],L4['lUi'],L4['lLi']]).query(W)[0];zone*=ss(lpd,-6,18);nsd=cKDTree(Xw[[I['all'],I['alr'],I['nol'],I['nor'],I['sn']]]).query(W)[0];zone*=ss(nsd,-2,16)
zone*=1-(1-ss(np.abs((W-sc)@sx),11,38))*(W[:,1]<80)
for _ in range(30): zone=.5*zone+.5*(A1@zone)
fx=np.unique(np.r_[C_(lipz,80),C_((nsd<9)&ou,40),C_((eyd<12)&ou,40)]);fc=np.nonzero(ou&(zone>.15)&~nk)[0]
from joint import joint
W=W+.8*(joint(W,T,Tm,LN,dict(A=1.2,B=1.1,C=.8,R=1.1,G=1.,D=1.1,E=.7),fx,fc,sx,sc,zone,lam=.06)-W)
# los labios acompañan por continuidad: L4 se reproyecta sobre su propia malla
for s,(a_,b_) in dict(l=('eLu','eLl'),r=('eRu','eRl')).items():
    c0,R,_=Ey[s];cv=np.r_[LID[a_],LID[b_]];m0=cv.mean(0);dl=cKDTree(LID[b_]).query(W)[0];du=cKDTree(LID[a_]).query(W)[0];nw=ou&(W[:,1]<c0[1]+22);z=nw&(dl>2.0)&(dl<19)&(du>dl-.5)&(cKDTree(Xw[[I['all'],I['alr']]]).query(W)[0]>7);W=fair(W,z,8e-6);z=nw&(du>4.2)&(du<11)&(du<dl);W=fair(W,z,2.5e-4);e_=W-c0;r=np.linalg.norm(e_,axis=1);i=ou&(old>=0)&(r<R+.6)&(e_[:,1]<4);W[i]=c0+e_[i]/r[i][:,None]*(R+.6)
# --- volumen y pliegue del párpado superior: superficie casi esférica hasta el pliegue medido (G, A, C, H)
from tex_unproj import unproj
CVq=pickle.load(open('cvp2.pkl','rb'))
for s,ku,kc,vs,ed in(('l','eLu','eLc','GAC',d['el']),('r','eRu','eRc','GHA',d['er'])):
    c0,R,_=Ey[s];lu_=LID[ku][np.argsort(LID[ku][:,0])];cr=[unproj(v,CVq[v][kc],W,T) for v in vs if kc in CVq.get(v,{})]
    x0,x1=lu_[0,0],lu_[-1,0];xg=np.linspace(x0,x1,40);zl_=np.interp(xg,lu_[:,0],lu_[:,2]);u=(xg-x0)/(x1-x0);H_=[]
    for q in cr:
        q=q[np.argsort(q[:,0])];zz=np.interp(xg,q[:,0],q[:,2]);H_.append(np.where((xg>q[0,0])&(xg<q[-1,0]),zz-zl_,np.nan))
    h0=np.nanmedian(H_);top=np.nanmax(np.nanmedian(H_,axis=0));top=float(np.clip(top,6.,9.));hc=top*np.clip(np.sin(np.pi*np.clip(u*.94+.03,0,1)),.05,1)**.42;print(s,'pliegue a mm del borde',round(top,1),'vistas',len(cr))
    X_=W[:,0];zl=np.interp(X_,xg,zl_);hh=np.interp(X_,xg,hc);h=(W[:,2]-zl)/hh;ex=ss(X_,x0-1.5,x0+3)*(1-ss(X_,x1-3,x1+1.5));near_=ou&(W[:,1]<c0[1]+9)&(np.linalg.norm(W-c0,axis=1)<R+14)&(d['intr']<.05)
    e_=W-c0;r=np.linalg.norm(e_,axis=1);rt=R+.6+1.0*np.sin(np.pi/2*np.clip(h/.75,0,1));m=near_*ex*ss(h,.0,.12)*(1-ss(h,.86,1.06));W=W+e_/r[:,None]*((rt-r)*m)[:,None]
    e_=W-c0;r=np.linalg.norm(e_,axis=1);N=normals(W,T);cv_=near_*ex*(np.exp(-((h-1.07)/.10)**2)*1.25-np.exp(-((h-1.42)/.22)**2)*.35);W=W-N*cv_[:,None]
    z=near_&(h>.70)&(h<1.7)&(ex>.02);W=fair(W,z,2.5e-3)
    # anillos del borde siempre por fuera del globo
    M_=len(ed);a_=ed.min()-8*M_;idx=np.arange(a_,ed.max()+1);e_=W[idx]-c0;r=np.linalg.norm(e_,axis=1);p=r<R+.55;W[idx[p]]=c0+e_[p]/r[p][:,None]*(R+.55)
d['V']=W;np.savez('fit4.npz',**d,NK=NK);e=dict(np.load('fit3ce.npz'));e['V'][:n]=W;np.savez('fit4e.npz',**e)

W=d['V'];NV=normals(W,T);rng=np.arange(180)+.5;ph=np.arccos(1-2*rng/180);th=np.pi*(1+5**.5)*rng;num=np.zeros(n);den=np.zeros(n);vv=e['V'];Te=tri(e['F'])
for d_ in np.c_[np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)]:
    x=np.cross(d_,[.1,.2,.97]);x/=np.linalg.norm(x);y=np.cross(d_,x);q=np.c_[vv@x,vv@y,vv@d_];mn=q[:,:2].min(0);q[:,:2]=(q[:,:2]-mn)*3+2;w_,h_=(q[:,:2].max(0)+3).astype(int);i_,zb,_,_=raster(q,Te,int(w_),int(h_));c_=np.clip(NV@d_,0,1);p=q[:n];vis=p[:,2]>zb[np.clip(p[:,1],0,h_-1).astype(int),np.clip(p[:,0],0,w_-1).astype(int)]-.6-.5*(1-c_);num+=c_*vis;den+=c_
ao=num/np.maximum(den,1e-6);ao=.6*ao+.4*(A1@ao);d['ao']=ao;np.savez('fit4.npz',**d,NK=NK);print('AO',np.percentile(ao[ou],[1,10,50]).round(2))
