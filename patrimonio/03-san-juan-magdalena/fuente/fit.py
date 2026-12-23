import numpy as np, sys, pickle
from mhb import *; from lm import *
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Ro
who=sys.argv[1]; V={'mag':M,'sj':J}[who]
b=B()
if who=="mag": b.macro(gender=0.,age=.5,weight=.45,height=.44); [b.t(f'expression/units/caucasian/eye-{s}-closure',.45) for s in('left','right')]; b.t('expression/units/caucasian/mouth-open',.22)
else: b.macro(gender=1.,age=.5,weight=.4,muscle=.45,height=.3); b.t('expression/units/caucasian/mouth-open',.18)
[b.t('nose/'+n,w) for n,w in (dict(mag=[('nose-width1-decr',.5),('nose-width2-decr',.6),('nose-point-width-decr',.5)],sj=[('nose-width1-decr',.7),('nose-width2-decr',.8),('nose-point-width-decr',.4),('nose-greek-decr',.0)])[who])]
P0=b.P(); F=np.array([a for a,_ in faces(b,'body')]); body=np.unique(F)
raw=b.v*.1; raw=np.stack([raw[:,0],-raw[:,2],raw[:,1]],1)
from scipy.spatial import cKDTree
KT=cKDTree(raw[body]); mir=body[KT.query(raw*[-1,1,1])[1]]
eyes=(P0[b.gi('helper-r-eye')].mean(0)+P0[b.gi('helper-l-eye')].mean(0))/2
head=body[P0[body,2]>eyes[2]-.17]
LOB=5476
def samp(ch,cur,n):   # n puntos equidistantes en cadena de vertices y en curva
    p=P0[ch]; s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; s/=s[-1]; c=np.array(cur); r=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]; r/=r[-1]
    o=[]
    for t in np.linspace(0,1,n):
        k=min(np.searchsorted(s,t,'right')-1,len(ch)-2); a=(t-s[k])/(s[k+1]-s[k]); o.append(((ch[k],ch[k+1],a),(np.interp(t,r,c[:,0]),np.interp(t,r,c[:,1]))))
    return o
m=lambda ch:[int(mir[i]) for i in ch]
def obs(v):
    o=[]
    for nm,ch,n in(('EU',EU,7),('EL',EL,7),('CR',CR,6)):
        for s in 'RL':
            if nm+'_'+s in v:
                w={'EU':1.5,'EL':1.5,'CR':.7}[nm]; c=ch if s=='R' else m(ch)
                if nm!='CR' and 'EUf' in v: c=c[:6]
                o+=[(*x,w) for x in samp(c,v[nm+'_'+s],n)]
    for nm,ch in(('OU',OU),('OL',OL),('IU',IU),('IL',IL)):
        if nm in v:
            o+=[(*x,1.3) for x in samp(ch,v[nm][0],6)]; o+=[(*x,1.3) for x in samp(m(ch)[::-1],v[nm][1],6)[1:]]
    for k,u in v['P'].items():
        i=PT[k] if k in PT else int(mir[PT[k.replace('L','R')]]); o.append(((i,i,0.),u,1.))
    for k,i in(('cor',432),('corL',int(mir[432])),('lob',LOB),('lobL',int(mir[LOB]))):
        if k in v and i: o.append(((i,i,0.),v[k],1.))
    if 'can' in v:
        for k,i in(('Ro',12),('Ri',60),('Li',int(mir[60])),('Lo',int(mir[12]))):
            if k in v['can']: o.append(((i,i,0.),v['can'][k],1.))
    return o
O={k:obs(v) for k,v in V.items()}
def cam(c,X):   # c: rotvec(3), s, tx, ty, k(1/d)
    Y=Ro.from_rotvec(c[:3]).apply(X-eyes); z=1+c[6]*Y[:,1]; return np.stack([c[4]+c[3]*Y[:,0]/z,c[5]-c[3]*Y[:,2]/z],1)   # frente -Y: z<1 mas cerca
