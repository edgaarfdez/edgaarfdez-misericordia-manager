import sys;from bake import *
TS=int(os.environ.get('TS','2048'))
K=TS/2048;PX=5.6*K;G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
PT,cov=tobake(X,TS);ys,xs=np.where(cov);P3=PT[ys,xs].astype(float);N3_=tobake(N,TS)[0][ys,xs];r=dict(np.load('texraw.npz'))
if TS!=2048:
    _c0=tobake(X,2048)[1];_y,_x=np.where(_c0)
    from scipy.ndimage import distance_transform_edt as _edt
    _j=_edt(~_c0,return_distances=False,return_indices=True)
    def _up(a):
        t=a.ndim>1;im_=np.zeros((2048,2048)+a.shape[1:],np.float32);im_[_y,_x]=a;im_=im_[_j[0],_j[1]];return cv2.resize(im_,(TS,TS),interpolation=cv2.INTER_LINEAR)[ys,xs]
    r={'hp':_up(r['hp']),'ch':_up(r['ch']),'wa':_up(r['wa']),'Yd':np.stack([_up(q) for q in r['Yd']]),'W':np.stack([_up(q) for q in r['W']])}
def img(v): o=np.zeros((TS,TS)+v.shape[1:],np.float32);o[ys,xs]=v;return o
lip=np.load('lipmask.npy');LIP=tobake(lip[:,None],TS)[0][...,0];LIP=np.clip((G(LIP,.75*PX)-.2)/.6,0,1)
wa=r['wa'];W=r['W'];Yd=r['Yd'];VS=['L6','L4','L5','A','C','R']
# mechones de la peluca (solo en C): cede ante las demás vistas en la mejilla
ot=np.delete(W,4,0).sum(0);W=W.copy();W[4]*=np.where(ot>.15,.12,1.)
def cons(L,W,s,it=6):
    m=(L*W).sum(0)/(W.sum(0)+1e-6)
    for _ in range(it): w2=W/(1+((L-m)/s)**2);m=(L*w2).sum(0)/(w2.sum(0)+1e-6)
    return m
hp=img(cons(Yd,W,.10));ch=img(r['ch']);wi=img(np.clip(r['wa']/.2,0,1))
def dens(f): t=np.linspace(0,len(f)-1,len(f)*14);i=np.minimum(t.astype(int),len(f)-2);u=(t-i)[:,None];return X[f[i]]*(1-u)+X[f[i+1]]*u
def ed(k): return cKDTree(np.concatenate([dens(f) for f in k])).query(P3)[0]
KU=img(np.minimum(ed([H['i'][0]]),ed([H['I'][0]])));KL=img(np.minimum(ed([H['i'][1]]),ed([H['I'][1]])));KE=np.minimum(KU,KL);KE[~cov]=99;up=KU<KL
KM=img(ed([H['m'][0],H['m'][1]]));KM[~cov]=99
# (banda antigua, sustituida abajo) cejas: banda alrededor del trazo medido en el atlas (coords. sobre 1200)
s=TS/1200;bz=np.zeros((TS,TS),np.uint8)
for p,wd in(([(447,481),(400,487),(355,502),(318,525),(292,548),(270,578)],30),([(568,474),(640,482),(700,490),(745,506),(775,532),(790,556)],30)): cv2.polylines(bz,[(np.array(p)*s).astype(np.int32)],False,255,int(wd*s),cv2.LINE_AA)
bz=G(bz.astype(np.float32)/255,1.0*PX)
skin=np.clip(hp,-.10,.05)*.45
lefts=P3[:,0]<2
def pri(o): 
    b_=np.zeros(len(P3));t=np.zeros(len(P3))
    for k in o: w_=np.clip(r['W'][k]/.25,0,1)*(1-t);b_+=w_*Yd[k];t+=w_
    return b_/np.maximum(t,.3)
