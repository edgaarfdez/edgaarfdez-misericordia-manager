import numpy as np,pycolmap,cv2,subprocess,sys
from scipy.interpolate import LinearNDInterpolator,NearestNDInterpolator
from scipy.spatial import ConvexHull
import matplotlib.path
r=pycolmap.Reconstruction('sfm/fin'); IM={i.name[:-4]:i for i in r.images.values()}
def vista(k,anc=900,lift=True):
    im=IM[k]; cam=r.cameras[im.camera_id]; f,cx,cy,_=cam.params; X=np.array([r.points3D[p.point3D_id].xyz for p in im.points2D if p.has_point3D()]); Rt=im.cam_from_world().matrix(); R,t=Rt[:,:3],Rt[:,3]; Y=X@R.T+t; uv=Y[:,:2]/Y[:,2:]*f+[cx,cy]
    lo,hi=np.percentile(uv,2,0),np.percentile(uv,98,0); m=(hi-lo)*.16; x0,y0=np.maximum(lo-m,0).astype(int); x1,y1=np.minimum(hi+m,[cam.width,cam.height]).astype(int); g=cv2.imread(f'ref/{k}.jpg')[y0:y1,x0:x1]; s=min(anc/(x1-x0),1.6); g=cv2.resize(g,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)
    L=cv2.cvtColor(g,cv2.COLOR_BGR2GRAY).astype(np.float32)/255; L=np.log(L**2.2+.004); L=L-cv2.GaussianBlur(L,(0,0),40)*.7
    return dict(k=k,K=np.array([f*s,f*s,(cx-x0+.5)*s-.5,(cy-y0+.5)*s-.5],np.float32),R=R.astype(np.float32),t=t.astype(np.float32),g=L.astype(np.float32),bgr=g,X=X,uv=(uv-[x0,y0]+.5)*s-.5,z=Y[:,2],o=(x0,y0),s=s)
def corre(ref,src,rad=7,st=2,it=6,best=2,anc=900,init=None):
    v=[vista(k,anc) for k in [ref]+src]; a=v[0]; H,W=a['g'].shape; yy,xx=np.mgrid[:H,:W]; 
    if init is None:
        allX=np.array([p.xyz for p in r.points3D.values() if p.error<2.5]); Y=allX@a['R'].T+a['t']; uv=Y[:,:2]/Y[:,2:]*a['K'][:2]+a['K'][2:]; z0=np.median(a['z']); own=a['uv']; z=a['z']; b=np.abs(z-np.median(z))<np.percentile(np.abs(z-np.median(z)),98); own,z=own[b],z[b]
        D=LinearNDInterpolator(own,z)(xx,yy); D[np.isnan(D)]=0; ok=D>0; e=np.ptp(z)*.10; D=np.where(ok,cv2.GaussianBlur(D.astype(np.float32),(0,0),6)/np.maximum(cv2.GaussianBlur(ok.astype(np.float32),(0,0),6),1e-3),0)
    else: D,e=init; ok=D>0
    D=D.astype(np.float32); X=np.stack([(xx-a['K'][2])/a['K'][0]*D,(yy-a['K'][3])/a['K'][1]*D,D],-1); n=np.cross(np.gradient(X,axis=1),np.gradient(X,axis=0)); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9; n[n[...,2]>0]*=-1; n[~np.isfinite(n)]=0; n[n[...,2]>-.2]=[0,0,-1]
    with open('mvs/i.bin','wb') as f:
        np.int32(len(v)).tofile(f)
        for q in v: np.int32(q['g'].shape[1]).tofile(f); np.int32(q['g'].shape[0]).tofile(f); [np.ascontiguousarray(q[c]).tofile(f) for c in ('K','R','t','g')]
        D.tofile(f); np.where(ok,D-e,0).astype(np.float32).tofile(f); np.where(ok,D+e,0).astype(np.float32).tofile(f); n.astype(np.float32).tofile(f)
    subprocess.run(['./pm','mvs/i.bin','mvs/o.bin',str(rad),str(st),str(it),str(best)],check=True); o=np.fromfile('mvs/o.bin',np.float32); q=W*H; return a,o[:q].reshape(H,W),o[q:4*q].reshape(H,W,3),o[4*q:].reshape(H,W)
S={'P1130680':['P1130624','DSC0285','P1130685','P1130619'],'P1130624':['P1130685','P1130680','P1130682','P1130619'],'P1130619':['DSC0285','ecce-homo-rostro','P1130680','P1130624'],'P1130685':['P1130624','P1130681','P1130682'],'DSC0285':['P1130619','ecce-homo-rostro','P1130680']}
if __name__=='__main__':
    import time
    for k,s in S.items():
        t=time.time(); a,D,n,C=corre(k,s); np.savez(f'mvs/{k}.npz',D=D,n=n,C=C,**{q:a[q] for q in('K','R','t','bgr')}); print(k,D.shape,round(time.time()-t),'s ncc>.7:',((C<.3)&(D>0)).sum()/(D>0).sum()); 
        sh=np.clip(-(n@np.array([.4,.5,.75])),0,1); sh[D<=0]=0; cv2.imwrite(f'mvs/{k}_n.jpg',np.hstack([a['bgr'],cv2.merge([np.uint8(sh*255)]*3),cv2.merge([np.uint8(np.clip(1-C,0,1)*255)]*3)]))
