import pickle,numpy as np,pycolmap,os,shutil,sys
from PIL import Image
sets=[s for s in ('aliked','sift') if os.path.exists(f'sfm/m_{s}.pkl')]
D={}; [D.update(pickle.load(open(f'sfm/m_{s}.pkl','rb'))) for s in sets]; N=sorted({k[1] for k in D}|{k[2] for k in D})
F35={'P1130619':31.83,'P1130623':13.94,'P1130624':13.94,'P1130625':13.94,'P1130680':41.14,'P1130681':41.14,'P1130682':28.9,'P1130683':26.98,'P1130684':26.98,'P1130685':26.98,'P1130686':26.98}
db='sfm/db.db'; 
if os.path.exists(db): os.remove(db)
d=pycolmap.Database.open(db); ids={}; off={}
for n in N:
    w,h=Image.open(f'ref/{n}.jpg').size; f=F35[n]/6.17*4608 if n in F35 else 1.9*max(w,h)
    c=pycolmap.Camera(model='SIMPLE_RADIAL',width=w,height=h,params=[f,w/2,h/2,0.]); c.has_prior_focal_length=n in F35; cid=d.write_camera(c); 
    im=pycolmap.Image(name=n+'.jpg',camera_id=cid); ids[n]=d.write_image(im)
    P=[];
    for s in sets:
        k=next(k for k in D if k[0]==s and n in k[1:]); off[n,s]=sum(map(len,P)); P.append(D[k][0 if k[1]==n else 1])
    d.write_keypoints(ids[n],np.vstack(P).astype(np.float32))
pr=[]
for i,a in enumerate(N):
    for b in N[i+1:]:
        M=[]
        for s in sets:
            k=(s,a,b); fl=False
            if k not in D: k=(s,b,a); fl=True
            m=D[k][2][D[k][3]>.25]; m=m[:,::-1] if fl else m; M.append(m+[off[a,s],off[b,s]])
        M=np.vstack(M)
        if len(M)>=15: d.write_matches(ids[a],ids[b],M.astype(np.uint32)); pr.append((a+'.jpg',b+'.jpg'))
d.close(); open('sfm/pairs.txt','w').write('\n'.join(' '.join(p) for p in pr))
o=pycolmap.TwoViewGeometryOptions(); o.ransac.max_error=6.
pycolmap.verify_matches(db,'sfm/pairs.txt',options=o)
shutil.rmtree('sfm/out',ignore_errors=True); os.makedirs('sfm/out')
p=pycolmap.IncrementalPipelineOptions(); p.min_num_matches=12; p.ba_refine_principal_point=False; p.ba_refine_extra_params=False; p.ba_refine_focal_length=True; p.mapper.init_min_tri_angle=6; p.mapper.abs_pose_min_num_inliers=15; p.mapper.filter_max_reproj_error=5; p.mapper.init_max_error=6;p.mapper.abs_pose_max_error=14; p.triangulation.ignore_two_view_tracks=False
R=pycolmap.incremental_mapping(db,'ref','sfm/out',p)

r=max(R.values(),key=lambda r:r.num_reg_images()); print(r.num_reg_images(),r.num_points3D(),r.compute_mean_reprojection_error())
for im in r.images.values():
    n=im.name[:-4]; c=r.cameras[im.camera_id]
    if n in F35: q=c.params.copy(); q[0]=F35[n]/6.17*4608; q[3]=0; c.params=q
for it in range(4):
    o=pycolmap.BundleAdjustmentOptions(); o.refine_principal_point=False; o.refine_extra_params=False; o.refine_focal_length=it>1; pycolmap.bundle_adjustment(r,o)
    om=pycolmap.ObservationManager(r); om.filter_all_points3D(3.0 if it else 6.0,1.5); print(it,r.num_points3D(),r.compute_mean_reprojection_error())
os.makedirs('sfm/fin',exist_ok=True); r.write('sfm/fin'); r.export_PLY('sfm/fin/p.ply')
P=np.array([p.xyz for p in r.points3D.values()]); ctr=np.median(P,0); V={}
for im in r.images.values(): v=im.projection_center()-ctr; V[im.name[:-4]]=v/np.linalg.norm(v); print(im.name,im.num_points3D,'f',round(r.cameras[im.camera_id].params[0]),'exif',round(F35.get(im.name[:-4],0)/6.17*4608),'dist',round(np.linalg.norm(v),2))
k=list(V); print('angulos'); [print(a[-4:],*[f"{np.degrees(np.arccos(np.clip(V[a]@V[b],-1,1))):4.0f}" for b in k]) for a in k]
