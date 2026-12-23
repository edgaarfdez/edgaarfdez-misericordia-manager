# Montaje completo de cada imagen: cabeza, manos, pies, vestiduras, bordados y atributos. Piezas separadas por nombre.
import sys,os,pickle,json,math,cv2,numpy as np
from bl import *; import pelo
from mathutils.bvhtree import BVHTree
from ropa import CIN,centro
T='/home/claude/sjm/tex/'; FIL=json.load(open(T+'filas.json')); PER=.5611   # periodo del atlas de oro (m)
from ropa import suav
def rnorm(v): return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def vn(x,F): a,b,c=x[F[:,0]],x[F[:,1]],x[F[:,2]]; f=np.cross(b-a,c-a); n=np.zeros_like(x); [np.add.at(n,F[:,i],f) for i in range(3)]; return rnorm(n)
def malla(nm,X,U,m,cerr=False):    # X (nt,nu,3), U (nt,nu+cerr,2)
    nt,nu,_=X.shape; i=np.arange(nt*nu).reshape(nt,nu); k=nu if cerr else nu-1; j=np.arange(k); j1=(j+1)%nu; F=np.stack([i[:-1][:,j],i[1:][:,j],i[1:][:,j1],i[:-1][:,j1]],-1).reshape(-1,4); L=np.stack([U[:-1][:,j],U[1:][:,j],U[1:][:,j+1],U[:-1][:,j+1]],2).reshape(-1,2); o=mesh(nm,X.reshape(-1,3),F,L); setmat(o,m); return o
def mats():
    M={}
    M['azul']=mat('Terciopelo_azul',tex=T+'terciopelo_azul_col.png',nrm=T+'terciopelo_azul_nrm.png',orm=T+'terciopelo_azul_orm.png',nstr=.3,sheen=.9,sheenc=(74,84,176),sheenr=.32); M['verde']=mat('Terciopelo_verde',tex=T+'terciopelo_verde_col.png',nrm=T+'terciopelo_verde_nrm.png',orm=T+'terciopelo_verde_orm.png',nstr=.3,sheen=.9,sheenc=(84,176,146),sheenr=.28)
    M['raso']=mat('Raso_rojo_bordado',tex=T+'raso_rojo_col.png',nrm=T+'raso_rojo_nrm.png',orm=T+'raso_rojo_orm.png',nstr=.8,sheen=.25,sheenc=(255,120,130),sheenr=.3); M['brocado']=mat('Brocado',tex=T+'brocado_col.png',nrm=T+'brocado_nrm.png',orm=T+'brocado_orm.png',nstr=.9,sheen=.2,sheenr=.4)
    M['oro']=mat('Bordado_oro',tex=T+'oro_col.png',nrm=T+'oro_nrm.png',orm=T+'oro_orm.png',nstr=1.,alpha=True); M['lienzo']=mat('Lienzo_blanco',tex=T+'lienzo_col.png',nrm=T+'lienzo_nrm.png',orm=T+'lienzo_orm.png',nstr=.4)
    M['rafoga']=mat('Rafaga_dorada',(238,226,190),.22,1.); M['jaspe']=mat('Madera_jaspeada',tex=T+'jaspe_col.png',rough=.34,coat=.3,coatr=.18); M['filete']=mat('Filete_peana',(58,32,18),.5); M['plata']=mat('Plata',(214,214,208),.22,1.); M['orofino']=mat('Oro_pendientes',(222,180,96),.22,1.); return M
def exterior(x,F):   # orienta caras hacia fuera respecto al eje vertical
    n=vn(x,F); c=x[:,:2].mean(0)*0; s=np.sum(n[:,:2]*rnorm(x[:,:2]-c)); return s>0
class Fig: pass
def cinta_borde(nm,X,N,filas,fila,m,cerr,off=.0018,rev=False,U0=0.):   # X: franja (k,nu,3) de arriba a abajo
    k,nu,_=X.shape; Y=X+N*off; e=np.linalg.norm(np.diff(np.concatenate([Y[-1],Y[-1][:1]]) if cerr else Y[-1],axis=0),axis=1); s=np.r_[0,np.cumsum(e)]; 
    if cerr: s=s/s[-1]*max(1,round(s[-1]/PER*fila_n(fila)))/fila_n(fila)*PER
    v0,v1=FIL[fila][0],FIL[fila][1]; d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Y,axis=0),axis=2).mean(1))]; d/=d[-1]; v=v1+(v0-v1)*(1-d if rev else d); U=np.stack([np.tile(s/PER+U0,(k,1)),np.repeat(v[:,None],len(s),1)],-1); return malla(nm,Y,U,m,cerr)
def fila_n(f): return {'cadeneta':4,'roleos':6,'cinta':14,'blonda':9,'blondaest':15,'encaje':16}[f]
def franja(X,N,w,k=6,desde='bajo'):    # recorta los ultimos w metros de una rejilla
    if desde=='arriba': X,N=X[::-1],N[::-1]
    d=np.linalg.norm(np.diff(X,axis=0),axis=2).mean(1); t=np.r_[0,np.cumsum(d)]; T_=t[-1]; s=np.linspace(T_-w,T_,k); i=np.clip(np.searchsorted(t,s)-1,0,len(t)-2); f=((s-t[i])/(t[i+1]-t[i]))[:,None,None]; g=lambda A:A[i]*(1-f)+A[i+1]*f; return g(X),rnorm(g(N))
def lazo_ord(x,L,n=180,suv=5):
    P=x[L]; 
    if np.linalg.norm(P[0]-P[-1])>.05: pass
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.vstack([P,P[:1]]),axis=0),axis=1))]; t=np.linspace(0,s[-1],n,endpoint=False); Q=np.stack([np.interp(t,s,np.r_[P[:,i],P[0,i]]) for i in range(3)],1)
    from scipy.ndimage import gaussian_filter1d as g; Q=g(Q,suv,axis=0,mode='wrap'); 
    a=np.unwrap(np.arctan2(Q[:,1]-Q[:,1].mean(),Q[:,0]-Q[:,0].mean())); return Q if a[-1]>a[0] else Q[::-1]