bq=img(np.clip(np.where(lefts,pri((3,4,0)),pri((5,3,4,2))),-2,.2))
brow=np.minimum(G(bq,.18*PX)+.10,0)*1.35
# cejas: eje y grosor medidos en el atlas, trazo continuo con pelo pintado
from scipy.interpolate import splprep,splev
def trazo(pl,anc,seed):
    pl=np.array(pl,float)*TS/1200;t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pl,axis=0),axis=1))];n_=140;q=np.linspace(0,t[-1],n_);P=np.c_[np.interp(q,t,pl[:,0]),np.interp(q,t,pl[:,1])];tg=np.gradient(P,axis=0);tg/=np.linalg.norm(tg,axis=1,keepdims=True);nr=np.c_[-tg[:,1],tg[:,0]];o_=np.linspace(-1.5*PX,1.5*PX,61);dk=np.zeros((n_,61))
    for i in range(n_): p=P[i]+nr[i]*o_[:,None];dk[i]=np.maximum(-samp_(brow,p)-.12,0)
    m=dk.sum(1);ce=(dk*o_).sum(1)/(m+1e-6);w_=np.clip(m/np.median(m[m>0]),0,1.5);s_=q/q[-1];cf=np.polyfit(s_,ce,5,w=w_+.02);P=P+nr*np.clip(np.polyval(np.polyfit(s_,ce,2,w=w_+.05),s_),-1.*PX,1.*PX)[:,None];print('ceja: grosor medido mm',np.round((dk>.35).sum(1)[::20]*(o_[1]-o_[0])/PX,1))
    r=np.random.default_rng(seed);K8=4;im=np.zeros((TS,TS),np.float32);W_=np.interp(s_,[0,.06,.25,.6,1],anc)*PX/2
    op_=np.interp(s_ if AN[0]>1 else 1-s_,[0,.10,.3,.75,1],[.25,.5,.72,.72,.5])
    for i in range(2200):
        k=r.integers(0,n_-6);u=r.normal(0,.5);u=np.clip(u,-1,1);p=P[k]+nr[k]*W_[k]*u;l=r.uniform(1.0,2.1)*PX;an=r.normal(0,.13)-u*.10;d_=tg[k]*np.cos(an)+nr[k]*np.sin(an);e=p+d_*l*np.where(True,1,1);ly=np.zeros(1);cv2.line(im,tuple(np.round(p*8).astype(int)),tuple(np.round(e*8).astype(int)),float(r.uniform(.4,.95)*min(op_[k]*1.5,1)),1,cv2.LINE_AA,3)
    so=np.zeros((TS,TS),np.float32);ip=s_ if AN[0]>1 else 1-s_;op=np.interp(ip,[0,.10,.3,.75,1],[.30,.55,.72,.72,.5])
    for k in range(0,n_): cv2.circle(so,tuple(np.round(P[k]*8).astype(int)),int(max(W_[k]*.70,1)*8),float(op[k]),-1,cv2.LINE_AA,3)
    return np.clip(G(im,.10*PX)*.65+G(so,.55*PX)*.72,0,1.15)
from photo_util import samp as samp_
UVn=np.zeros((len(X),2));UVn[TC]=CU;b3=np.load('brow3d.npz')
AN=[3.6,3.9,2.9,1.8,.7] if abs(b3['l'][0,0])<abs(b3['l'][-1,0]) else [.7,1.5,2.2,2.9,2.4]
def cuv(P):   # curva 3D de la ceja -> polilínea en el atlas (coords. sobre 1200)
    d_,i_=cKDTree(X).query(P,k=4);w_=1/(d_+.2);u_=(UVn[i_]*w_[...,None]).sum(1)/w_.sum(1)[:,None];u_=u_*[1200,-1200]+[0,1200];k_=np.ones(9)/9;p_=np.pad(u_,((4,4),(0,0)),mode='reflect',reflect_type='odd');return np.c_[np.convolve(p_[:,0],k_,'valid'),np.convolve(p_[:,1],k_,'valid')][::4]
