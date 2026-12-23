# Cabello como volumen: silueta y orden de mechones medidos en la foto frontal; profundidad sobre el craneo ajustado.
import cv2,numpy as np,pickle,os
def masc(who):
    f=cv2.imread('/home/claude/ref/rostros.jpg'); h=cv2.cvtColor(f,cv2.COLOR_BGR2HSV); L=cv2.cvtColor(f,cv2.COLOR_BGR2LAB)[...,0].astype(float); H,W=L.shape
    b=cv2.GaussianBlur(f,(0,0),3).astype(float); lum=b@[.114,.587,.299]; sat=b[...,2]-b[...,0]
    gc=np.full((H,W),cv2.GC_PR_BGD,np.uint8); gc[lum<72]=cv2.GC_PR_FGD; gc[lum<50]=cv2.GC_FGD; gc[lum>150]=cv2.GC_BGD
    face={'mag':[(200,258),(255,235),(330,215),(372,175),(395,215),(425,262),(470,280),(478,330),(470,470),(430,590),(400,650),(330,690),(260,665),(215,610),(165,520),(158,470),(190,360)],'sj':[(790,235),(900,200),(1010,212),(1050,290),(1064,420),(1060,560),(1040,600),(1050,660),(990,745),(900,690),(850,650),(812,600),(790,545),(748,520),(735,480),(760,470),(748,380)]}[who]
    cv2.fillPoly(gc,[np.array(face)],cv2.GC_BGD); x0,x1=(0,588) if who=='mag' else (592,1179); r=np.full((H,W),cv2.GC_BGD,np.uint8); r[:,x0:x1]=gc[:,x0:x1]
    m=np.zeros((1,65)),np.zeros((1,65)); cv2.grabCut(f,r,None,m[0],m[1],4,cv2.GC_INIT_WITH_MASK); k=((r==1)|(r==3)).astype(np.uint8)
    k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); k=cv2.morphologyEx(k,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(7,7))); n,l,s,_=cv2.connectedComponentsWithStats(k); k=np.isin(l,[i for i in range(1,n) if s[i,4]>2500]).astype(np.uint8); inv=1-k; n,l,s,_=cv2.connectedComponentsWithStats(inv); 
    for i in range(1,n):
        if s[i,4]<500: k[l==i]=1
    return k,f

from scipy.spatial.transform import Rotation as Ro
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf, binary_fill_holes, label
class Cam:
    def __init__(s,D): s.c=D['c']['a']; s.e=D['eyes']; s.R=Ro.from_rotvec(s.c[:3])
    def Y(s,v): return s.R.apply(v-s.e)
    def px(s,Y): z=1+s.c[6]*Y[...,1]; return np.stack([s.c[4]+s.c[3]*Y[...,0]/z,s.c[5]-s.c[3]*Y[...,2]/z],-1)
    def inv(s,px,py,d): z=1+s.c[6]*d; return np.stack([(px-s.c[4])*z/s.c[3],d,-(py-s.c[5])*z/s.c[3]],-1)
    def rest(s,Y): return s.R.inv().apply(Y)+s.e
def fondo(who,V,T,C,H,W,sg=1.):   # mapa de profundidad (cara cercana sg=1, lejana sg=-1)
    from bl import ras
    Y=C.Y(V); xy=C.px(Y); at=np.concatenate([Y[:,1:2]*sg],1); g,cov=ras(xy[T],at[T],W,H,z=True); return np.where(cov,g[...,0]*sg,np.nan)