def tubo(P,r,n=5,cap=True):
    P=np.asarray(P,float); k=len(P); r=np.broadcast_to(np.asarray(r,float),k); T_=np.gradient(P,axis=0); T_=rnorm(T_); a=np.array([0,1.,0]) if abs(T_[0][1])<.8 else np.array([1.,0,0]); N=np.cross(T_,a); N=rnorm(N); B=np.cross(T_,N); an=np.arange(n)*2*np.pi/n; V_=P[:,None]+r[:,None,None]*(np.cos(an)[None,:,None]*N[:,None]+np.sin(an)[None,:,None]*B[:,None]); F=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(k-1) for j in range(n)]
    if cap: F+= [tuple(range(n))[::-1],tuple((k-1)*n+j for j in range(n))]
    return V_.reshape(-1,3),F
def junta(L):
    V_=[];F=[];n=0
    for v,f in L: V_.append(v); F+=[tuple(i+n for i in q) for q in f]; n+=len(v)
    return np.vstack(V_),F
def esfera(c,r,n=8,m=6,e=(1,1,1)):
    V_=[(0,0,1)]+[(math.sin(math.pi*i/m)*math.cos(2*math.pi*j/n),math.sin(math.pi*i/m)*math.sin(2*math.pi*j/n),math.cos(math.pi*i/m)) for i in range(1,m) for j in range(n)]+[(0,0,-1)]; F=[(0,1+j,1+(j+1)%n) for j in range(n)]+[(1+(i-1)*n+j,1+i*n+j,1+i*n+(j+1)%n,1+(i-1)*n+(j+1)%n) for i in range(1,m-1) for j in range(n)]+[(1+(m-2)*n+j,1+(m-1)*n,1+(m-2)*n+(j+1)%n) for j in range(n)]; return np.array(V_)*r*np.array(e)+c,F
def torno(perf,n=40,gall=0,ga=0.):   # revolucion; perf [(r,z)]
    p=np.array(perf,float); a=np.arange(n)*2*np.pi/n; k=len(p); V_=np.array([[r*math.cos(t)*(1+(ga*math.cos(gall*t) if g else 0)),r*math.sin(t)*(1+(ga*math.cos(gall*t) if g else 0)),z] for (r,z,g) in p for t in a]); return V_,[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(k-1) for j in range(n)]
_tubo=tubo; _esfera=esfera; RN=None   # RN: nivel de detalle de la rafaga (None = maestro)
def rafaga(R,q=1.):   # plano XZ, centro en origen, arriba +Z, frente -Y. 12 haces y 13 ramas caladas alternas (contadas en la foto)
    M_=RN is None; NC=11 if M_ else (7,5,4)[RN]; NA=37 if M_ else (21,13,9)[RN]; tubo=_tubo if M_ else (lambda P,r,n=5,cap=True:_tubo(P,r,4 if len(P)>12 else 3,False)); esfera=_esfera if M_ else (lambda c,r,n=8,m=6,e=(1,1,1):_esfera(c,r*1.12,4,2,e))
    P=[]; pol=lambda r,a,y=0.:np.array([r*math.sin(a),y,r*math.cos(a)])
    haz=[-124,-101.5,-78,-54,-31,-10,10,31,54,78,101.5,124]; ram=[-136,-113,-90,-66,-42.5,-20.5,0,20.5,42.5,66,90,113,136]
    for a in haz:
        for k in range(-3,4):
            aa=math.radians(a+k*1.45); L=R*(1.-.055*abs(k)**1.35); v,f=tubo([pol(R*.24,aa,-.0012*(3-abs(k))),pol(L*.96,aa,-.0010*(3-abs(k))),pol(L,aa,0)],[R*.0080,R*.0125,R*.0035],4); P.append((v,f))
    for j,a in enumerate(ram):
        a0=math.radians(a); ax=lambda r,d:pol(r,a0+d/r if r else a0); s=R*(.93 if j%2==0 else .90); P.append(tubo([ax(R*.24,0),ax(R*.5,.0),ax(s,0)],[R*.012,R*.010,R*.006],4))
        for k,rr in enumerate((.31,.41,.51,.61,.72,.83)):
            w=R*(.098+.030*k*(k<3)+.030*(k>2))
            for d in(-1,1):
                c=ax(R*rr,d*w*.52); t=np.linspace(0,1,NC); an=t*2*np.pi*1.15*d; rad=w*.46*(1-t)**.7+w*.07; e=a0+(math.pi if False else 0); u=np.array([math.sin(e),0,math.cos(e)]); v_=np.array([math.cos(e),0,-math.sin(e)]); Q=c-u[None]*(np.cos(an)*rad)[:,None]+v_[None]*(np.sin(an)*rad)[:,None]; P.append(tubo(Q,np.linspace(R*.0250,R*.016,len(Q)),4)); RN==2 or P.append(esfera(Q[-1],R*.030,6,4)); RN in(1,2) or P.append(esfera(ax(R*(rr+.055),d*w*.98),R*.028,5,4)); RN in(1,2) or P.append(esfera(ax(R*(rr+.02),d*w*.30),R*.026,5,4))
        P.append(esfera(ax(s,0),R*.024,6,5)); [P.append(esfera(ax(s-R*.035,d*R*.034),R*.018,6,4)) for d in(-1,1)]
    P.append(torno_y(R)); 
    for r,w in((.245,.018),(.205,.012),(.165,.016)): an=np.radians(np.linspace(-140,140,NA)); P.append(tubo([pol(R*r,x,-.002) for x in an],R*w,5))
    for x in np.radians(np.linspace(-135,135,31)): P.append(esfera(pol(R*.285,x,-.003),R*.016,5,4))
    return junta(P)
