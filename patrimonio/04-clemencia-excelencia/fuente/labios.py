
# sección explícita del bermellón y alisado biarmónico simétrico (comisuras, base y pliegue de las aletas)
import scipy.sparse.linalg as sla, collections
XP=float(FT_['XP']);_b=S@V0;MF=cKDTree(_b).query(_b*[-1,1,1])[1]
nX=len(X);Lp=sp.identity(nX)-Gd;Lp=Lp.tocsr()
def bfs(seed,stop):
    seen=set(seed);dq=collections.deque(seed)
    while dq:
        x=dq.popleft()
        for y in nb_[x]:
            if y not in seen and y not in stop: seen.add(y);dq.append(y)
    return seen
for a,l_ in((-1,'ml'),(1,'mr')):
    d_=np.linalg.norm(X-X[LM[l_]],axis=1);X=X-np.array([0,2.,0])*(np.clip(1-d_/9,0,1)**1.3)[:,None]
rO=set(fine(RV).tolist());rI=set(fine(RI).tolist())
# zona entre anillos: vecinos de rI alcanzables sin cruzar rO ni rI y que llegan a rO
start=[y for x in rI for y in nb_[x] if y not in rI|rO];comp=None
left=set(start)
while left:
    a_=left.pop();c_=bfs([a_],rO|rI);left-=c_
    if any(y in rO for x in list(c_) for y in nb_[x]) and any(y in rI for x in list(c_) for y in nb_[x]) and len(c_)<6000: comp=(comp or set())|c_
comp=np.array(sorted(comp));print('bermellón',len(comp))
def harm(free,val):
    fr=np.zeros(nX,bool);fr[free]=True;A=Lp[free][:,free];b=-(Lp[free][:,~fr]@val[~fr]);return sla.spsolve(A.tocsc(),b)
sv=np.zeros(nX);sv[list(rI)]=1.;ss=harm(comp,sv)
x0,x1=X[CH['lUi']][:,0].min(),X[CH['lUi']][:,0].max();tv=np.zeros(nX);RR=np.array(sorted(rO|rI));tv[RR]=np.clip((X[RR,0]-x0)/(x1-x0),0,1);tt=harm(comp,tv)
up=np.zeros(nX);U_=np.r_[CH['lUo'],CH['lUi']];D_=np.r_[CH['lLi'],CH['lLo']];up[U_]=1;up[D_]=-1;uu=harm(comp,up)>0
def cur(f):
    P=X[f];o=np.argsort(P[:,0]);P=P[o];t=np.clip((P[:,0]-x0)/(x1-x0),0,1);P=(P+(P[::-1]*[-1,1,1]+[2*XP,0,0]))/2;g=np.linspace(0,1,201);Y=np.c_[[np.interp(g,t,P[:,k]) for k in range(3)]].T
    k=np.exp(-.5*(np.arange(-6,7)/2.5)**2);k/=k.sum();Z=np.c_[[np.convolve(np.pad(Y[:,j],6,mode='reflect',reflect_type='odd'),k,'valid') for j in range(3)]].T;return Z
UO,UI,LI,LO=[cur(CH[k]) for k in('lUo','lUi','lLi','lLo')]
xx=np.linspace(-1,1,201);env=np.clip(1-xx**2,0,1)**.6
bU=env*(1.25+.55*np.exp(-((np.abs(xx)-.36)/.2)**2)+.25*np.exp(-(xx/.1)**2))
bL=env*(2.1+.95*np.exp(-((np.abs(xx)-.32)/.22)**2)-.1*np.exp(-(xx/.1)**2))
def lam(O,I,b,s,t,kk):
    ii=lambda A:np.c_[[np.interp(t*200,np.arange(201),A[:,k]) for k in range(3)]].T
    o,i=ii(O),ii(I);ch=i-o;tn=np.gradient(O,axis=0);tn=ii(tn/np.linalg.norm(tn,axis=1,keepdims=True));nn=np.cross(ch,tn);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9;nn*=np.where(nn[:,1:2]>0,-1,1)
    e=s**kk;return o+ch*s[:,None]+nn*(np.interp(t*200,np.arange(201),b)*np.sin(np.pi*e)**.85)[:,None]
