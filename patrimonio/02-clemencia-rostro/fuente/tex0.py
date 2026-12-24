# muestreo multivista en espacio UV
from geo import *
import cv2,pickle,sys
from scipy.interpolate import RBFInterpolator
FN='fit4'
TS=int(sys.argv[1]) if len(sys.argv)>1 else 2048
d=np.load(FN+'.npz');V,F=d['V'],d['F'];T=tri(F);NV=normals(V,T);UV=d['UV'];mp=d['mp'];LID=pickle.load(open('lid.pkl','rb'));lf,cf=pickle.load(open('lm_mesh.pkl','rb'));Ey=np.load(FN+'e.npz');Te=tri(Ey['F'])
at=lambda fb,W:(W[fb[0]]*fb[1][...,None]).sum(1)
lf={k:(mp[a],b) for k,(a,b) in lf.items() if (mp[a]>=0).all() and k not in('lll','llr')}
L4=pickle.load(open('lip4s.pkl','rb'))
def C3(k): return LID[k] if k in LID else L4[k] if k in L4 else at((mp[cf[k][0]],cf[k][1]),V)
def okc(k): return k in LID or k in L4 or (k in cf and (mp[cf[k][0]]>=0).all())
POLY={'A':[(535,118),(640,130),(700,165),(760,230),(800,310),(803,400),(788,480),(793,590),(778,690),(748,780),(712,870),(690,960),(640,1030),(560,1070),(480,1075),(380,1060),(290,1010),(205,935),(168,830),(153,700),(130,560),(130,450),(168,395),(215,290),(290,205),(400,145),(470,120)],
'B':[(540,187),(620,207),(690,255),(738,315),(762,400),(767,490),(752,560),(712,650),(705,740),(675,810),(605,915),(540,985),(480,1020),(400,1045),(300,1015),(200,940),(120,870),(115,700),(123,500),(130,415),(210,335),(300,255),(400,203)],
'C':[(440,132),(530,163),(588,220),(625,290),(635,340),(620,450),(622,560),(612,640),(583,720),(530,825),(475,880),(420,892),(300,880),(180,840),(115,785),(110,745),(155,650),(186,500),(212,380),(245,275),(312,205),(390,135)],
'C2':[(110,812),(300,908),(485,910),(486,1095),(225,1095),(150,960)],
'G':[(225,228),(350,212),(420,222),(520,222),(620,215),(690,250),(738,290),(752,340),(748,480),(736,620),(697,800),(637,915),(587,1000),(540,1050),(460,1078),(350,1075),(250,1035),(155,960),(124,850),(99,700),(79,560),(69,430),(84,345),(130,290)],
'H':[(345,95),(420,110),(480,175),(550,245),(612,300),(640,360),(643,600),(625,740),(595,850),(553,950),(485,1020),(400,1085),(300,1130),(235,1110),(205,1000),(170,930),(210,740),(222,560),(232,390),(275,300),(290,150)],
'R':[(400,187),(520,220),(600,295),(655,400),(735,500),(793,600),(797,720),(770,845),(690,890),(600,945),(400,1040),(330,1010),(245,955),(195,830),(170,740),(170,650),(195,600),(170,460),(195,330),(255,235),(330,192)]}
Ob=obs();CVp=pickle.load(open('cvp2.pkl','rb'))
# ceja como curva 3D: la de A sobre la malla
def unproj(v,q):
    p,z,_=proj(v,V);w,h=1000,1300;i,zb,a,b=raster(np.c_[p,z],T,w,h);q=np.asarray(q,float);xi,yi=np.clip(np.round(q[:,0]).astype(int),0,w-1),np.clip(np.round(q[:,1]).astype(int),0,h-1);t=i[yi,xi];ok=t>=0;f=T[t];bb=np.c_[1-a[yi,xi]-b[yi,xi],a[yi,xi],b[yi,xi]];return (V[f]*bb[...,None]).sum(1)[ok],ok
def res(q,st): s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];t=np.linspace(0,s[-1],max(4,int(s[-1]/st)));return np.c_[np.interp(t,s,q[:,0]),np.interp(t,s,q[:,1])]
brow={k:unproj('A',res(CVp['A'][k],12))[0] for k in('bL','bR')}
def cl(q,poly):
    a,b=poly[:-1],poly[1:];ab=b-a;t=np.clip(((q[:,None]-a)*ab).sum(2)/(ab**2).sum(1),0,1);c=a+t[...,None]*ab;dd=np.linalg.norm(q[:,None]-c,axis=2);j=dd.argmin(1);k=np.arange(len(q));return c[k,j],~(((j==0)&(t[k,0]==0))|((j==len(a)-1)&(t[k,-1]==1)))
