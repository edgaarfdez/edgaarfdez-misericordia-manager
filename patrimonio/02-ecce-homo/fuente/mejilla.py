"""Devuelve a la mejilla y sien izquierdas la policromía fotografiada (P1130680, 619, DSC0285); el reflejo solo queda donde no llega ninguna foto."""
from color import *; S=8192; sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
d=np.load('mvs/h5.npz'); A=np.load('mvs/lodA.npz'); O=np.load('mvs/lodA_buena.npz'); Va,Fa=A['V'],A['F']; pV,pp=d['V'],d['patch']; j=cKDTree(pV[::3]).query(Va)[1]*3; esp=pp[j]; piel=d['piel'][j]; h=np.load('mvs/h5_antes.npz'); s0=escena(h['V'],h['F']); so=escena(O['V'],O['F']); N=normv(taubin(A['V0'],lap(A['F0'],len(A['V0'])),np.ones(len(A['V0'])),10),A['F0'])[A['vm']]
w=np.zeros(len(Va))
for k in ('P1130680','P1130619','DSC0285'):
    u,_=proy(k,Va); C_=centro(k); D=C_-Va; L_=np.linalg.norm(D,axis=1); D/=L_[:,None]; cs=(D*N).sum(1); v=~np.isfinite(s0.cast_rays(o3d.core.Tensor(np.c_[Va+N*.05+D*.02,D].astype(np.float32)))['t_hit'].numpy()); w=np.maximum(w,sm(.20,.42,cs)*v)
# suavizado sobre la malla, solo piel
F0=A['F0']; n0=len(A['V0']); acc=np.zeros(n0);cn=np.zeros(n0); np.add.at(acc,A['vm'],w*(piel>.5)); np.add.at(cn,A['vm'],1); w0=acc/np.maximum(cn,1); Lx=lap(F0,n0)
for _ in range(6): w0=np.minimum(w0*.0+Lx@w0,1)
w=w0[A['vm']]*esp; print('zona recuperada, vértices',(w>.5).sum(),'de',esp.sum())
old=cv2.imread('tex/EcceHomo_Cabeza_BaseColor.png').astype(np.float32); im=cv2.imread('base_espejo.png'); idm=np.memmap('mvs/ro.bin',np.int32,'r',shape=(S,S)); bam=np.memmap('mvs/ro.bin',np.float32,'r',offset=4*S*S,shape=(S,S,2)); lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); srgb=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.clip(a,0,1)**(1/2.4)-.055)
def vieja(P):
    c=so.compute_closest_points(o3d.core.Tensor(P.astype(np.float32))); i=c['primitive_ids'].numpy().astype(int); u=c['primitive_uvs'].numpy(); b=np.c_[1-u.sum(1),u]; uv=(O['uv'][O['F'][i]]*b[...,None]).sum(1); H=old.shape[0]; out=np.zeros((len(P),3),np.float32)
    for a in range(0,len(P),30000): q=uv[a:a+30000]*H-.5; out[a:a+30000]=cv2.remap(old,q[:,0].astype(np.float32)[:,None],q[:,1].astype(np.float32)[:,None],1).reshape(-1,3)
    return lin(out/255)
wf=w[Fa].max(1); band=(Va[Fa].mean(1)[:,0]>.62)&(Va[Fa].mean(1)[:,0]<.88)&(piel[Fa].min(1)>.8)&~esp[Fa].any(1)&(Va[Fa].mean(1)[:,1]>-.3); fac=None
def tex(ff):
    for y0 in range(0,S,512):
        idd=np.asarray(idm[y0:y0+512]); yy,xx=np.where((idd>=0)&ff[np.maximum(idd,0)])
        if len(yy): f=idd[yy,xx]; b=np.asarray(bam[y0:y0+512])[yy,xx]; ww=np.c_[1-b.sum(1),b]; yield yy+y0,xx,f,ww,(Va[Fa[f]]*ww[...,None]).sum(1)
r=[]
for y,x,f,ww,P in tex(band): q=slice(None,None,40); r.append(np.log(lin(im[y[q],x[q]]/255.)+.002)-np.log(vieja(P[q])+.002))
fac=np.exp(np.median(np.vstack(r),0)); print('igualación de tono',fac.round(3))
for y,x,f,ww,P in tex(wf>.001): m=(w[Fa[f]]*ww).sum(1)[:,None]; c=lin(im[y,x]/255.)*(1-m)+vieja(P)*fac*m; im[y,x]=np.uint8(np.clip(srgb(c)*255+.5,0,255))
cv2.imwrite('tex8/EcceHomo_Cabeza_BaseColor.png',im,[cv2.IMWRITE_PNG_COMPRESSION,3])