def torno_y(R):   # placa central repujada
    v,f=torno([(R*.235,0,0),(R*.225,R*.010,0),(R*.195,R*.014,1),(R*.165,R*.004,0),(R*.12,R*.004,1),(R*.07,R*.003,0),(R*.05,R*.004,0),(0.0001,R*.004,0)],32 if RN is None else (24,16,10)[RN],16,.03); return np.stack([v[:,0],-v[:,2]+.001,v[:,1]],1),f
def pomo(q=1.):   # plata: pie acampanado, nudo, vaso gallonado, tapa y cruz. Alto .165
    n=int(48*q); perf=[(.0305,0,0),(.0325,.0015,0),(.0325,.0040,0),(.0300,.0060,0),(.0290,.0085,0),(.0215,.0150,0),(.0120,.0210,0),(.0068,.0270,0),(.0058,.0320,0),(.0088,.0350,0),(.0092,.0375,0),(.0058,.0405,0),(.0050,.0500,0),(.0066,.0560,0),(.0110,.0600,1),(.0205,.0660,1),(.0268,.0745,1),(.0285,.0830,1),(.0270,.0905,1),(.0245,.0950,0),(.0268,.0965,0),(.0268,.0985,0),(.0240,.1000,0),(.0225,.1050,1),(.0165,.1130,1),(.0095,.1185,1),(.0058,.1215,0),(.0050,.1250,0),(.0082,.1290,0),(.0082,.1320,0),(.0045,.1360,0),(.0022,.1390,0),(.0,.1395,0)]
    L=[torno(perf,n,12,.045)]; bx=lambda a,b:(np.array([[x,y,z] for x in(a[0],b[0]) for y in(a[1],b[1]) for z in(a[2],b[2])]),[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); L+=[bx((-.0016,-.0014,.1375),(.0016,.0014,.1640)),bx((-.0085,-.0014,.1510),(.0085,.0014,.1540))]; return junta(L)
def pendiente(q=1.):  # oro: boton, cuerpo calado y colgantes. Alto ~.036 (hacia -Z)
    L=[esfera((0,0,0),.0034),tubo([(0,0,-.003),(0,0,-.008)],.0008,4)]; t=np.linspace(0,2*np.pi,15); L.append(tubo(np.stack([np.cos(t)*.0062,0*t,-.0145+np.sin(t)*.0068],1),.0011,4,False)); L.append(esfera((0,0,-.0145),.0028)); [L.append(esfera((x,0,-.0145+z),.0013,5,4)) for x,z in((-.0062,0),(.0062,0),(0,-.0068),(-.0045,-.0048),(.0045,-.0048))]
    for x,l in((-.0045,.0085),(0,.0120),(.0045,.0085)): z0=-.0205; L.append(tubo([(x,0,z0),(x,0,z0-l)],.0006,4)); L.append(esfera((x,0,z0-l-.0015),.0017,6,5,(1,1,1.6)))
    return junta(L)
PASO=[1,1]
def figura(who,lev=2,res=4096,sub=1):
    G=Fig(); M=mats(); D=pickle.load(open(f'cuerpo_{who}.pkl','rb')); R=pickle.load(open(f'ropa_{who}.pkl','rb')); W=np.array(D['M']['head']); Js=D['J']; z0=D['z0']; dom=np.array(D['dom'])
    ob,FD=pelo.todo(who,lev,res,1.,T[:-1]); G.FD=FD; eyes=FD['eyes']; Mt=np.array(D['M']['spine01'] if 'spine01' in D['M'] else D['M']['spine02'])
    ap=lambda A,v:v@A[:3,:3].T+A[:3,3]
    def posa(v):   # la cabeza es rigida; el arranque del cuello y las puntas del pelo siguen al torso
        h=v[:,2]-eyes[2]; k=np.clip((h+.215)/.125,0,1); k=k*k*(3-2*k); return ap(W,v)*k[:,None]+ap(Mt,v)*(1-k[:,None])
    G.posa=posa; piel=ob[0]
    for o in ob: setV(o,posa(V(o)))
    cu='azul' if who=='mag' else 'verde'; out=list(ob)
    # tejidos en rejilla
    N={}
    def rej(k,m,cerr):
        x,F,(nt,nu),u=R[k]['x'],R[k]['F'],R[k]['g'],R[k]['u'].reshape(*R[k]['g'],2); X=x.reshape(nt,nu,3); n=vn(x,F); 
        if not exterior(x,F): n=-n; 
        U=u.copy()
        if cerr:   # costura: ultima columna repetida
            pas=(u[:,1]-u[:,0])[:,None]; w=u[:,-1:]+pas; U=np.concatenate([u,w],1)
        ri=np.unique(np.r_[np.arange(0,nt,PASO[0] if nt>60 else max(1,PASO[0]//2)),nt-1]); ci=np.arange(0,nu,PASO[1] if nu>60 else max(1,PASO[1]//2)); ci=ci if cerr else np.unique(np.r_[ci,nu-1]); cu_=np.r_[ci,nu] if cerr else ci; n=n.reshape(nt,nu,3)
        if k in('capa','delante'): return X,n,U,ri,ci
        return X[ri][:,ci],n[ri][:,ci],U[ri][:,cu_]
    def gira(X,U,F): return X
    X,Nf,U=rej('falda',cu,True); Xf_=X; G.falda=malla('Tunica_falda_'+who,X,U/.5,M[cu],True); out.append(G.falda)
    b=R['blusa']; x,F=b['x'].copy(),b['F']
    from scipy.spatial import cKDTree
    for l in b['L']['sisas']:   # borde de la sisa remetido para que la costura no sobresalga
        c_=x[l].mean(0); ou_=np.array([np.sign(c_[0]),0.,-.12]); d_=cKDTree(b['x'][l]).query(b['x'])[0]; w_=np.clip(1-d_/.040,0,1)**1.4; e_=c_-x; e_-=(e_@ou_)[:,None]*ou_/(ou_@ou_); x+=w_[:,None]*(rnorm(e_)*.013-ou_*.006)
    R['blusa']['x']=x; n=vn(x,F); n=n if exterior(x,F) else -n; uv=np.stack([np.arctan2(x[:,1],x[:,0])*.16,x[:,2]],1)/.5
    fa=uv[F]; w=np.ptp(fa[...,0],axis=1)>.5; per=2*np.pi*.16/.5; fa[w]=np.where(fa[w][...,0:1]<0,fa[w]+[per,0],fa[w]); o=mesh('Tunica_cuerpo_'+who,x,F,fa.reshape(-1,2)); setmat(o,M[cu]); out.append(o); G.blusa=o
    bv=BVHTree.FromPolygons([tuple(p) for p in x],[tuple(int(i) for i in f) for f in F]); nb=n
    def sobre(P,off):   # proyecta puntos a la superficie del cuerpo de la tunica
        Q=np.empty_like(P); Nn_=np.empty_like(P)
        for i,p in enumerate(P):
            h=bv.find_nearest(Vector(p)); q=np.array(h[0]); f=F[h[2]]; m=rnorm(nb[f].mean(0)); Q[i]=q+m*off; Nn_[i]=m
        return Q,Nn_
    for s in 'RL':
        X,Nm,U=rej('manga'+s,cu,True); from scipy.ndimage import gaussian_filter1d as gg; Xs=gg(gg(X,4,axis=0,mode='nearest'),2.5,axis=1,mode='wrap'); wq=np.exp(-(np.arange(len(X))/9.)**2)[:,None,None]; X=X*(1-wq)+Xs*wq; ou_=np.array([np.sign(Js['upperarm01.'+s][0]),0.,-.12]); fi_=np.clip(1-np.linspace(0,1,len(X))/.10,0,1)**1.5; X=X-ou_*(.014*fi_)[:,None,None]; o=malla(f'Tunica_manga_{s}_{who}',X,U/.5,M[cu],True); out.append(o)
        fr,nf=franja(X,Nm,.058 if who=='mag' else .046,6); out.append(cinta_borde(f'Galon_manga_{s}_{who}',fr,nf,6,'cadeneta' if who=='mag' else 'blonda',M['oro'],True,rev=who=='sj'))
        if who=='mag':  # puno de encaje asomando
            d=rnorm(X[-1]-X[-4]); cen=X[-1].mean(0); rd=rnorm(X[-1]-cen); L=np.stack([X[-3]*(1-t)+X[-1]*t-rd*.003+d*(.030*max(0,(t-.0))) for t in np.linspace(0,1,4)]); out.append(cinta_borde(f'Encaje_manga_{s}_mag',L,rnorm(np.cross(np.gradient(L,axis=1),np.gradient(L,axis=0))),4,'encaje',M['oro'],True,off=0.))
        else:           # puno de camisa
            e,w_=Js['lowerarm01.'+s],Js['wrist.'+s]; ax=rnorm(w_-e); Ln=np.linalg.norm(w_-e); B=D['V']; ii=np.array(['lowerarm' in q or 'wrist' in q for q in dom])&np.array([q.endswith(s) for q in dom]); Bp=B[ii]-e; t=Bp@ax/Ln; k=(t>.82)&(t<1.03); rr=Bp[k]-(Bp[k]@ax)[:,None]*ax; e1=rnorm(np.cross(ax,[0,0,1.])); e2=np.cross(ax,e1); an=np.arctan2(rr@e2,rr@e1); rad=np.linalg.norm(rr,axis=1); nu=48; th=np.arange(nu)*2*np.pi/nu; rm=np.array([rad[np.abs((an-a+np.pi)%(2*np.pi)-np.pi)<.35].max() if (np.abs((an-a+np.pi)%(2*np.pi)-np.pi)<.35).any() else rad.max() for a in th]); from scipy.ndimage import gaussian_filter1d as g1; rm=g1(rm,3,mode='wrap')+.0045; cd=np.stack([e+ax*Ln*q+(np.cos(th)[:,None]*e1+np.sin(th)[:,None]*e2)*(rm*f)[:,None] for q,f in((.84,1.0),(.88,1.01),(.93,1.02),(1.0,1.02),(1.045,1.02),(1.05,1.0),(1.045,.97),(.98,.97))]); L_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(cd,axis=0),axis=2).mean(1))]; U=np.stack([np.tile(np.arange(nu+1)/nu*2.,(8,1)),np.repeat(L_[:,None]/.1,nu+1,1)],-1); out.append(malla(f'Camisa_puno_{s}_sj',cd,U,M['lienzo'],True))
    # cenidor
    c=R['cinto']; th=c['th'][::4]; Rr=c['R'][::4]; zc=c['z']; hw=(.040,.034) if who=='mag' else (.021,.019); Pp=[]; Fx=R['falda']['x'].reshape(*R['falda']['g'],3)
    from scipy.ndimage import maximum_filter1d,gaussian_filter1d as g1
    def radio(P,z,tol):
        k=np.abs(P[:,2]-z)<tol; a=np.arctan2(P[k,1]-c['c'][1],P[k,0]-c['c'][0]); r=np.hypot(P[k,1]-c['c'][1],P[k,0]-c['c'][0]); o_=np.zeros(len(th)); j=((a%(2*np.pi))/(2*np.pi)*len(th)).astype(int)%len(th); np.maximum.at(o_,j,r); return o_
    zs=np.linspace(zc+hw[0],zc-hw[1],7); 
    for z in zs: r=np.maximum(Rr+.002,np.maximum(radio(x,z,.008),radio(R['falda']['x'],z,.008)*(1 if z>zc-.02 else .985))); r=np.minimum(r,Rr+.012); r=g1(maximum_filter1d(r,5,mode='wrap'),4,mode='wrap')+.0025; Pp.append(np.stack([c['c'][0]+r*np.cos(th),c['c'][1]+r*np.sin(th),0*th+z],1))
    Pp=np.array(Pp); Nn2=np.broadcast_to(np.stack([np.cos(th),np.sin(th),0*th],1),Pp.shape); out.append(cinta_borde('Cenidor_'+who,Pp,Nn2,7,'roleos' if who=='mag' else 'cinta',M['oro'],True,off=.001))
    # la tela queda cenida bajo el cinturon
    for o in(G.falda,G.blusa):
        v=V(o); a=np.arctan2(v[:,1]-c['c'][1],v[:,0]-c['c'][0])%(2*np.pi); r=np.hypot(v[:,1]-c['c'][1],v[:,0]-c['c'][0]); i=(np.round(a/(2*np.pi)*len(th)).astype(int))%len(th); zi=np.clip((zs[0]-v[:,2])/(zs[0]-zs[-1])*6,0,6); lim=np.stack([np.interp(zi,[0,6],[0,0])]*1)[0]*0; rp=np.hypot(Pp[...,0]-c['c'][0],Pp[...,1]-c['c'][1]); lim=rp[np.round(zi).astype(int),i]-.0022; k=(v[:,2]<zs[0]-.001)&(v[:,2]>zs[-1]+.001)&(r>lim); f=np.where(k,lim/np.maximum(r,1e-6),1.); v[:,0]=c['c'][0]+(v[:,0]-c['c'][0])*f; v[:,1]=c['c'][1]+(v[:,1]-c['c'][1])*f; setV(o,v)
    # galon del bajo
    fr,nf=franja(Xf_,Nf,.088 if who=='mag' else .055,7); out.append(cinta_borde('Galon_bajo_'+who,fr,nf,7,'cadeneta' if who=='mag' else 'blonda',M['oro'],True))
    # escote
    lz=lazo_ord(x,b['L']['cuello']); cn=lz.mean(0); 
    dh=lz-cn; dh[:,2]=0; dh=rnorm(dh); fr_=-dh[:,1]; ang=np.degrees(np.arccos(np.clip(fr_,-1,1)))
    def banda(w,k,off,base=lz):
        A=[base]; cur=base.copy()
        for j in range(1,k): 
            q=cur+(dh*.55+np.array([0,0,-.45]))*(w/(k-1))[:,None]; q,_=sobre(q,off); A.append(q); cur=q
        A[0],_=sobre(base,off); return np.array(A)
    import bmesh; vp=V(piel); dp=vp-cn; a=np.arctan2(dp[:,1],dp[:,0]); al=np.arctan2(lz[:,1]-cn[1],lz[:,0]-cn[0]); j=np.argmin(np.abs((a[:,None]-al[None]+np.pi)%(2*np.pi)-np.pi),axis=1); fu=((np.hypot(dp[:,0],dp[:,1])>np.hypot(lz[j,0]-cn[0],lz[j,1]-cn[1])+.004)&(vp[:,2]<lz[j,2]+.030))|(vp[:,2]<lz[j,2]-.035); bm=bmesh.new(); bm.from_mesh(piel.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[f for f in bm.faces if all(fu[q.index] for q in f.verts)],context='FACES'); bm.to_mesh(piel.data); bm.free(); limpia_sueltos(piel)
    if who=='mag':
        w=.044+.034*np.exp(-(ang/17)**2)+.006*np.exp(-(ang/50)**2); B_=banda(w,6,.0030); nn=np.stack([sobre(q,0)[1] for q in B_]); out.append(cinta_borde('Blonda_escote_mag',B_,nn,6,'blonda',M['oro'],True,off=.0004))
        up=np.stack([lz-dh*(.013*t)+np.array([0,0,.007*t-.001])+(1-t)*np.array([0,0,.001]) for t in np.linspace(1,0,4)]); out.append(cinta_borde('Encaje_escote_mag',up,np.broadcast_to(np.array([0,0,1.]),up.shape),4,'encaje',M['oro'],True,off=.0005,rev=True))
    else:
        k=ang>62; i0=np.where(k)[0]; ro=np.argmax(np.diff(np.r_[i0,i0[0]+len(ang)])); idx=np.roll(i0,-(ro+1)); w=np.full(len(lz),.046); B_=banda(w,6,.0026)[:,idx]; nn=np.stack([sobre(q,0)[1] for q in B_]); out.append(cinta_borde('Blonda_cuello_sj',B_,nn,6,'blonda',M['oro'],False,off=.0002))
        # pechera trazada: plano de la foto -> superficie, 1900 px/m
        f0=lz[np.argmin(ang)]; nx,ny=61,97; px=np.linspace(0,360,nx); py=np.linspace(0,585,ny); esc=1/2150.; XX=f0[0]+(px-180)*esc; ZZ=f0[2]-(py-95)*esc; Yv=np.full((ny,nx),np.nan)
        for a in range(ny):
            for e_ in range(nx):
                h=bv.ray_cast(Vector((XX[e_],-.6,ZZ[a])),Vector((0,1,0)),1.); Yv[a,e_]=h[0][1] if h[0] is not None else np.nan
        ok=~np.isnan(Yv)&(Yv<.05); from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as gf; ii=edt(~ok,return_distances=False,return_indices=True); Y=Yv[tuple(ii)]; from scipy.ndimage import minimum_filter; Y=np.minimum(gf(minimum_filter(Y,3),1.6),Y+.004)-.0036
        a=cv2.imread(T+'oro_col.png',-1)[...,3]; u0,u1,v0,v1=FIL['pechera']; uu=u0+(py/585)*(u1-u0); vv=v0+(px/360)*(v1-v0); Up=np.stack([np.repeat(uu[:,None],nx,1),np.repeat(vv[None],ny,0)],-1); P=np.stack([np.repeat(XX[None],ny,0),Y,np.repeat(ZZ[:,None],nx,1)],-1); id_=np.arange(ny*nx).reshape(ny,nx); Fp=[];Lp=[]
        for r_ in range(ny-1):
            for q in range(nx-1):
                x0,x1=int(uu[r_]*4096),int(uu[r_+1]*4096)+1; y0,y1=int((1-vv[q+1])*4096),int((1-vv[q])*4096)+1
                if a[max(y0,0):y1,x0:x1].max()>100 and ok[r_:r_+2,q:q+2].all(): Fp.append((id_[r_,q],id_[r_+1,q],id_[r_+1,q+1],id_[r_,q+1])); Lp+=[Up[r_,q],Up[r_+1,q],Up[r_+1,q+1],Up[r_,q+1]]
        o=mesh('Pechera_sj',P.reshape(-1,3),Fp,np.array(Lp)); setmat(o,M['oro']); limpia_sueltos(o); out.append(o)
        # cuello de camisa
        pv=V(piel); pb=BVHTree.FromPolygons([tuple(p) for p in pv],[tuple(p.vertices) for p in piel.data.polygons]); hc=.036-.014*np.exp(-(ang/22)**2); Cc=[lz+[0,0,-.012]-dh*.004,lz+[0,0,.002]-dh*.006]
        nk=np.array(Js['neck01'])*.5+np.array(Js['head'])*.5; tp=[]
        for p,d_,h_ in zip(lz,dh,hc):
            z=p[2]+h_; c0=np.array([nk[0]*.6+cn[0]*.4,nk[1]*.6+cn[1]*.4,z]); h=pb.ray_cast(Vector(c0),Vector(d_),.2); r=(np.array(h[0])-c0)@d_ if h[0] is not None else .06; tp.append(c0+d_*(r+.0055))
        tp=g1(np.array(tp),4,axis=0,mode='wrap'); Cc+=[Cc[1]*(1-t)+tp*t-dh*(.004*math.sin(math.pi*t)) for t in(.35,.7,1.)]; Cc.append(tp-dh*.0022+[0,0,.0008]); Cc.append(tp-dh*.0042-[0,0,.006]); Cc=np.array(Cc); U=np.stack([np.tile(np.arange(len(lz)+1)/len(lz)*4,(len(Cc),1)),np.repeat(np.arange(len(Cc))[:,None]*.1,len(lz)+1,1)],-1); out.append(malla('Camisa_cuello_sj',Cc,U,M['lienzo'],True))
    def aparta():   # el pelo cae por fuera de la tunica y del manto: se empuja hacia delante (mechones) o hacia atras (melena)
        from scipy.ndimage import maximum_filter,gaussian_filter as gf,map_coordinates
        CL=np.vstack([R['blusa']['x'],R['mangaL']['x'],R['mangaR']['x'],R['capa']['x']]+([R['delante']['x']] if 'delante' in R else [])); hz=[o for o in ob if o.name.startswith('Cabello')][0]; v=V(hz); y_=np.array(Js['neck01'])[1]+.01; z1=lz[:,2].max()+.035; nx,nz=60,60; X0=-.24; hx=.48/nx; hz_=.36/nz; bx=lambda q:np.clip(((q[:,0]-X0)/hx).astype(int),0,nx-1); bz=lambda q:np.clip(((z1-q[:,2])/hz_).astype(int),0,nz-1)
        for sg,mar,yc in((-1,.012,y_-.040),(1,.012,y_)):
            c=CL[(sg*(CL[:,1]-y_)>-.02)&(CL[:,2]<z1)&(CL[:,2]>z1-.36)&(np.abs(CL[:,0])<.24)]; lat=(sg*(v[:,1]-yc)>=0)&(v[:,2]<z1); C=np.full((nx,nz),-1.); np.maximum.at(C,(bx(c),bz(c)),sg*c[:,1]); H=np.full((nx,nz),-1.); np.maximum.at(H,(bx(v[lat]),bz(v[lat])),sg*v[lat,1]); C=maximum_filter(C,3); w=(H>-1).astype(float); dl=np.where((H>-1)&(C>-1),np.clip(C+mar-H,0,.10),0); dl=maximum_filter(dl,3); dl=gf(dl,1.5); d=map_coordinates(dl,[(v[:,0]-X0)/hx-.5,(z1-v[:,2])/hz_-.5],order=1,mode='nearest'); bl=np.clip(sg*(v[:,1]-yc)/.02+.5,0,1)*(v[:,2]<z1)*np.clip((z1-v[:,2])/.03,0,1); v[:,1]+=sg*d*bl; print('pelo',sg,'max mm',round(float((d*bl).max()*1000),1))
        setV(hz,v)
    aparta()
    # mantos
    for k in('delante','capa'):
        if k not in R: continue
        X,Nm,U,ri_,ci_=rej(k,None,False); nt_,nu_=X.shape[:2]; tt=np.linspace(0,1,nt_)[:,None]; bw=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X[nt_//3],axis=0),axis=1))][None]; rg=np.random.default_rng(5); kn=np.linspace(0,1,40); wb=np.interp(np.linspace(0,1,nu_),kn,rg.normal(0,1,40)); wb=g1(wb,4)[None]; fs=np.sin(2*np.pi*(bw/(.036 if who=='sj' else .044)+.45*wb+.35*np.sin(3*tt+wb))); fs=np.sign(fs)*np.abs(fs)**.8; amp_=(.0042 if who=='sj' else .0034)*(1-.65*tt)*np.clip(tt/.03,0,1)*(.6+.4*np.tanh(wb*1.5)); X=X+Nm*(np.clip(fs,-.35,1)*amp_)[...,None]; q_=X.reshape(-1,3); Nm=vn(q_,R[k]['F']); Nm=(Nm if exterior(q_,R[k]['F']) else -Nm).reshape(nt_,nu_,3)
        
        X,Nm,U=X[ri_][:,ci_],Nm[ri_][:,ci_],U[ri_][:,ci_]
        if who=='sj': d=(U[-1:,:,1]-U[...,1])/1.44; U=np.stack([U[...,0]/.72+(.37 if k=='delante' else 0),d+.002],-1)
        else: U=U/.36
        o=malla(('Manto_' if k=='capa' else 'Manto_delantero_')+who,X,U,M['raso' if who=='sj' else 'brocado']); out.append(o)
        if who=='sj' and k=='capa':
            for q,nm in((0,'A'),(1,'B')): A=X.transpose(1,0,2); An=Nm.transpose(1,0,2); A,An=(A,An) if q else (A[::-1],An[::-1]); r0=0 if q else int(A.shape[1]*.24); A,An=A[:,r0:],An[:,r0:]; fr,nf=franja(A,An,.030,4); out.append(cinta_borde(f'Orla_vertical_{nm}_sj',fr,nf,4,'cinta',M['oro'],False,off=.0012))
    # manos y pies
    Bv,BF=D['V'],D['F']; kh=np.array([('wrist' in q or 'finger' in q or 'metacarpal' in q or 'lowerarm02' in q) for q in dom]); kf=np.array([('foot' in q or 'toe' in q or 'lowerleg02' in q) for q in dom]); G.mano={}
    for nm,kk in(('Mano_R',kh&np.array([q.endswith('R') for q in dom])),('Mano_L',kh&np.array([q.endswith('L') for q in dom])),('Pie_R',kf&np.array([q.endswith('R') for q in dom])),('Pie_L',kf&np.array([q.endswith('L') for q in dom]))):
        fs=[f for f in BF if all(kk[i] for i in f)]; u=np.unique([i for f in fs for i in f]); mp={int(a):i for i,a in enumerate(u)}; o=mesh(f'{nm}_{who}',Bv[u],[tuple(mp[int(i)] for i in f) for f in fs]); d0=dom[u]; subsurf(o,2 if 'Mano' in nm else 1); encarna(o,who,nm,Js,D['JT']); out.append(o); G.mano[nm]=o
    # rafaga
    vw='b' if who=='sj' else 'c'; cc=FD['c'][vw]; Rm=Ro.from_rotvec(cc[:3]).as_matrix(); 
    if who=='sj': pxc,Rpx=(547,288),253
    else: pxc,Rpx=(478.5,512),84
    dep=.140 if who=='sj' else .150; ys=eyes[1]+dep; d0=1/cc[6]; cp=eyes+Rm.T@np.array([0,-d0,0]); ry=Rm.T@np.array([(pxc[0]-cc[4])/cc[3],d0,-(pxc[1]-cc[5])/cc[3]]); t=(ys-cp[1])/ry[1]; ce=cp+ry*t; ce=eyes+np.array([-.028,.123,.142]) if who=='sj' else ce; zz=1+cc[6]*(Rm@(ce-eyes))[1]; Rr_=Rpx*zz/cc[3]; print('rafaga',who,'centro rel ojos',(ce-eyes).round(3),'radio',round(Rr_,3)); v,f=rafaga(min(max(Rr_,.12),.17)); X_=Rm.T@[1.,0,0]; Zf=Rm.T@[0,0,1.]; Yf=Rm.T@[0,1.,0]
    v=ce+v[:,:1]*X_+v[:,1:2]*Yf+v[:,2:]*Zf; o=mesh('Rafaga_'+who,ap(W,v),f); setmat(o,M['rafoga']); out.append(o)
    if who=='mag':
        # pendientes en los lobulos
        pv=V(piel); la=orejas(FD); 
        for s,p in la.items(): v,f=pendiente(); pw=ap(W,p[None])[0]; o=mesh(f'Pendiente_{s}_mag',v*1.12+pw+np.array([0,0,-.003]),f); setmat(o,M['orofino']); out.append(o)
        # pomo en la mano izquierda: vastago entre pulgar e indice
        J2=lambda n:np.array(Js[n]); a=J2('finger1-3.L')*.5+np.array(D['JT']['finger1-3.L'])*.5; b2=J2('finger2-2.L')*.6+J2('finger2-3.L')*.4; g=(a+b2)/2; v,f=pomo(); ax=rnorm(np.array([.07,-.24,1.])); e1=rnorm(np.cross([0,1.,0],ax)); e2=np.cross(ax,e1); v=(v-[0,0,.031])*.92; v=g+v[:,:1]*e1+v[:,1:2]*e2+v[:,2:]*ax; o=mesh('Pomo_mag',v,f); setmat(o,M['plata']); out.append(o); print('pomo',g.round(3))
    # peana propia, octogonal y jaspeada (altar): .52 x .36 x .11
    ct=np.array([(V(G.mano['Pie_R'])[:,0].min()+V(G.mano['Pie_L'])[:,0].max())/2,(V(G.mano['Pie_R'])[:,1].min()+V(G.mano['Pie_L'])[:,1].max())/2,z0]); a_,b_,c_=.262,.185,.085; oc=np.array([(-a_+c_,-b_),(a_-c_,-b_),(a_,-b_+c_),(a_,b_-c_),(a_-c_,b_),(-a_+c_,b_),(-a_,b_-c_),(-a_,-b_+c_)]); an=[(-HP,1.),(-.016,.985),(-.0145,.975),(-.0125,.975),(-.011,.985),(-.004,.972),(0,.955)]; per=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.vstack([oc,oc[:1]]),axis=0),axis=1))]; Pv=[];Pf=[];Pu=[];Fv=[];Ff=[]
    for i in range(6):
        for j in range(8):
            q=[np.r_[oc[j]*an[i][1],an[i][0]],np.r_[oc[(j+1)%8]*an[i][1],an[i][0]],np.r_[oc[(j+1)%8]*an[i+1][1],an[i+1][0]],np.r_[oc[j]*an[i+1][1],an[i+1][0]]]; D_=(Fv,Ff) if i==2 else (Pv,Pf); k=len(D_[0]); D_[0].extend(q); D_[1].append((k,k+1,k+2,k+3)); Pu.extend([(per[j]/.5,an[i][0]/.5),(per[j+1]/.5,an[i][0]/.5),(per[j+1]/.5,an[i+1][0]/.5),(per[j]/.5,an[i+1][0]/.5)] if i!=2 else [])
    for z,inv in((0,0),(-HP,1)): k=len(Pv); s_=.955 if not inv else 1.; Pv.extend([np.r_[p*s_,z] for p in oc]); Pf.append(tuple(range(k,k+8))[::-1 if inv else 1]); Pu.extend([(p[0]*s_/.5+.5,p[1]*s_/.5+.5) for p in (oc[::-1] if inv else oc)])
    o=mesh('Peana_'+who,np.array(Pv)+ct,Pf,np.array(Pu+[(0,0)]*0),smooth=False); setmat(o,M['jaspe']); out.append(o); o=mesh('Peana_filete_'+who,np.array(Fv)+ct,Ff,smooth=False); setmat(o,M['filete']); out.append(o)
    for o in out:
        v=V(o); v[:,2]-=z0-HP; setV(o,v)
    G.ob=out; G.z0=z0; G.W=W; G.D=D; return G