def relieve(f,k,mm,p=(1.25,2.0,2.2),Lc=9,up=3):   # altura (mm) desde el claroscuro, regularizada a lo largo de cada veta
    H,W=k.shape; ys,xs=np.where(k>0); y0,y1,x0,x1=max(ys.min()-12,0),min(ys.max()+12,H),max(xs.min()-12,0),min(xs.max()+12,W); g=cv2.cvtColor(f[y0:y1,x0:x1],cv2.COLOR_BGR2GRAY).astype(np.float32); kk=k[y0:y1,x0:x1].astype(np.float32); g=cv2.resize(g,None,fx=up,fy=up,interpolation=cv2.INTER_CUBIC); w=(cv2.resize(kk,None,fx=up,fy=up,interpolation=cv2.INTER_LINEAR)>.5).astype(np.float32); L=np.log(np.clip(g,0,255)+12.); nb=lambda a,s:cv2.GaussianBlur((a*w).astype(np.float32),(0,0),s*up)/np.maximum(cv2.GaussianBlur(w,(0,0),s*up),1e-3)
    d=L-nb(L,20); sd=np.sqrt(nb(d*d,30)); cf=np.clip(sd/.20,0,1); d=np.clip(d/(sd+.10),-1.9,1.4)*w; d=d.astype(np.float32)
    q=nb(d,.8).astype(np.float32); gx=cv2.Sobel(q,cv2.CV_32F,1,0,ksize=5); gy=cv2.Sobel(q,cv2.CV_32F,0,1,ksize=5); Jx,Jy,Jz=[nb(a,2.6) for a in(gx*gx,gy*gy,gx*gy)]; th=.5*np.arctan2(2*Jz,Jx-Jy)+np.pi/2; tx,ty=np.cos(th).astype(np.float32),np.sin(th).astype(np.float32)
    h_,w_=d.shape; X0,Y0=np.meshgrid(np.arange(w_,dtype=np.float32),np.arange(h_,dtype=np.float32)); acc=d.copy(); n=1.; rm=lambda I,a,b:cv2.remap(I,a,b,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    for sg in(1,-1):
        X,Y=X0.copy(),Y0.copy(); vx,vy=tx*sg,ty*sg
        for t in range(int(Lc*up/2)):
            X=(X+vx*2).astype(np.float32); Y=(Y+vy*2).astype(np.float32); nx,ny=rm(tx,X,Y),rm(ty,X,Y); s_=np.where(nx*vx+ny*vy<0,-1,1).astype(np.float32); vx,vy=nx*s_,ny*s_; wt=np.exp(-(t/(Lc*up/4))**2); acc+=(rm(d,X,Y)*wt).astype(np.float32); n+=wt
    d=(acc/n*1.35).astype(np.float32); a=np.clip(nb(d,.35)-nb(d,1.9),-1,1); b=nb(d,1.9)-nb(d,6.5); c=nb(d,6.5)-nb(d,18.); R=(a*p[0]*1.5+b*p[1]+c*p[2])*mm*(.35+.65*cf)
    o=np.zeros((H,W),np.float32); o[y0:y1,x0:x1]=cv2.resize((R*w).astype(np.float32),(x1-x0,y1-y0),interpolation=cv2.INTER_AREA); cq=np.zeros((H,W),np.float32); cq[y0:y1,x0:x1]=cv2.resize(cf.astype(np.float32),(x1-x0,y1-y0),interpolation=cv2.INTER_AREA); return o,cq
def membrana(f0,fix,dom,it=3000):   # laplace con multigrid simple
    H,W=f0.shape; f=None
    for s in (16,8,4,2,1):
        h,w=(H+s-1)//s,(W+s-1)//s; g=lambda a:cv2.resize(a.astype(np.float32),(w,h),interpolation=cv2.INTER_AREA); wt=g(fix); val=g(np.where(fix>0,f0,0)*fix)/np.maximum(wt,1e-6); d=g(dom)>0; m=wt>.02
        f=(np.full((h,w),val[m].mean(),np.float32) if f is None else cv2.resize(f,(w,h),interpolation=cv2.INTER_LINEAR)); f=np.where(m,val,f).astype(np.float32); dd=d.astype(np.float32); K=np.array([[0,1,0],[1,0,1],[0,1,0]],np.float32); n=np.maximum(cv2.filter2D(dd,-1,K,borderType=cv2.BORDER_CONSTANT),1e-6)
        for _ in range(400 if s>1 else 120): q=cv2.filter2D(f*dd,-1,K,borderType=cv2.BORDER_CONSTANT)/n; f=np.where(m&(wt>.5),val,np.where(d,q,f)).astype(np.float32)
    return f
PV={'mag':dict(nuca=-.250,back=.016,esp=.010),'sj':dict(nuca=-.158,back=.018,esp=.012)}
def smn(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def volumen(who,V,T,D,h=.0013):
    from scipy.ndimage import maximum_filter1d,minimum_filter1d,gaussian_filter1d as g1; from skimage.measure import marching_cubes
    k,f=masc(who); C=Cam(D); p=PV[who]; pad=60; k=np.pad(k,pad); f=cv2.copyMakeBorder(f,pad,pad,pad,pad,cv2.BORDER_REPLICATE); H,W=k.shape; C.c=C.c.copy(); C.c[4]+=pad; C.c[5]+=pad; mm=C.c[3]/1000; c3,c4,c5,c6=C.c[3:7]
    S=fondo(who,V,T,C,H,W); B=fondo(who,V,T,C,H,W,-1.); full=np.zeros_like(k,bool)
    for q in range(H):
        z=np.where(k[q])[0]
        if len(z): full[q,z[0]:z[-1]+1]=True
    lo=np.array([-.17,-.13,-.40]); hi=np.array([.17,.20,.20]); n=((hi-lo)/h).astype(int); X=np.arange(n[0])*h+lo[0]; Y=np.arange(n[1])*h+lo[1]; Z=np.arange(n[2])*h+lo[2]
    # craneo en coordenadas de camara -> distancia
    from tela import SDF; Yv=C.Y(V); sk=SDF(.003,lo-.02,hi+.02); sk.surf(Yv,T,fill=False); 
    for q in range(sk.occ.shape[2]): sk.occ[:,:,q]=binary_fill_holes(sk.occ[:,:,q])
    sk.fin(.7); G=np.stack(np.meshgrid(X.astype(np.float32),Y.astype(np.float32),Z.astype(np.float32),indexing='ij'),-1); ds=sk.at(G.reshape(-1,3)).reshape(n).astype(np.float32)
    ax=C.Y(np.array([[0,C.e[1]+.098,C.e[2]+t] for t in np.linspace(-.45,.25,71)])); Ya=np.interp(Z,ax[:,2],ax[:,1]); Xa=np.interp(Z,ax[:,2],ax[:,0])
    zc=1+c6*Ya; row=np.clip((c5-c3*Z/zc).astype(int),0,H-1); any_=k[row].any(1); xl=np.where(any_,k[row].argmax(1),0).astype(float); xr=np.where(any_,W-1-k[row][:,::-1].argmax(1),0).astype(float); xl=(xl-c4)*zc/c3; xr=(xr-c4)*zc/c3; ztop=Z[any_].max(); zb=p['nuca']
    # melena trasera por debajo de los hombros: ancho constante que se estrecha
    ref=((Z>-.15)&(Z<-.10)) if who=='mag' else ((Z>-.095)&(Z<-.05)); zl=-.12 if who=='mag' else -.085; wl,wr=np.median(xl[ref]),np.median(xr[ref]); low=Z<zl; t=np.clip((zl-Z)/(zl-zb),0,1); tp=(.52 if who=='mag' else .12)*np.clip(t*1.25,0,1)**.8; mx=(wl+wr)/2; xl=np.where(low,mx+(wl-mx)*(1-tp),xl); xr=np.where(low,mx+(wr-mx)*(1-tp),xr); xl=np.where(any_|low,xl,0); xr=np.where(any_|low,xr,0)
    xl=g1(minimum_filter1d(xl,int(.012/h)),.004/h); xr=g1(maximum_filter1d(xr,int(.012/h)),.004/h); xm=(xl+xr)/2; w=np.maximum((xr-xl)/2,1e-4)
    # profundidad de cada rodaja segun el craneo
    occ=ds<0; mid=np.abs(X)<.03; yf=np.array([Y[occ[mid][:,:,q].any(0)].min() if occ[mid][:,:,q].any() else np.nan for q in range(n[2])]); yb=np.array([Y[occ[mid][:,:,q].any(0)].max() if occ[mid][:,:,q].any() else np.nan for q in range(n[2])]); zs=Z>-.04; ybm=np.nanmax(np.where(zs,yb,np.nan)); okf=~np.isnan(yf); yf=np.interp(Z,Z[okf],yf[okf]); yb=np.interp(Z,Z[okf],yb[okf])
    dm_=lambda R:np.sqrt(np.clip((ztop-Z)/R,1e-4,1)*(2-np.clip((ztop-Z)/R,0,1))); dome=dm_(.060); domf=dm_(.026 if who=='sj' else .042)
    af=np.maximum(Ya-yf+p['esp'],.02); af=np.where(Z>.03,np.maximum(af,.085),np.minimum(af,.105)); af=g1(af,.006/h)*domf; b=yb-Ya+p['back']; b=np.where(Z<-.02,np.interp(Z,[zb,-.12,-.02],[.074,.080,ybm-Ya[np.argmin(abs(Z+.02))]+p['back']]),b); b=g1(np.where(Z>.04,np.maximum(b,.07),b),.008/h)*dome
    w=np.minimum(w,w); x=G[...,0]; y=G[...,1]; d=np.where(y<Ya,af,b); r=np.sqrt(((x-xm)/w)**2+((y-Ya)/d)**2); phi=(1-r)*np.minimum(w,d); phi=np.minimum(phi,(Z-zb-.006*np.sin(x*180)-.004*np.sin(x*410+1))[...]).astype(np.float32)
    phi=np.maximum(phi,np.minimum(p['esp']*.65-ds,Z+.05))   # capa minima sobre el craneo
    # proyeccion de la mascara
    ws=(np.where(k>0,edt(k),-edt(k==0))/mm/1000).astype(np.float32); wf=(np.where(full,edt(full),-edt(~full))/mm/1000).astype(np.float32); zz=1+c6*y; mu=(c4+c3*x/zz).astype(np.float32); mv=(c5-c3*G[...,2]/zz).astype(np.float32); rs=lambda I:cv2.remap(I,mu.reshape(n[0],-1)[:, :],mv.reshape(n[0],-1),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).reshape(n) if n[1]*n[2]<32000 else np.stack([cv2.remap(I,mu[:,q],mv[:,q],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE) for q in range(n[1])],1)
    WS=rs(ws); WF=rs(wf); yl=Ya-.006; hombro=G[...,2]<-.095
    phi=smn(phi,np.maximum(WS,(y-yl)),.004); phi=np.where(hombro&(y>Ya-.005),phi,smn(phi,WF+.016*np.clip((y-Ya)/.07,0,1)**1.5,.004))
    tI=([-.45,-.046,-.026,.0,.02,.04,.055,.068],[.080,.078,.060,.041,.032,.024,.010,-.2]) if who=='mag' else ([-.45,-.062,-.040,-.015,.01,.034,.052,.078],[.086,.084,.068,.046,.037,.030,.022,-.2]); tD=([-.45,-.12,-.06,.0,.04,.055,.068],[.078,.062,.047,.037,.026,.012,-.2]) if who=='mag' else ([-.45,-.10,-.05,.0,.034,.052,.078],[.080,.064,.050,.040,.030,.022,-.2])
    on=.0025*np.sin(Z*160)+.0018*np.sin(Z*370+1); yI=np.interp(Z,*tI)+on; yD=np.interp(Z,*tD)-on; lado=np.clip((x-Xa)/.02+.5,0,1); yfl=yI*(1-lado)+yD*lado; xl_=np.clip((np.abs(x-Xa)-np.interp(Z,[-.03,.0,.046],[-.02,.030,.055]))/.014,0,1); yl3=-.12+(yfl+.12)*xl_; phi=smn(phi,(y-yl3)*.9,.007)
    if who=='mag':
        om=.027; q=np.minimum(np.minimum(om-ds,(wr-wl)/2*(1-.55*np.clip((-.115-Z)/.11,0,1)**.8)-np.abs(x-xm)-.004),np.minimum(Z-zb-.008*np.sin(x*150)-.004*np.sin(x*420+1),-.10-Z)); q=np.minimum(q,y-Ya+.005); phi=-smn(-phi,-q.astype(np.float32),.006)
    # mechones largos sobre el pecho (Magdalena) o sobre el hombro
    Sf=np.where(np.isnan(S),9.,S).astype(np.float32); z2=-(np.arange(H)-c5)/c3
    for sd in(0,1):
        m=np.zeros_like(k); cx=int(c4+c3*0); m[:, (slice(0,cx) if sd==0 else slice(cx,W))]=k[:, (slice(0,cx) if sd==0 else slice(cx,W))]; ro=np.where(m.any(1)&(z2<-.05))[0]
        if len(ro)==0: continue
        sm=np.array([np.percentile(Sf[q][m[q]>0],15) for q in ro]); sm=np.where(sm>5,np.nan,sm); zr=z2[ro]; g_=~np.isnan(sm); y0=np.interp(-.06,Z,Ya)-.022; ch=np.interp(zr,zr[g_][::-1],sm[g_][::-1]) if g_.sum()>5 else np.full(len(zr),y0); tt=np.clip((-.06-zr)/(.115 if who=='mag' else .12),0,1); tt=tt*tt*(3-2*tt); Dl=y0*(1-tt)+np.minimum(ch-(.017 if who=='mag' else .010),y0+(.0 if who=='mag' else .03))*tt; Dl=g1(Dl,12); Dz=np.interp(Z,zr[::-1],Dl[::-1])
        m2=m.copy(); m2[z2>-.045]=0; wm=(np.where(m2>0,edt(m2),-edt(m2==0))/mm/1000).astype(np.float32); WM=rs(wm); th=.013; th=th*np.clip((-.050-Z)/.04,.02,1).astype(np.float32); q=smn(WM,th*np.sqrt(np.clip(WM/.012,0,1)).astype(np.float32)-np.abs(y-Dz),.003); phi=-smn(-phi,-q,.006)
    phi=gf(phi.astype(np.float32),.9); lb,nn=label(phi>0); 
    if nn>1: cnt=np.bincount(lb.ravel())[1:]; phi=np.where(np.isin(lb,np.where(cnt>3000)[0]+1)|(phi<=0),phi,-.002)
    vv,ff,_,_=marching_cubes(phi,0.,spacing=(h,)*3); vv=vv+lo; return vv,ff[:,::-1],C,k,f,mm,dict(S=S,Ya=(Z,Ya),xm=(Z,xm))

def ruido(P,f,seed,oc=2):
    rng=np.random.default_rng(seed); o=0
    for k in range(oc): 
        for _ in range(3): d=rng.normal(size=3); d/=np.linalg.norm(d); o=o+np.sin(P@d*f*(1.9**k)*rng.uniform(.7,1.3)+rng.uniform(0,6.28))/(1.8**k)/3
    return o
def afina(V,F):
    from ropa import suav; from tela import edges
    V=suav(V,F,6); E=np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),axis=1); u,i=np.unique(E[:,0].astype(np.int64)*len(V)+E[:,1],return_inverse=True); a,b=u//len(V),u%len(V); m=(V[a]+V[b])/2; n=len(V); k=len(F); x,y,z=n+i[:k],n+i[k:2*k],n+i[2*k:]; F2=np.vstack([np.stack([F[:,0],x,z],1),np.stack([x,F[:,1],y],1),np.stack([z,y,F[:,2]],1),np.stack([x,y,z],1)]); V2=np.vstack([V,m]); return suav(V2,F2,3),F2