tz=np.maximum(trazo(cuv(b3['l']),AN,5),trazo(cuv(b3['r']),AN,6))
bz=np.clip(tz*1.6,0,1);brow=-2.9*tz
low=np.clip((5.5-KE)/2.5,0,1)*(~up);lid=np.clip((9-KE)/3,0,1)*up
Yf=skin*(1-bz)+np.clip(brow,-2.2,0)
eyel=np.clip(np.minimum(hp,0)*.6,-.8,0);Yf=Yf*(1-low)+eyel*low*1.
Yf=Yf*(1-lid)+np.clip(hp,-.1,.03)*.3*lid
line=np.exp(-(KU/1.15)**2)*up*2.2+np.exp(-(KL/.8)**2)*(~up)*1.0;KU2=np.clip(1.6-KU,0,1);Yf-=line     # línea de pestañas superior y borde pintado inferior
# interior de las fosas nasales: pardo muy oscuro
# sombra pintada de los párpados (malva-parda) e interior enrojecido del borde
Cb=np.array([.16,.20])*tz[...,None]
sh_=np.exp(-(np.maximum(KL-.5,0)/3.6)**2)*(~up)*.95+np.exp(-(np.maximum(KU-.5,0)/6.5)**2)*up*.30;
vs_=np.zeros((TS,TS),np.float32)
for a_ in(-1,1): vs_=np.maximum(vs_,np.exp(-((PT[...,0]-a_*24)/11)**2-((PT[...,2]-51)/7)**2))
vs_*=(PT[...,1]<30)*(KE>4);Yf-=sh_*cov+.42*vs_;EYR=sh_*cov*.8+.35*vs_
nm=np.zeros(n);[nm.__setitem__(list(q),1.) for sd in NOS for q in sd[:2]];nm[[395,int(mir[395])]]=1;NM=tobake((S@nm)[:,None],TS)[0][...,0];Yf-=np.clip(NM*1.5,0,1)*2.2
# pestañas inferiores pintadas (visibles en C)
UVv=np.zeros((len(X),2));UVv[TC]=CU;pl_=np.zeros((TS,TS),np.float32);rg=np.random.default_rng(9)
for kk,ku in (('i','i'),('I','I')):
    lo_=UVv[H[kk][1]]*[TS,-TS]+[0,TS];ct=(UVv[H[kk][0]]*[TS,-TS]+[0,TS]).mean(0);t_=np.linspace(0,1,len(lo_));tg_=np.gradient(lo_,axis=0);nn_=np.c_[-tg_[:,1],tg_[:,0]];nn_/=np.linalg.norm(nn_,axis=1,keepdims=True)+1e-9;nn_*=np.sign(((lo_-ct)*nn_).sum(1))[:,None]
    for u in np.linspace(.1,.93,58):
        q=np.array([np.interp(u,t_,lo_[:,k]) for k in(0,1)]);nv=np.array([np.interp(u,t_,nn_[:,k]) for k in(0,1)]);tv=np.array([np.interp(u,t_,tg_[:,k]) for k in(0,1)]);tv/=np.linalg.norm(tv);e=q+(nv+tv*((u-.5)*.9+rg.normal(0,.12)))*PX*rg.uniform(1.6,2.9);cv2.line(pl_,tuple(np.round((q+nv*.5*PX)*8).astype(int)),tuple(np.round(e*8).astype(int)),float(rg.uniform(.6,1)),1,cv2.LINE_AA,3)
Yf-=G(pl_,.10*PX)*1.0
# veladura parda en los hundidos (cuencas, pliegues, comisuras, bajo el labio): concavidad multiescala
import scipy.sparse as _s
_e=np.unique(np.sort(np.concatenate([Q[:,[i,(i+1)%4]] for i in range(4)]),1),axis=0);_g=_s.coo_matrix((np.ones(2*len(_e)),(np.r_[_e[:,0],_e[:,1]],np.r_[_e[:,1],_e[:,0]])),(len(X),)*2).tocsr();_g=_s.diags(1/np.asarray(_g.sum(1)).ravel())@_g
_y=X.copy();cc_=np.zeros(len(X))
for it_ in range(1,401):
    _y=_g@_y
    if it_ in(40,150,400): q_=((_y-X)*N).sum(1);q_=q_/np.percentile(np.abs(q_[X[:,1]<20]),95);cc_+=np.clip(q_,0,1.5)/3
