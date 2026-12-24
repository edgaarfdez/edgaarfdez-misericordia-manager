# refinado fotométrico: luz (armónicos) por foto, albedo por vértice común, desplazamiento a lo largo de la normal
import sys,torch,cv2;from views import *
torch.set_num_threads(2);t_=lambda a:torch.tensor(np.asarray(a),dtype=torch.float32)
z=np.load('cage_post.npz');X0_=S@z['V'];N0=normals(X0_,T);VS=['L4','L5','L6','A','C','R']
Tt=torch.tensor(T.astype(np.int64))
def sptorch(M): M=M.tocoo();return torch.sparse_coo_tensor(np.array([M.row,M.col]),t_(M.data),M.shape).coalesce()
S1t,S2t=sptorch(S1),sptorch(S2)
E_=np.unique(np.sort(np.concatenate([Q[:,[i,(i+1)%4]] for i in range(4)]),1),axis=0);nf=len(X0_)
G_=sp.coo_matrix((np.ones(2*len(E_)),(np.r_[E_[:,0],E_[:,1]],np.r_[E_[:,1],E_[:,0]])),(nf,nf)).tocsr();Lf=sptorch(sp.identity(nf)-sp.diags(1/np.asarray(G_.sum(1)).ravel())@G_)
XP=float(FT_['XP']);_b=S@V0;MF=torch.tensor(cKDTree(_b).query(_b*[-1,1,1])[1].astype(np.int64))
Et=torch.tensor(E_.astype(np.int64))
def samp(a,p):
    x,y=p[:,0],p[:,1];x0=np.clip(x.astype(int),0,a.shape[1]-2);y0=np.clip(y.astype(int),0,a.shape[0]-2);fx,fy=x-x0,y-y0
    if a.ndim==3: fx,fy=fx[:,None],fy[:,None]
    return a[y0,x0]*(1-fx)*(1-fy)+a[y0,x0+1]*fx*(1-fy)+a[y0+1,x0]*(1-fx)*fy+a[y0+1,x0+1]*fx*fy
# datos por vista
D={}
ey=np.load('eyes.npz')
for v in VS:
    im=cv2.imread(f'v/{v}.png');h,w=im.shape[:2];c=C[v];R=Rc(c);P=proj(c,X0_);zc=(X0_@R.T)[:,2];i,zb,_,_=raster(np.c_[P,-zc+5000],T,w,h)
    lin=((cv2.GaussianBlur(im,(0,0),2.2)/255.)**2.2).astype(np.float32);hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(float);m=mask(v,w,h)
    m=cv2.erode(m,np.ones((13,13)))
    lum=cv2.GaussianBlur(im,(0,0),1.).max(2).astype(float);spec=(cv2.dilate((im.min(2)>205).astype(np.uint8),np.ones((9,9)))>0)
    m[spec]=0
    # fuera ojos y boca
    for k in(('i',),('I',),('m',)):
        a,b=H[k[0]];q=np.r_[P[a],P[b][::-1]].astype(np.int32);mm=np.zeros((h,w),np.uint8);cv2.fillPoly(mm,[q],255);m[cv2.dilate(mm,np.ones((15,15) if k[0]=='m' else (31,31)))>0]=0
    for k in('t1','t2','t3'):
        if k in obs.P[v]: x,y=obs.P[v][k];cv2.circle(m,(int(x),int(y+8)),36,0,-1)
    px=np.clip(P,0,[w-1,h-1]);ix=px.astype(int);zv=zb[ix[:,1],ix[:,0]] if zb is not None else 0
    cen=-R[2]/c[6];vd=cen-X0_;vd/=np.linalg.norm(vd,axis=1,keepdims=True);cs=(N0*vd).sum(1)
    vis=(np.abs(zv-(-zc+5000))<1.2)&(cs>.18)&(P[:,0]>1)&(P[:,1]>1)&(P[:,0]<w-2)&(P[:,1]<h-2)
    I=samp(lin,px);mk=samp(m.astype(np.float32),px)>200
    ok=vis&mk;ids=np.where(ok)[0];D[v]=(torch.tensor(ids),t_(I[ids]),t_(np.clip(cs[ids],0,1)**.5));print(v,len(ids))
def SH(n): x,y,z=n.T;return torch.stack([torch.ones_like(x),x,y,z,x*y,x*z,y*z,x*x-y*y,3*z*z-1],1)
X0t,N0t=t_(X0_),t_(N0)
def nrm(X):
    a,b,c=X[Tt[:,0]],X[Tt[:,1]],X[Tt[:,2]];f=torch.linalg.cross(b-a,c-a);n=torch.zeros_like(X);[n.index_add_(0,Tt[:,k],f) for k in range(3)];return n/(n.norm(dim=1,keepdim=True)+1e-12)