def detalle(who,vv,ff,C,k,f,mm,X,amp=1.):
    # normales
    a,b,c=vv[ff[:,0]],vv[ff[:,1]],vv[ff[:,2]]; fn=np.cross(b-a,c-a); n=np.zeros_like(vv); [np.add.at(n,ff[:,i],fn) for i in range(3)]; n/=np.linalg.norm(n,axis=1)[:,None]+1e-12
    vol=np.sum(a*np.cross(b,c)); n=n if vol>0 else -n
    R,d=relieve(f,k,1.*(1.12 if who=='sj' else .95)); wm=np.clip(edt(k)/mm/.8,0,1); R=(R*wm).astype(np.float32); p=C.px(vv); smp=lambda I:cv2.remap(I,pd(p[:,0]),pd(p[:,1]),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT).ravel()[:len(vv)]; pd=lambda a:np.pad(a.astype(np.float32),(0,-len(a)%256),constant_values=-99).reshape(-1,256)
    vd=vv+np.array([0,1/C.c[6],0]); vd/=np.linalg.norm(vd,axis=1)[:,None]; fc=-(n*vd).sum(1); Z,Ya=X['Ya']; ya=np.interp(vv[:,2],Z,Ya); xm=np.interp(vv[:,2],Z,X['xm'][1]); wf=np.clip((fc-.14)/.24,0,1)*np.clip((ya+.03-vv[:,1])/.03,0,1); wf=wf*wf*(3-2*wf)*np.clip(smp(d)*1.6,0,1); hf=smp(R)
    th=np.arctan2(vv[:,0]-xm,vv[:,1]-ya); z=vv[:,2]; sg=np.sign(th); q=(17 if who=='mag' else 14)/2/np.pi; Aw,Lz=(.34,.082) if who=='mag' else (.52,.058)
    def capa(seed,off):
        w=ruido(vv,28,seed)*.55; sl=-.75*sg*np.clip((.06-z)/.10,0,1)*np.clip(np.abs(th)-.9,0,1); ph=ruido(vv,14,seed+5)*2.2; e=(th+sl)*q+w+off+Aw*np.sin(2*np.pi*z/Lz+ph); u=e-np.floor(e); id_=np.floor(e); ln=np.sqrt(np.clip(1-(2*u-1)**2,0,1)); st=.5+.5*np.cos(2*np.pi*(u*4.6+.6*np.sin(z*60+id_*2.1))); st2=.5+.5*np.cos(2*np.pi*(u*11+np.sin(z*45+id_))); am=.55+.45*np.clip(ruido(vv,60,seed+3)*2,-1,1); return ln**.75*5.4+st*.85*ln*am+st2*.14*ln*am, np.sin(id_*12.9+seed)*1.5+ruido(vv,34,seed+9)*1.7
    zt=vv[:,2].max(); bt=np.clip((z-(zt-.062))/.034,0,1); bt=bt*bt*(3-2*bt); dx=vv[:,0]-xm
    def cima(seed,off): ph=ruido(vv,16,seed+5)*1.6; e=np.abs(dx)/.0190+ruido(vv,26,seed)*.5+off+.42*np.sin(2*np.pi*(vv[:,1]+.4*np.abs(dx))/.075+ph); u=e-np.floor(e); id_=np.floor(e); ln=np.sqrt(np.clip(1-(2*u-1)**2,0,1)); st=.5+.5*np.cos(2*np.pi*(u*4.6+.5*np.sin(vv[:,1]*70+id_*2.1))); return ln**.75*5.2+st*.8*ln,np.sin(id_*12.9+seed)*1.4+ruido(vv,34,seed+9)*1.6
    h1,o1=capa(3,0.); h2,o2=capa(8,.37); hp=np.maximum(h1+o1,h2+o2)-4.2
    t1,u1=cima(4,0.); t2,u2=cima(9,.4); ht=np.maximum(t1+u1,t2+u2)-4.0; hp=hp*(1-bt)+ht*bt
    h=hf*wf+hp*(1-wf); hc=np.clip(.5+(hf*wf*.30+(hp*(1-wf))*.17),0,1); return vv+n*(h*.001*amp)[:,None],hc