q_=X.copy();s_=np.clip(ss,0,1);t_c=np.clip(tt,0,1)
new=np.where(uu[:,None],lam(UO,UI,bU,s_,t_c,.95),lam(LO,LI,bL,s_,t_c,.85));ed=np.clip(np.minimum(t_c,1-t_c)/.05,0,1)[:,None];X[comp]=X[comp]*(1-ed)+new*ed
def cotL(X):
    a,b,c=X[T[:,0]],X[T[:,1]],X[T[:,2]];ar=np.linalg.norm(np.cross(b-a,c-a),axis=1)+1e-6;I=[];J=[];W=[]
    for p,q,r,i,j in((a,b,c,1,2),(b,c,a,2,0),(c,a,b,0,1)):
        ct=np.clip(((q-p)*(r-p)).sum(1)/ar,.02,4)/2;I+=[T[:,i],T[:,j]];J+=[T[:,j],T[:,i]];W+=[ct,ct]
    M=sp.coo_matrix((np.concatenate(W),(np.concatenate(I),np.concatenate(J))),(nX,nX)).tocsr();m=np.zeros(nX);[np.add.at(m,T[:,k],ar/6) for k in range(3)];return sp.diags(np.asarray(M.sum(1)).ravel())-M,np.maximum(m,1e-3)
def fair(X,w,it=3,kd=.02):   # alisado biarmónico con laplaciano cotangente; w: 0 fijo .. 1 libre
    fr=np.where(w>.002)[0];m=np.zeros(nX,bool);m[fr]=True;Y=X.copy();wd=kd*((1-w[fr])/np.maximum(w[fr],.02))**2
    for _ in range(it):
        L,ma=cotL(Y);B=(L@sp.diags(1/ma)@L).tocsr();Bf=B[fr];M=(Bf[:,fr]+sp.diags(wd*ma[fr])).tocsc();lu=sla.splu(M);r=-(Bf[:,~m]@X[~m])+(wd*ma[fr])[:,None]*X[fr];Y[fr]=np.c_[[lu.solve(r[:,j]) for j in range(3)]].T
    return Y
rn=np.r_[CH['noL'],CH['noR']];cav=set()
for h_ in('noL','noR'):
    rs=set(CH[h_].tolist());m0=X[CH[h_]].mean(0)
    for x in CH[h_]:
        for y in nb_[x]:
            if y in rs or y in cav: continue
            c_=bfs([y],set(CH['noL'])|set(CH['noR']))
            if len(c_)<3000: cav|=c_
CAV=np.zeros(nX,bool);CAV[list(cav)]=True;print('cavidades',len(cav))
RIM=np.zeros(nX,bool);RIM[rn]=True;LIP=np.zeros(nX,bool);LIP[comp]=True;LIP[RR]=True
INM=np.zeros(nX,bool);INM[list(bfs([y for x in rI for y in nb_[x] if y not in rI and y not in set(comp.tolist())],rI))]=True
if INM.sum()>nX/2: INM[:]=False
ok_=(~CAV)&(~LIP)&(~INM)
def ball(c,r,sc=(1,1,1)): return np.clip(1.6*(1-np.linalg.norm((X-c)*sc,axis=1)/r),0,1)

# fosas: la aleta real tiene más grosor (fotos A, C y L6): se estrecha la abertura hacia la columela
hold=X.copy();dR=np.zeros((nX,3));wf_=np.zeros(nX)
for a,h_ in((-1,'noL'),(1,'noR')):
    pv=np.array([XP+a*5.2,-15.5,-15.2]);sel=(RIM|CAV)&(np.sign(X[:,0]-XP)==a);A=np.diag([.70,.80,.80]);dR[sel]=(X[sel]-pv)@A+pv-X[sel];q=X[sel]+dR[sel];rz=RIM[sel];lat=np.clip((np.abs(q[:,0]-XP)-5)/6,0,1);dR[sel,2]+=(-15.9-q[:,2])*(.05+.45*lat)
X=X+dR
mr_=~(RIM|CAV)
dk=cKDTree(X[rn]).query(X)[0];LC=np.zeros(nX);
w=np.zeros(nX)
for a in(-1,1):
    c_=X[LM['ml' if a<0 else 'mr']];w=np.maximum(w,ball(c_,10.));LC=np.maximum(LC,.9*ball(c_,4.5)*(~np.isin(np.arange(nX),list(rI))))
    w=np.maximum(w,ball(np.array([XP+a*18.8,1.,-17.]),10.))
    w=np.maximum(w,.985*ball(np.array([XP+a*19.,1.,-.5]),11.))