def pts(P,o): a=np.array([[x[0][0],x[0][1]] for x in o]); t=np.array([x[0][2] for x in o])[:,None]; return P[a[:,0]]*(1-t)+P[a[:,1]]*t
def pose(P,k,c0,ex=None):
    v=V[k]; o=O[k]; X=pts(P,o); U=np.array([x[1] for x in o]); w=np.array([x[2] for x in o])
    if k=='d': return poseD(P,k,c0,ex)
    def r(c):
        e=((cam(c,X)-U)*w[:,None]/ (c[3]*.0015)).ravel(); q=[(c[6]-v['k'][0])/v['k'][1]*3]
        if ex is not None and len(ex[0]): q+=list(((cam(c,P[ex[0]])-ex[1])*ex[2]).sum(1)/(c[3]*.0025))
        return np.r_[e,q]
    if c0 is None:
        best=None
        for dy in(-25,0,25):
            ro=v['rot0']; R0=Ro.from_euler('y',ro[2],degrees=True)*Ro.from_euler('x',ro[0],degrees=True)*Ro.from_euler('z',ro[1]+dy,degrees=True)
            c=np.r_[R0.as_rotvec(),np.ptp(U[:,1])/.075,U.mean(0),v['k'][0]]; q=least_squares(r,c,loss='soft_l1',x_scale=np.r_[.1,.1,.1,100,20,20,.2],max_nfev=300)
            if best is None or q.cost<best.cost: best=q
        return best.x
    return least_squares(r,c0,loss='soft_l1',x_scale=np.r_[.1,.1,.1,100,20,20,.2],max_nfev=100).x
def poseD(P,k,c0,ex):
    v=V[k]; o=O[k]; X=pts(P,o); U=np.array([x[1] for x in o])
    def r(c):
        e=((cam(c,X)-U)/(c[3]*.003)).ravel(); q=[(c[6]-.25)/.1,(c[3]-275)/12.]
        if ex is not None and len(ex[0]): q+=list(((cam(c,P[ex[0]])-ex[1])*ex[2]).sum(1)/(c[3]*.004))
        return np.r_[e,q]
    if c0 is None:
        best=None
        for yaw in(-80,-95,-110):
            for pit in(-15,0,10): 
                R0=Ro.from_euler('y',-pit,degrees=True)*Ro.from_euler('z',yaw,degrees=True); q=least_squares(r,np.r_[R0.as_rotvec(),275,724,140,.25],loss='soft_l1',x_scale=np.r_[.1,.1,.1,30,5,5,.2],max_nfev=300)
                if best is None or q.cost<best.cost: best=q
        return best.x
    return least_squares(r,c0,loss='soft_l1',x_scale=np.r_[.1,.1,.1,30,5,5,.2],max_nfev=100).x
MM=np.diag([-1.,1,1])
def K(A,Bq,rho=.75):
    A=A-eyes*[1,0,0];Bq=Bq-eyes*[1,0,0]
    def k(d2): return (.006**2*np.exp(-d2/2/.05**2)+.0026**2*np.exp(-d2/2/.016**2)+.0012**2*np.exp(-d2/2/.006**2))
    d1=((A[:,None]-Bq[None])**2).sum(2); d2=((A[:,None]-(Bq*[-1,1,1])[None])**2).sum(2)
    return np.einsum('ij,kl->ikjl',k(d1),np.eye(3)).reshape(len(A)*3,-1)+rho*np.einsum('ij,kl->ikjl',k(d2),MM).reshape(len(A)*3,-1)
def normals(P):
    n=np.cross(P[F[:,2]]-P[F[:,0]],P[F[:,3]]-P[F[:,1]]); N=np.zeros_like(P); [np.add.at(N,F[:,i],n) for i in range(4)]; return N/np.maximum(np.linalg.norm(N,axis=1),1e-12)[:,None]