def color(g):
    lo=np.array((17,11,9.)); md_=np.array((50,32,26.)); hi=np.array((98,68,56.)); return np.where((g<.55)[:,None],lo+(md_-lo)*(g/.55)[:,None],md_+(hi-md_)*(np.clip((g-.55)/.45,0,1)[:,None]**1.5))
def barba(D,V,T,h=.0009):
    f=cv2.imread('/home/claude/ref/rostros.jpg'); H,W=f.shape[:2]; C=Cam(D); mm=C.c[3]/1000; lab=cv2.cvtColor(cv2.GaussianBlur(f,(0,0),1.2),cv2.COLOR_BGR2LAB).astype(float); k=np.zeros((H,W),np.uint8)
    Pm=np.array([(940,516),(915,530),(898,550),(885,572),(873,581),(864,577),(864,584),(872,592),(884,593),(898,587),(911,572),(923,557),(941,546),(962,536),(985,527),(1004,532),(1020,546),(1036,557),(1050,553),(1058,542),(1057,529),(1050,539),(1040,542),(1025,527),(1008,511),(990,502),(972,509),(960,512)],float); Pg=np.array([(908,624),(925,613),(950,608),(975,606),(1000,606),(1022,613),(1036,628),(1040,650),(1034,672),(1021,692),(1007,707),(1000,722),(995,739),(987,737),(975,723),(955,712),(932,700),(915,682),(905,660),(903,640)],float); k=np.zeros((H,W),np.uint8); [cv2.fillPoly(k,[q.astype(np.int32)],1) for q in(Pm,Pg)]
    s_=4; x0,y0,x1,y1=845,480,1075,755; k4=np.zeros(((y1-y0)*s_,(x1-x0)*s_),np.uint8); [cv2.fillPoly(k4,[((q-[x0,y0])*s_).astype(np.int32)],1) for q in(Pm,Pg)]; k4=(cv2.GaussianBlur(k4.astype(np.float32),(0,0),3)>.5).astype(np.uint8)
    S=fondo('sj',V,T,C,H,W); per=np.array([(900,625),(1045,625),(1045,760),(900,760)]); low=np.zeros((H,W),bool); low[604:760,890:1052]=True; smin=S[600:690,955:975]; sch=np.nanmin(S[640:690,940:1000]); S=np.where(low,np.minimum(np.nan_to_num(S,nan=9),sch+.010+np.clip((np.arange(H)[:,None]-690)/mm/1000,0,1)*.35),S); S=np.nan_to_num(S,nan=float(np.nanmedian(S[500:560,900:1040]))); S4=cv2.resize(S[y0:y1,x0:x1].astype(np.float32),None,fx=s_,fy=s_,interpolation=cv2.INTER_LINEAR); S4=cv2.GaussianBlur(S4,(0,0),8)
    d=edt(k4)/s_/mm/1000; yy,xx=np.mgrid[0:k4.shape[0],0:k4.shape[1]]; Yp=y0+(yy+.5)/s_-.5; Xp=x0+(xx+.5)/s_-.5; big=np.clip((Yp-598)/8,0,1); R1=.0045+.0125*big; t=np.sqrt(np.clip(1-(1-np.clip(d/R1,0,1))**2,0,1))*(.0046+.0105*big); R,_=relieve(f,k,1.,(2.2,1.1,.3)); ini=np.where(big>.5,(lambda q:.12+.88*q*q*(3-2*q))(np.clip((Yp-604)/52,0,1)),1.); t=t*ini; R4=cv2.resize(R[y0:y1,x0:x1],None,fx=s_,fy=s_,interpolation=cv2.INTER_CUBIC); fr=S4+.0012-t-R4*.00042*ini*np.clip(d/.0012,0,1)
    st_=2; g=np.zeros_like(k4,bool); g[::st_,::st_]=True; idf=-np.ones(k4.shape,int); m=(k4>0)&g; ys,xs=np.where(m); idf[ys,xs]=np.arange(len(ys)); P=C.inv(Xp[ys,xs],Yp[ys,xs],fr[ys,xs]); F=[]
    for y,x in zip(ys,xs):
        if y+st_<k4.shape[0] and x+st_<k4.shape[1]:
            q=[idf[y,x],idf[y+st_,x],idf[y+st_,x+st_],idf[y,x+st_]]
            if min(q)>=0: F.append(q)
    F=np.array(F); from collections import Counter; nF=len(P); Pb=C.inv(Xp[ys,xs],Yp[ys,xs],(np.maximum(S4,fr+.0006)+.0012+t*.95*big)[ys,xs]); E=Counter(); 
    for q in F: 
        for i in range(4): E[(q[i],q[(i+1)%4])]+=1
    side=[(b,a,a+nF,b+nF) for (a,b) in E if (b,a) not in E]; hc=np.clip(.66+R4[ys,xs]*.20,0,1); return C.rest(np.vstack([P,Pb])),np.vstack([F,F[:,::-1]+nF,np.array(side)]),np.r_[hc,hc*0]
def cabello(who,V,T,D,cache=True):
    from mechones import aplica
    fn=f'/home/claude/sjm/pelo_{who}.npz'
    if cache and os.path.exists(fn): z=np.load(fn); return aplica(who,D,z['v'].astype(float),z['f'],z['g'],V,T)
    vv,ff,C,k,f,mm,X=volumen(who,V,T,D,.0015); vv,ff=afina(vv,ff); vd,g=detalle(who,vv,ff,C,k,f,mm,X); v=C.rest(vd); np.savez(fn,v=v.astype(np.float32),f=ff.astype(np.int32),g=g.astype(np.float32)); return aplica(who,D,v,ff,g,V,T)
def objeto(nm,v,f,g,m):
    from bl import mesh,setmat; h=mesh(nm,v,f); at=h.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); x_=np.ones((len(g),4),np.float32); cc=color(g)/255; x_[:,:3]=np.where(cc<=.04045,cc/12.92,((cc+.055)/1.055)**2.4); at.data.foreach_set('color',x_.ravel()); h.data.color_attributes.active_color=at; setmat(h,m); return h
