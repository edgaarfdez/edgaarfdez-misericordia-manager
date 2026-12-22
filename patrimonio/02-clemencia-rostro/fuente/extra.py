from build import *
from scipy.spatial import cKDTree
V=d['V'];F=d['F'];T=tri(F);from R import normals
NV=normals(V,T);ou=d['ou'].astype(bool)&(d['intr']<.1);tr=cKDTree(V[ou]);io=np.nonzero(ou)[0]
L4=pickle.load(open('/home/claude/w/lip4s.pkl','rb'))
def snap(p,k=12):
    dd,j=tr.query(p,k=k);j=io[j];w=1/(dd+.2)**2;w/=w.sum(-1,keepdims=True);n=(NV[j]*w[...,None]).sum(-2);n/=np.linalg.norm(n,axis=-1,keepdims=True);q=(V[j]*w[...,None]).sum(-2);return p-((p-q)*n).sum(-1,keepdims=True)*n,n
def tears(name='Clemencia_Lagrimas',nu=20,nv=18,ns=40,juego=False):
    M=mat('MM_Lagrima_Juego',(.93,.92,.88),.04,Alpha=.42,Specular_IOR_Level=.9) if juego else mat('MM_Lagrima_Vidrio',(1,.985,.95),.03,Transmission_Weight=1.,IOR=1.47,Specular_IOR_Level=.6);VV=[];FF=[]
    def drop(p,L,w,h,lean=0):
        s0,n=snap(p);dn=np.array([lean,0,-1.]);dn-=dn@n*n;dn/=np.linalg.norm(dn);sd=np.cross(n,dn);b=len(VV)
        for i in range(nv+1):
            u=i/nv;y=(u-.5)*L;r=np.sin(np.pi*min(1,u*1.0))**.9*(u**1.15)*1.52 if 0<u<1 else 0
            for j in range(nu):
                a=2*np.pi*j/nu;off=np.cos(a)*r*w/2;hh=np.sin(a);c=s0+dn*y+sd*off;c,nn=snap(c,8);VV.append(c+nn*(r*h*(max(hh,0)) -.12*(hh<=0)))
        for i in range(nv):
            for j in range(nu): FF.append((b+i*nu+j,b+i*nu+(j+1)%nu,b+(i+1)*nu+(j+1)%nu,b+(i+1)*nu+j))
    def streak(pts,w,h):
        from scipy.interpolate import CubicSpline
        q=np.array(pts,float);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];q=CubicSpline(s,q)(np.linspace(0,s[-1],ns));q,n=snap(q,8);b=len(VV);m=5
        for i in range(ns):
            t=q[min(i+1,ns-1)]-q[max(i-1,0)];t/=np.linalg.norm(t);sd=np.cross(n[i],t);ww=w*(.75+.25*np.sin(i*.9)*np.sin(i*.37))*min(1,(i+1)/4)
            for j in range(m): a=np.pi*j/(m-1);VV.append(q[i]+sd*np.cos(a)*ww/2+n[i]*(np.sin(a)*h-.03))
        for i in range(ns-1):
            for j in range(m-1): FF.append((b+i*m+j,b+(i+1)*m+j,b+(i+1)*m+j+1,b+i*m+j+1))
    t1,t2,t3=[Xw[I[k]] for k in('t1','t2','t3')]
    drop(t1+[0,0,.4],6.4,2.7,1.5);drop(t2+[0,0,.3],5.0,2.4,1.35);drop(t3+[0,0,.5],6.6,3.0,1.6)
    # reguero de la lágrima del lado derecho del espectador, medido en H: del párpado inferior a la gota
    a=np.array(LID['eRl']);x0=t3[0]+1.9;j=np.argmin(np.abs(a[:,0]-x0));s0=a[j]+[0,0,-4.6];streak([s0,s0*.5+t3*.5+[.6,0,0],t3+[0.05,0,2.6]],.75,.16)
    return mesh(name,VV,FF,None,[M])
def teeth(name='Clemencia_Dientes',n=240,q=9):
    # arcada superior continua (C: fila pegada al labio; H: separación central; A: solo asoma el filo)
    M=mat('MM_Dientes',(.56,.45,.31),.3);U=L4['lUi'];U=U[np.argsort(U[:,0])];cx=(U[0,0]+U[-1,0])/2+.3;R0=15.5
    wd=np.array([4.6,4.9,5.0,6.4,6.4,5.0,4.9,4.6]);gp=np.array([.1,.1,.1,.45,.1,.1,.1]);ed=np.r_[0,np.cumsum(wd)];ed=ed-ed[4];s=np.linspace(ed[0],ed[-1],n);VV=[]
    k=np.clip(np.searchsorted(ed,s,side='right')-1,0,7);u=(s-(ed[k]+ed[k+1])/2)/(wd[k]/2);gw=np.where(np.abs(s)<.6,.9,.45);dist=np.min(np.abs(s[:,None]-ed[None]),1)
    yc=np.interp(cx,U[:,0],U[:,1])+4.0+R0
    from scipy.ndimage import gaussian_filter1d
    X=cx+R0*np.sin(s/R0);zl=gaussian_filter1d(np.interp(X,U[:,0],U[:,2]),6)
    for i in range(q+1):
        v=i/q
        for m in range(n):
            a=s[m]/R0;nn=np.array([np.sin(a),-np.cos(a),0]);gr=np.exp(-(dist[m]/gw[m]*1.6)**2);dep=.75*(1-u[m]**2*.6)-gr*(1.6 if abs(s[m])<1 else .9)-.8*(1-v)**5
            z=zl[m]-1.35+.35*abs(a)+v*5.2+(abs(u[m])**5)*.28*(1-v)**2;p=np.array([cx,yc,0])+nn*(R0+dep);p[2]=z;VV.append(p)
    FF=[(i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j) for i in range(q) for j in range(n-1)];b=len(VV)
    for m in range(n): a=s[m]/R0;VV.append(VV[m]+np.array([-np.sin(a),np.cos(a),0])*2.+[0,0,.5])
    FF+=[(j+1,j,b+j,b+j+1) for j in range(n-1)]
    return mesh(name,VV,FF,None,[M])
def add(): tears();teeth()