excl=set(b.gi('helper-r-eye'))
def contour(P,k,c):
    v=V[k]; idx=[];U=[];Nn=[]; N=normals(P)[head]; Rm=Ro.from_rotvec(c[:3]); X=cam(c,P[head]); Yn=Rm.apply(N); Y=Rm.apply(P[head]-eyes)
    # direccion de vista por vertice (perspectiva)
    if c[6]>1e-3: vd=Y+np.array([0,1/c[6],0]); vd/=np.linalg.norm(vd,axis=1)[:,None]
    else: vd=np.array([[0,1.,0]])
    f=np.abs((Yn*vd).sum(1)); pn=np.stack([Yn[:,0],-Yn[:,2]],1); pn/=np.maximum(np.linalg.norm(pn,axis=1),1e-9)[:,None]
    ear=(np.abs(P[head,0])>.066)&(P[head,1]>-.075)
    for C in v['C']:
        C=np.array(C); T=np.gradient(C,axis=0); n=np.stack([T[:,1],-T[:,0]],1); n/=np.linalg.norm(n,axis=1)[:,None]
        ctr=cam(c,eyes[None]-[[0,0,.05]])[0]; sg=np.sign(((C-ctr)*n).sum()); n*=sg
        for u,nn in zip(C,n):
            d=np.linalg.norm(X-u,axis=1); al=(pn@nn>.8)&(f<.35)&(d<c[3]*.022)&~ear
            if not al.any(): continue
            tt=np.abs((X-u)@np.array([-nn[1],nn[0]])); 
            j=np.where(al&(tt<c[3]*.007))[0]
            if len(j)==0: continue
            j=j[np.argmax(X[j]@nn)]; idx.append(head[j]);U.append(u);Nn.append(nn)
    return np.array(idx,int),np.array(U).reshape(-1,2),np.array(Nn).reshape(-1,2)
P=P0.copy(); c={k:pose(P,k,None) for k in V}
for it in range(14):
    ex={k:contour(P,k,c[k]) if it>1 else (np.zeros(0,int),np.zeros((0,2)),np.zeros((0,2))) for k in V}
    if it: c={k:pose(P,k,c[k],ex[k]) for k in V}
    A=[];r=[];X0=[]
    for k in V:
        o=O[k]; Xp=pts(P,o); X_0=pts(P0,o); U=np.array([x[1] for x in o]); w=np.array([x[2] for x in o])*V[k].get('w',1.)
        def jac(X):
            e=1e-5; f0=cam(c[k],X); return f0,np.stack([(cam(c[k],X+np.eye(3)[i]*e)-f0)/e for i in range(3)],2)
        f0,Jc=jac(Xp); sg=c[k][3]*.0006
        for i in range(len(Xp)): 
            cc=min(1,3/max(np.linalg.norm(U[i]-f0[i])/(sg*2.5),1e-6)); X0.append(X_0[i]); A.append(Jc[i]*w[i]*cc/sg); r.append(((U[i]-f0[i])+Jc[i]@(Xp[i]-X_0[i]))*w[i]*cc/sg)
        ix,Uc,Nn=ex[k]
        if len(ix):
            f0,Jc=jac(P[ix]); sg=c[k][3]*.0010
            for i in range(len(ix)):
                X0.append(P0[ix[i]]); A.append((Nn[i]@Jc[i])[None]*V[k].get('w',1.)/sg); r.append(np.array([Nn[i]@((Uc[i]-f0[i])+Jc[i]@(P[ix[i]]-P0[ix[i]]))])*V[k].get('w',1.)/sg)
    X0=np.array(X0); n=len(X0); R=np.concatenate(r); Am=np.zeros((len(R),3*n)); q=0
    for i,a in enumerate(A): Am[q:q+len(a),3*i:3*i+3]=a; q+=len(a)
    Kx=K(X0,X0); S=Am@Kx@Am.T+np.eye(len(R)); al=Am.T@np.linalg.solve(S,R)
    allv=np.where(P0[:,2]>eyes[2]-.30)[0]; D=np.zeros_like(P0); D[allv]=(K(P0[allv],X0)@al).reshape(-1,3)
    fade=np.clip((P0[:,2]-(eyes[2]-.20))/.05,0,1); fade=fade*fade*(3-2*fade); P=P0+D*fade[:,None]
    er={k:np.linalg.norm(cam(c[k],pts(P,O[k]))-np.array([x[1] for x in O[k]]),axis=1)/c[k][3]*1000 for k in V}
    print(it,{k:(round(float(np.median(e)),2),round(float(np.percentile(e,90)),2)) for k,e in er.items()},{k:len(ex[k][0]) for k in V},'desp max mm',round(np.abs(D).max()*1000,1))
print({k:c[k].round(3).tolist() for k in c},'euler zxy',{k:Ro.from_rotvec(c[k][:3]).as_euler('zxy',degrees=True).round(1).tolist() for k in c})
pickle.dump(dict(P=P,P0=P0,c=c,eyes=eyes,F=F,mir=mir,who=who),open(f'fit_{who}.pkl','wb'))