warp={}
for v in 'ABCGHR':
    src=[];dst=[]
    for k in Ob[v]:
        if k in lf and k not in('bol','bor','bil','bir','irl','irr'): src.append(proj(v,at(lf[k],V))[0][0]);dst.append(Ob[v][k])
    for k,poly in CVp[v].items():
        if k in('bL','bR'):
            if v=='A': continue
            p=proj(v,brow[k])[0]
        elif okc(k): p=proj(v,C3(k))[0]
        else: continue
        c,ok=cl(p,poly);ok&=np.linalg.norm(c-p,axis=1)<40
        src+=list(p[ok][::2]);dst+=list(c[ok][::2])
    src=np.array(src);dst=np.array(dst);far=np.array([(x,y) for x in range(0,1000,140) for y in range(0,1300,140)],float);far=far[np.min(np.linalg.norm(far[:,None]-src[None],axis=2),1)>110]
    warp[v]=RBFInterpolator(np.r_[src,far],np.r_[dst-src,far*0],kernel='linear',smoothing=4,neighbors=60);print(v,'desajuste px med/p90',np.median(np.linalg.norm(dst-src,axis=1)).round(1),np.percentile(np.linalg.norm(dst-src,axis=1),90).round(1))
# ráster UV
q=UV.reshape(-1,2)*TS;q=np.c_[q[:,0],TS-q[:,1],np.zeros(len(q))];Qf=np.arange(len(q)).reshape(-1,4);TU=tri(Qf);Tg=T
# el ráster descarta por orientación: comprobar ambos sentidos
i,_,a,b=raster(q,TU,TS,TS)
m=i>=0;print('téxeles',m.sum(),m.mean());ti=i[m];bc=np.c_[1-a[m]-b[m],a[m],b[m]].astype(np.float32);f=Tg[ti];P3=(V[f]*bc[...,None]).sum(1);N3=(NV[f]*bc[...,None]).sum(1);N3/=np.linalg.norm(N3,axis=1)[:,None]
S_={}
for v in 'ABCGHR':
    im=cv2.imread(f'v/{v}.jpg').astype(np.float32)/255;h,w=im.shape[:2];p,z,_=proj(v,Ey['V']);it,zb,_,_=raster(np.c_[p,z],Te,w,h);pt,zt,_=proj(v,P3);R=CAM[v][0];nz=N3@R.T;nz=nz[:,2]/np.linalg.norm(nz,axis=1)
    x,y=pt[:,0],pt[:,1];inb=(x>2)&(y>2)&(x<w-3)&(y<h-3);xi=np.clip(x,0,w-1).astype(int);yi=np.clip(y,0,h-1).astype(int)
    zz=np.where(it>=0,zb,-1e9);U_=1000/S;vis=inb&(zt>zz[yi,xi]-U_*(1.0+.5*np.sqrt(1-np.clip(nz,.1,1)**2)/np.clip(nz,.1,1)))&(nz>.12)
    # el mapa de deformación se evalúa en rejilla
    gy,gx=np.mgrid[0:h+8:8,0:w+8:8];G_=warp[v](np.c_[gx.ravel(),gy.ravel()].astype(float)).reshape(gx.shape+(2,)).astype(np.float32);du=cv2.remap(G_,(x/8).astype(np.float32)[None],(y/8).astype(np.float32)[None],1)[0] if len(x)<32000 else np.concatenate([cv2.remap(G_,(x[j:j+30000]/8).astype(np.float32)[None],(y[j:j+30000]/8).astype(np.float32)[None],1)[0] for j in range(0,len(x),30000)])
    xs,ys=(x+du[:,0]).astype(np.float32),(y+du[:,1]).astype(np.float32);c=np.concatenate([cv2.remap(im,xs[j:j+30000][None],ys[j:j+30000][None],cv2.INTER_CUBIC,borderMode=1)[0] for j in range(0,len(x),30000)])
    ms=np.zeros((h,w),np.uint8)
    for k in POLY:
        if k[0]==v: cv2.fillPoly(ms,[np.array(POLY[k],np.int32)],255)
    ms=cv2.erode(ms,np.ones((9,9)));dt=np.clip(cv2.distanceTransform(ms,cv2.DIST_L2,5)/25,0,1);mw=dt[np.clip(ys,0,h-1).astype(int),np.clip(xs,0,w-1).astype(int)]
    S_[v]=(c[:,::-1],np.where(vis,np.clip(nz,0,1)**1.5*mw,0).astype(np.float32),nz.astype(np.float32));print(v,'cobertura',(S_[v][1]>.05).mean().round(3))
    if TS<=2048: 
        t=np.zeros((TS,TS,3),np.uint8);t[m]=np.clip(c*255*(S_[v][1]>.02)[:,None],0,255);cv2.imwrite(f's_{v}.jpg',cv2.resize(t,(900,900),interpolation=3))
np.savez(f'smp{TS}.npz',m=m,P3=P3.astype(np.float32),N3=N3.astype(np.float32),ti=ti,bc=bc,**{f'c{v}':S_[v][0].astype(np.float32) for v in S_},**{f'w{v}':S_[v][1] for v in S_},**{f'n{v}':S_[v][2] for v in S_})
pickle.dump(brow,open('brow.pkl','wb'))