def limpia_sueltos(o):
    import bmesh; b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.delete(b,geom=[v for v in b.verts if not v.link_faces],context='VERTS'); b.to_mesh(o.data); b.free()
def orejas(FD):
    P=FD['P']; e=FD['eyes']; r={}
    for s,sg in(('R',-1),('L',1)):
        k=(P[:,0]*sg>.058)&(P[:,2]<e[2]-.010)&(P[:,2]>e[2]-.060)&(P[:,1]>e[1]+.055)&(P[:,1]<e[1]+.115); q=P[k]; hi=q[q[:,0]*sg>np.percentile(q[:,0]*sg,55)]; r[s]=hi[np.argmin(hi[:,2])]+[sg*.002,-.002,0]
    return r
def encarna(o,who,nm,J,JT):   # policromia de manos y pies: base, frescores en nudillos y yemas, unas claras
    v=V(o); n=Nn(o); base=np.array((224,203,178.) if who=='mag' else (208,182,150.)); col=np.tile(base,(len(v),1)); rj=np.array((214,150,132.)); s=nm[-1]
    if 'Mano' in nm:
        for f in range(1,6):
            for ph,a,w in((1,.45,.013),(2,.40,.010),(3,.25,.008)): 
                p=np.array(J[f'finger{f}-{ph}.{s}']); d=np.linalg.norm(v-p,axis=1); col+=(rj-col)*(np.exp(-(d/w)**2)*a)[:,None]
            t=np.array(JT[f'finger{f}-3.{s}']); h=np.array(J[f'finger{f}-3.{s}']); d=np.linalg.norm(v-t,axis=1); col+=(rj-col)*(np.exp(-(d/.012)**2)*.45)[:,None]
            # una: dorso de la ultima falange
            u=(t-h)/np.linalg.norm(t-h); L=np.linalg.norm(t-h); al=(v-h)@u/L; m2=np.array(J[f'finger{max(f,2)}-1.{s}']); wr=np.array(J['wrist.'+s]); a5=np.array(J['finger5-1.'+s])-np.array(J['finger2-1.'+s]); dr=np.cross(a5,np.array(J['finger3-1.'+s])-wr); dr=dr/np.linalg.norm(dr); 
            pal=np.array(J['finger3-2.'+s])-np.array(J['finger3-1.'+s]); 
            k=np.linalg.norm(v-h-np.clip((v-h)@u,0,L)[:,None]*u,axis=1)<.014; 
            G_=SIG.setdefault((who,s),None); 
            if G_ is None: SIG[(who,s)]=G_=1 if s=='R' else -1
            dd=dr*G_; dd=dd-u*(dd@u); dd/=np.linalg.norm(dd)
            if f==1: dd=np.cross(u,np.cross(dd,u)); 
            w=np.clip((n@dd-.62)/.12,0,1)*np.clip((al-.42)/.08,0,1)*np.clip((1.12-al)/.05,0,1)*k; col+=(np.array((236,206,192.))-col)*(w*.85)[:,None]
    else:
        for f in range(1,6):
            q=f'toe{f}-{2 if f==1 else 3}.{s}'; 
            if q in JT: d=np.linalg.norm(v-np.array(JT[q]),axis=1); col+=(rj-col)*(np.exp(-(d/.016)**2)*.4)[:,None]
        d=np.linalg.norm(v-np.array(J['foot.'+s]),axis=1); col+=(rj-col)*(np.exp(-(d/.03)**2)*.25)[:,None]
    at=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); c=col/255; x=np.ones((len(v),4),np.float32); x[:,:3]=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); at.data.foreach_set('color',x.ravel()); o.data.color_attributes.active_color=at; setmat(o,mat('Encarnadura_'+who,vcol='Col',rough=.38,coat=.22,coatr=.15))