seen=np.zeros(nf);[np.add.at(seen,D[v][0].numpy(),1) for v in VS]
d0=torch.zeros(n,1,requires_grad=True);d1=torch.zeros(S1.shape[0],1,requires_grad=True);d2=torch.zeros(nf,1,requires_grad=True)
la=torch.zeros(nf,3,requires_grad=True);sg={v:torch.zeros(9,1) for v in VS};gn={v:torch.zeros(1,3) for v in VS};sc3={v:torch.zeros(9,3,requires_grad=True) for v in VS}
for v in VS: md=D[v][1].median(0).values;gn[v]=torch.log(md)[None].clone().requires_grad_();sg[v][0]=1.;sg[v].requires_grad_()
SHf=lambda v:sg[v]*torch.exp(gn[v])+sc3[v]*torch.exp(gn[v])
frz=np.ones(nf)      # no mover párpados, labios interiores ni orejas
el=np.concatenate([H[k][j] for k in('i','I','m') for j in(0,1)]);kd=cKDTree(X0_[el]).query(X0_)[0];frz=np.clip((kd-1.)/5,0,1);frz[np.abs(X0_[:,0])>72]=0
P0=X0_[LM['prn']];uns=np.where((seen==0)&(np.abs(X0_[:,0]-XP)<30)&(X0_[:,2]>P0[2]-25)&(X0_[:,2]<P0[2]+6)&(X0_[:,1]<P0[1]+32))[0];frz*=np.clip((cKDTree(X0_[uns]).query(X0_)[0]-.8)/4,0,1);frz[X0_[:,2]<-95]=0
frz*=np.clip((N0[:,2]+.55)/.35,0,1)
rm=np.concatenate([CH['noL'],CH['noR']]);frz*=np.clip((cKDTree(X0_[rm]).query(X0_)[0]-1.5)/5,0,1)
kd2=cKDTree(X0_[np.concatenate([H[k][j] for k in('i','I') for j in(0,1)])]).query(X0_)[0]
sm=lambda a,lo,hi:np.clip((a-lo)/(hi-lo),0,1)
xa=np.abs(X0_[:,0]-XP);zz=X0_[:,2]
chk=sm(xa,20,30)*sm(zz,-75,-50)*(1-sm(zz,12,24)) ; nose=(1-sm(xa,16,22))*sm(zz,-26,-20)*(1-sm(zz,25,45));tip=(1-sm(xa,13,18))*sm(zz,-22,-16)*(1-sm(zz,4,12))
lid=1-sm(kd2,5,11);RW=t_(1+14*chk+3*nose+7*lid+10*tip)[:,None]
bz_=np.load('brow3d.npz');kb=cKDTree(np.concatenate([bz_['l'],bz_['r']])).query(X0_)[0];frz*=.25+.75*np.clip((kb-1.5)/6,0,1)
frz=t_(frz)[:,None]
# croma medio: el color cambia donde cambia el croma (cejas, labios, ribete), no la forma
cr=np.zeros((nf,2));cn=np.zeros(nf)
for v in VS:
    ids,I,w=[q.numpy() for q in D[v]];l=np.log(I+.02);q=np.c_[l[:,2]-l[:,1],l[:,1]-l[:,0]];q-=np.median(q,0);np.add.at(cr,ids,q*w[:,None]);np.add.at(cn,ids,w)
cr/=np.maximum(cn,1e-3)[:,None];we=t_(np.exp(-(np.linalg.norm(cr[E_[:,0]]-cr[E_[:,1]],axis=1)/.045)**2)*.93+.07)
opt=torch.optim.Adam([dict(params=[d0],lr=.02),dict(params=[d1],lr=.008),dict(params=[d2],lr=.003),dict(params=[la],lr=.01),dict(params=list(sg.values())+list(gn.values()),lr=.01),dict(params=list(sc3.values()),lr=.003)])
IT=int(sys.argv[1]) if len(sys.argv)>1 else 1200;DW=float(sys.argv[3]) if len(sys.argv)>3 else .4;OUT=sys.argv[4] if len(sys.argv)>4 else 'photo.npz';LG=float(sys.argv[2]) if len(sys.argv)>2 else 1.
for it in range(IT):
    dd=(torch.sparse.mm(S2t,torch.sparse.mm(S1t,d0)+(d1 if it>250 else 0))+(d2 if it>600 else 0))*frz;dd=(dd+dd[MF])/2
    X=X0t+N0t*dd;n_=nrm(X);loss=0
    for v in VS:
        ids,I,w=D[v];sd=SH(n_[ids])@SHf(v);pr=torch.exp(la[ids])*torch.nn.functional.softplus(sd*40)/40;r=(torch.log(pr+.01)-torch.log(I+.01));loss=loss+(w[:,None]*torch.sqrt(r*r+.03**2)).sum()/8000/len(VS)*2
    ga=la[Et[:,0]]-la[Et[:,1]];Ld=torch.sparse.mm(Lf,dd);LL=torch.sparse.mm(Lf,Ld)
    lgeo=LG*((dd**2).mean()*DW+(RW*Ld**2).mean()*20.+(RW*LL**2).mean()*150.)
    lalb=(we*torch.sqrt(ga.pow(2).sum(1)+1e-5)).mean()*2.0+(la**2).mean()*.05+sum((sc3[v]**2).sum() for v in VS)*.15
    (loss+lgeo+lalb).backward();opt.step();opt.zero_grad()
    if it%200==0 or it==IT-1: print(it,'foto %.3f geo %.4f alb %.3f'%(loss.item(),lgeo.item(),lalb.item()),'d max %.2f p95 %.2f'%(dd.abs().max().item(),np.percentile(dd.detach().abs().numpy(),95)),flush=True)
Xn=X.detach().numpy().astype(float)
# alisado local: mejillas (hoyuelo espurio junto a la comisura) y pliegue sobre la aleta izquierda
wsm=.75*chk*np.clip((kd2-9)/6,0,1)*np.clip((cKDTree(X0_[el]).query(X0_)[0]-2)/4,0,1)
tm_=(1-sm(xa,8,14))*sm(zz,-2,8)*(1-sm(zz,38,50))*.55;wsm=np.maximum(wsm,tm_)
Gd=sp.diags(1/np.asarray(G_.sum(1)).ravel())@G_
for _ in range(70): Xn=Xn+(wsm*.6)[:,None]*(Gd@Xn-Xn)
np.savez(OUT,X=Xn,la=la.detach().numpy(),d=dd.detach().numpy(),seen=seen,**{'gn_'+v:gn[v].detach().numpy() for v in VS},**{'sh_'+v:SHf(v).detach().numpy() for v in VS})