w=np.maximum(w,np.clip((7.5-dk)/3.,0,1)*np.clip((-12.5-X[:,2])/3.,0,1)*np.clip((np.abs(X[:,0]-XP)-2.5)/2,0,1))
w*=ok_&mr_;w=np.where(LIP&~INM,LC,w);X=fair(X,w)
w2=np.zeros(nX);w2[RIM]=.75;w2=np.maximum(w2,.85*np.clip(1-dk/3.5,0,1)*mr_*(~LIP));X=fair(X,w2)
# engrosar el borde inferior de la aleta
N_=normals(X,T)
# entrecejo sin arista horizontal y cuenca con su hundimiento real (sombra constante en L4, L5, L6 y A)
N_=normals(X,T);kl_=cKDTree(X[np.r_[H['i'][0],H['I'][0]]]).query(X)[0]
w=np.where(ok_,.985*ball(np.array([XP,-17.5,65.]),15.,(1,.5,.9)),0);X=fair(X,w)
w=np.where(ok_,.985*ball(np.array([XP,8.,-88.]),24.,(.6,1,1)),0)
for a in(-1,1): w=np.maximum(w,np.where(ok_,.985*ball(np.array([XP+a*44,42.,-72.]),30.),0))
X=fair(X,w)
g_=np.zeros(nX)
for a in(-1,1):
    e1=((X-[XP+a*23,0,50.])*[1/9.,0,1/6.]);e2=((X-[XP+a*43,0,52.])*[1/14.,0,1/6.]);g_=np.maximum(g_,np.maximum(2.6*np.exp(-(e1**2).sum(1)),1.7*np.exp(-(e2**2).sum(1))))
g_*=(X[:,1]<40)*np.clip((kl_-5.5)/4,0,1)*(N_[:,1]<.2);g_=.5*g_+.5*(Gd@g_);X=X+np.array([0,1.,0])*g_[:,None]
# la oreja queda oculta bajo cofia y tocado y no está documentada: se resuelve como superficie lisa
er=np.zeros(nX);er[(np.abs(_b[:,0])>70)&(_b[:,1]>-75)&(_b[:,2]>655)&(_b[:,2]<760)]=1.
for _ in range(5): er=np.maximum(er,(Gd@er>0)*1.)
ei=np.where((er>0)&ok_)[0]
for k in range(3): X[ei,k]=harm(ei,X[:,k])
w=np.zeros(nX);w[ei]=.99;X=fair(X,w)
X=(X+X[MF]*[-1,1,1]+[2*XP,0,0])/2
w=np.zeros(nX)
for a in(-1,1): w=np.maximum(w,ball(np.array([XP+a*19.,0.,-18.]),6.5))
w*=ok_&(~RIM)
for _ in range(25): X=X+(w*.6)[:,None]*(Gd@X-X)
X=(X+X[MF]*[-1,1,1]+[2*XP,0,0])/2
# relieve documentado en A, C, L6 y R, igual en ambos lados: surco alar, lóbulo de la aleta y contracción del ceño
N_=normals(X,T);DD=np.zeros(nX)
okf=(~CAV)&(~LIP)&(~INM)&(~RIM)&(X[:,1]<30)
def surf(p):
    d_=np.linalg.norm(X-p,axis=1)+np.where(okf,0,99);return X[d_.argmin()]
for a in(-1,1):
    pts=np.array([surf(np.array([XP+a*x,y,z])) for x,y,z in((13.2,-10.,1.2),(16.2,-6.,1.4),(19.0,-1.5,-.8),(21.0,1.5,-5.),(21.8,2.8,-10.),(21.0,2.6,-14.5),(18.8,1.2,-17.8))])
    from scipy.interpolate import CubicSpline as _CS
    q_=_CS(np.arange(len(pts)),pts)(np.linspace(0,len(pts)-1,160));dg,ig=cKDTree(q_).query(X);t_=ig/159.;DD-=1.1*np.sin(np.pi*np.clip(t_*.86+.12,0,1))**.7*np.exp(-(dg/1.3)**2)
    for c_,am,rx,ry,rz in(((XP+a*17.6,-5.,-8.5),1.0,4.6,7.,5.2),((XP+a*16.,-15.,67.5),1.7,6.5,14.,4.2),((XP+a*7.5,-17.,60.),.9,2.8,14.,8.)): DD+=am*np.exp(-(((X-np.array(c_))/np.array([rx,ry,rz]))**2).sum(1))
DD-=.9*np.exp(-(((X-np.array([XP,-18.,66.]))/np.array([3.6,14.,10.]))**2).sum(1))
DD*=okf
for _ in range(2): DD=.5*DD+.5*(Gd@DD)
X=X+N_*DD[:,None];X=(X+X[MF]*[-1,1,1]+[2*XP,0,0])/2
w=np.zeros(nX)
for a in(-1,1): w=np.maximum(w,np.clip(1.5*(1-np.linalg.norm(X-np.array([XP+a*20.5,-1.,-10.]),axis=1)/4.),0,1))
w*=okf
for _ in range(12): X=X+(w*.5)[:,None]*(Gd@X-X)
X=(X+X[MF]*[-1,1,1]+[2*XP,0,0])/2
