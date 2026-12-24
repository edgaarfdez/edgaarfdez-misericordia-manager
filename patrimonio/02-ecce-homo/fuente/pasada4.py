import numpy as np,cv2,subprocess,time,sys,open3d as o3d
from denso import vista,r
from scipy.ndimage import distance_transform_edt
sup=sys.argv[1]; sal=sys.argv[2]; anc=int(sys.argv[3]); rad=int(sys.argv[4]); ran=float(sys.argv[5]); lam=float(sys.argv[6])
al=np.load('mvs/nube_c.npz'); Bm,o=al['Bm'].astype(float),al['o'].astype(float); iB=np.linalg.inv(Bm); d=np.load(sup); V=(d['V']-o)@iB.T; F=d['F']; esc=np.linalg.norm(iB[:,0])
from casco import malla
HV,HF=malla(np.load('mvs/casco.npy')); hs=o3d.t.geometry.RaycastingScene(); hs.add_triangles(o3d.core.Tensor(((HV-o)@iB.T).astype(np.float32)),o3d.core.Tensor(HF.astype(np.uint32)))
sc=o3d.t.geometry.RaycastingScene(); sc.add_triangles(o3d.core.Tensor(V.astype(np.float32)),o3d.core.Tensor(F.astype(np.uint32)))
S={'P1130680':['P1130624','DSC0285','P1130685','P1130619','P1130623'],'P1130681':['P1130625','DSC0286','P1130686','P1130619'],'P1130624':['P1130685','P1130680','P1130682','P1130684'],'P1130625':['P1130686','P1130681','P1130683'],'P1130619':['DSC0285','ecce-homo-rostro','P1130680','P1130624'],'P1130685':['P1130624','P1130681','P1130682','P1130623'],'DSC0285':['P1130619','ecce-homo-rostro','P1130680'],'ecce-homo-rostro':['P1130619','DSC0285','P1130680']}
if len(sys.argv)>7: S={k:S[k] for k in sys.argv[7].split(',')}
for k,src in S.items():
    t0=time.time(); v=[vista(q,anc) for q in [k]+src]; a=v[0]; H,W=a['g'].shape; yy,xx=np.mgrid[:H,:W]; R,t=a['R'].astype(float),a['t'].astype(float); C=-R.T@t; dr=np.stack([(xx-a['K'][2])/a['K'][0],(yy-a['K'][3])/a['K'][1],np.ones_like(xx,float)],-1)@R
    q=sc.cast_rays(o3d.core.Tensor(np.concatenate([np.broadcast_to(C,dr.shape),dr],-1).astype(np.float32))); D=q['t_hit'].numpy(); n=q['primitive_normals'].numpy()@R.T; ok=np.isfinite(D); D[~ok]=0; E_=np.full(D.shape,ran*esc,np.float32); ry=o3d.core.Tensor(np.concatenate([np.broadcast_to(C,dr.shape),dr],-1).astype(np.float32)); qh=hs.cast_rays(ry); Dh=qh['t_hit'].numpy(); P3=(C+dr*np.where(np.isfinite(Dh),Dh,0)[...,None])@Bm.T+o; uso=~ok&np.isfinite(Dh)&((P3[...,2]>-.4)); D[uso]=Dh[uso]; n[uso]=(qh['primitive_normals'].numpy()@R.T)[uso]; E_[uso]=.17*esc; ok|=uso
    # superficie previa suavizada (sin saltos de contorno)
    n*=-np.sign(n[...,2:]+1e-9); n[~ok]=[0,0,-1]; n[n[...,2]>-.2]=[0,0,-1]; n/=np.linalg.norm(n,axis=-1,keepdims=True); e=ran*esc
    with open('mvs/i.bin','wb') as f:
        np.int32(len(v)).tofile(f)
        for q in v: np.int32(q['g'].shape[1]).tofile(f); np.int32(q['g'].shape[0]).tofile(f); [np.ascontiguousarray(q[c]).tofile(f) for c in ('K','R','t','g')]
        D=D.astype(np.float32); D.tofile(f); np.where(ok,D-E_,0).astype(np.float32).tofile(f); np.where(ok,D+E_,0).astype(np.float32).tofile(f); n.astype(np.float32).tofile(f)
    subprocess.run(['./pm2','mvs/i.bin','mvs/o.bin',str(rad),'2','4','2',str(lam)],check=True); u=np.fromfile('mvs/o.bin',np.float32); w=W*H
    np.savez(f'mvs/{sal}_{k}.npz',D=u[:w].reshape(H,W),n=u[w:4*w].reshape(H,W,3),C=u[4*w:].reshape(H,W),K=a['K'],R=a['R'],t=a['t'],bgr=a['bgr']); print(k,(H,W),round(time.time()-t0),'s',((u[4*w:]<.3)&(u[:w]>0)).sum()/(u[:w]>0).sum(),flush=True)
