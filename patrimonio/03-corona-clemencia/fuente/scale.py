import pillow_heif,glob,numpy as np,pycolmap
from PIL import Image
names="6142 6147 6149 6155 6152 6170 6176 6168 6169 6167 6166 6165 6163 6164 6157 6161 6158 6159 6162 6160 6156 6151 6154 6153 6139 6140 6148 6141 6138 6144 6145 6143 6146".split()
fs=sorted(glob.glob('/tmp/claude-tool-results/*/mcp-Google_Drive-blob-*.bin'))
r=pycolmap.Reconstruction('sfm/out/0'); f=np.load('frame0.npz'); out=[]
for n in sorted(names):
    h=pillow_heif.open_heif(fs[names.index(n)]); D=h.info['depth_images']
    if not D: continue
    d=D[0]; a=np.asarray(d).astype(float); md=d.info['metadata']; disp=md['d_min']+a/255*(md['d_max']-md['d_min'])
    im=r.find_image_with_name(n+'.jpg'); cam=r.cameras[im.camera_id]
    if (a.shape[1]>a.shape[0])!=(cam.width>cam.height): print(n,'orient',a.shape); disp=np.rot90(disp,-1)
    H,W=disp.shape; T=im.cam_from_world()
    Z=[];S=[]
    for p in im.points2D:
        if not p.has_point3D(): continue
        q=r.points3D[p.point3D_id]
        if abs((q.xyz-f['c0'])@f['n'])>.08: continue
        z=(T*q.xyz)[2]; u=int(p.xy[0]/cam.width*W); v=int(p.xy[1]/cam.height*H)
        if 0<=u<W and 0<=v<H: Z.append(1/z); S.append(disp[v,u])
    Z=np.array(Z);S=np.array(S)
    k=np.median(S/Z); A=np.polyfit(Z,S,1); cc=np.corrcoef(Z,S)[0,1]
    print(n,len(Z),'mm/u %.1f'%(1000/k),'afin %.1f + %.3f'%(1000/A[0],A[1]),'corr %.2f'%cc,'rango disp',round(md['d_min'],2),round(md['d_max'],2)); out.append(1000/k)
print('mediana',np.median(out),np.percentile(out,[10,90]))