PAT=np.clip(tobake(cc_[:,None],TS)[0][...,0],0,1.2);PAT=G(PAT,1.2*PX)*(1-LIP*.6)*cov;Yf-=.62*PAT
IM_=np.clip(tobake(np.load('final.npz')['IN'][:,None].astype(float),TS)[0][...,0],0,1)*cov;Yf-=1.25*IM_
# reguero pintado de la lágrima izquierda (medido en L6)
q6=proj(C['L6'],P3);ln=np.array([(681,452),(680,520),(677,600),(673,680),(669,742)],float);sg=np.concatenate([np.linspace(a,b,60) for a,b in zip(ln[:-1],ln[1:])]);dl=cKDTree(sg).query(q6)[0]/C['L6'][3]
fr=(P3[:,0]>15)&(N3_[:,1]<0);Yf-=img(np.exp(-(dl/.22)**2)*.20*fr)
# croma
c2=ch.copy();wl=wi*(1-LIP)*np.clip((KE-1.5)/3,0,1)*(1-bz*.9);sm=2.6*PX;cl=G(c2*wl[...,None],sm)/(G(wl,sm)[...,None]+.02);sk=np.clip(cl*[1.6,.7],[-.015,-.03],[.13,.04])*np.clip(G(wi,2*PX),0,1)[...,None]
# mejillas: componente ancha reforzada en lo medido
v=(r['wa']>.3)&(LIP[ys,xs]>.95);lc=np.median(r['ch'][v],0);print('labio: croma',lc.round(3),'Y',np.median(img(cons(Yd,W,.1))[ys,xs][v]).round(3))
lpd=np.clip(hp,-.25,.12)*.5;Yl=np.where(KU*0+PT[...,2]>(X[H['m'][0]][:,2].mean()+X[H['m'][1]][:,2].mean())/2,-.60,-.50)+lpd*.6-.55*np.exp(-(KM/.8)**2)*(KM<5)
Yf=Yf*(1-LIP)+Yl*LIP;lcC=np.array([lc[0]*1.35,-.04]);Cf=sk*(1-LIP[...,None])+(lcC+np.clip(cl,-.05,.05)*.3)*LIP[...,None]
Cf+=np.array([.13,.10])*np.clip(-Yf,0,1.6)[...,None]*(1-LIP[...,None])     # el trazo oscuro es tierra tostada, no negro
Cf+=Cb;Cf+=np.array([.30,.08])*IM_[...,None];Cf+=np.array([.20,.10])*PAT[...,None];Cf+=np.array([.22,.10])*EYR[...,None]
base=((np.array([211,169,141])/255)**2.2)       # medido en C (flash), encaje como blanco
lR,lG,lB=np.log(base);g=Yf-Cf[...,0]*.21+Cf[...,1]*.07;o=np.dstack([lR+g+Cf[...,0],lG+g,lB+g-Cf[...,1]])
j=edt(~cov,return_distances=False,return_indices=True);o=o[j[0],j[1]]
rgb=np.clip(np.exp(o),0,1);srgb=np.where(rgb<.0031308,rgb*12.92,1.055*rgb**(1/2.4)-.055);cv2.imwrite('BaseColor.png',(srgb[...,::-1]*255+.5).astype(np.uint8))
rough=.43+.10*np.clip(-Yf,0,1)*(1-LIP)-.10*LIP+.02*G(np.random.default_rng(3).standard_normal((TS,TS)).astype(np.float32),1.2*K)*2
cv2.imwrite('Rough.png',np.clip(rough[j[0],j[1]]*255,0,255).astype(np.uint8));cv2.imwrite('tex_prev.jpg',cv2.resize((srgb[...,::-1]*255).astype(np.uint8),(1400,1400),interpolation=3)[380:1400,100:1200])