SIG={}; HP=.110
def luces(k=1.): world((1,1,1),.36); light((-1.6,-2.6,2.9),(0,0,1.),.9,74*k,(1,.97,.92)); light((2.1,-2.0,1.7),(0,0,1.),1.1,30*k,(1,.98,.95)); light((.6,2.3,2.6),(0,0,1.2),.8,60*k)
if __name__=='__main__':
    ims=[]
    for who in sys.argv[1:]:
        reset(); G=figura(who,2,4096); pickle.dump(dict(W=G.W,z0=G.z0),open(f'fig_{who}.pkl','wb')); bpy.ops.wm.save_as_mainfile(filepath=f'/home/claude/sjm/fig_{who}.blend',compress=False); luces(); print(who,{o.name:len(tris(o)[0]) for o in G.ob})
        if os.environ.get('RAP'): continue
        for (x,y,z),t,l,w,h in(((-.3,-4.4,1.25),(0,0,.93),54,560,1180),((-4.2,-.9,1.3),(0,0,.93),54,560,1180),((.6,4.4,1.3),(0,0,.93),54,560,1180),((3.9,-1.9,1.3),(0,0,.93),54,560,1180)): look((x,y,z),t,l,w,h); render('t/k.png',w,h,24); ims.append(cv2.imread('t/k.png')[...,:3])
        look((-.25,-2.0,1.45),(0,0,1.33),75,1000,1000); render(f't/busto_{who}.png',1000,1000,40)
        cv2.imwrite(f't/monta_{who}.jpg',np.hstack(ims[-4:]))
