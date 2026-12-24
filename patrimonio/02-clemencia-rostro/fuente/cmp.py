import sys,cv2
from geo import *
def shade(v,W,T,NV,wh,L=(-.35,.55,.75),col=None):
    p,z,_=proj(v,W);i,zb,a,b=raster(np.c_[p,z],T,*wh);n=interp(NV@CAM[v][0].T*S,T,i,a,b);l=np.array(L)/np.linalg.norm(L);s=np.clip(n@l,0,1);im=(np.dstack([s*.8+.18]*3)*(i>=0)[...,None]) if col is None else interp(col,T,i,a,b)*(s*.8+.25)[...,None]
    return im,i,zb
def sheet(npz,out,views='A B C G D E R H',tw=430,col=None):
    d=np.load(npz);W,F=d['V'],d['F'];T=tri(F);NV=normals(W,T);R_=[]
    O=obs();CVp=conv(CV);SIp=conv(SI)
    for v in views.split():
        im=cv2.imread(f'v/{v}.jpg');h,w=im.shape[:2];r,i,zb=shade(v,W,T,NV,(w,h));r=(np.clip(r,0,1)*255).astype(np.uint8);r=np.ascontiguousarray(r)
        e=cv2.Canny(r,40,90);ph=im.copy();ph[cv2.dilate(e,np.ones((2,2),np.uint8))>0]=(0,255,0)
        for q in list(CVp.get(v,{}).values())+list(SIp.get(v,[])): cv2.polylines(r,[q.astype(int)],False,(0,120,255),2,16)
        pt=np.concatenate([np.array(list(O[v].values()))]);x0,y0=pt.min(0)-[110,140];x1,y1=pt.max(0)+[110,190];x0,y0=max(0,int(x0)),max(0,int(y0));x1,y1=min(w,int(x1)),min(h,int(y1));k=tw/(x1-x0);f=lambda q:cv2.resize(q[y0:y1,x0:x1],(tw,int((y1-y0)*k)),interpolation=3)
        R_.append(np.hstack([f(ph),f(r)]))
    H=max(q.shape[0] for q in R_);R_=[cv2.copyMakeBorder(q,0,H-q.shape[0],0,8,0) for q in R_];m=(len(R_)+1)//2 if len(R_)>4 else len(R_)
    if len(R_)%m: R_.append(R_[0]*0)
    cv2.imwrite(out,np.vstack([np.hstack(R_[i:i+m]) for i in range(0,len(R_),m)]))
def texshade(v,npz,albf,wh,eye=True):
    from tex_view import view
    return view(v,npz,albf,wh)
if __name__=='__main__': sheet(sys.argv[1],sys.argv[2],*sys.argv[3:4])
