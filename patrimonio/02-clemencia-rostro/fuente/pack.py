import numpy as np,cv2,json,os,shutil,pickle
from geo import *;from cmp import shade,sheet;from place import put;from silm import meas
O='/home/claude/out/';F=cv2.FONT_HERSHEY_SIMPLEX
def lab(im,t): im=im.copy();cv2.rectangle(im,(0,0),(im.shape[1],26),(25,25,25),-1);cv2.putText(im,t,(8,18),F,.5,(240,240,240),1,16);return im
# ciclos
P=np.load('fit1.npz')['P'];cols=[];tab={}
for f,n in(('fit1.npz','0 ajuste de rasgos'),('fit3e.npz','1 ovalo y parpados'),('fit3ce.npz','2 labios y narina'),('fit4e.npz','3-4 perfil, cejas, contornos')):
    d=np.load(f);W,T=d['V'],tri(d['F']);NV=normals(W,T);col=[]
    for v in 'AD':
        im=cv2.imread(f'v/{v}.jpg');h,w=im.shape[:2];r,_,_=shade(v,W,T,NV,(w,h));r=(np.clip(r,0,1)*255).astype(np.uint8);col.append(lab(cv2.resize(r[:1190],(420,551)),'CICLO '+n))
    cols.append(np.vstack(col))
ph=np.vstack([lab(cv2.resize(cv2.imread(f'v/{v}.jpg')[:1190],(420,551)),'FOTO '+v) for v in 'AD']);cv2.imwrite(O+'comparativas/ciclos-de-correccion.jpg',np.hstack([ph]+cols),[1,92])
sheet('fit4e.npz',O+'comparativas/superposicion-contornos.jpg','A B C D E G R H',430)
# ojos y expresión: recorte común foto / anterior / nuevo
R=[]
for v,(x0,y0,x1,y1) in dict(A=(190,200,830,560),G=(60,220,770,620),C=(190,170,670,440),R=(130,240,640,520)).items():
    k=.62;row=[]
    for q,t in((cv2.imread(f'v/{v}.jpg'),'FOTO '+v),(cv2.imread(f'cp_{v}_old.png'),'ANTERIOR'),(cv2.imread(f'cp_{v}_new.png'),'NUEVO')):
        s=1 if t[0]=='F' else k;c=q[int(y0*s):int(y1*s),int(x0*s):int(x1*s)];row.append(lab(cv2.resize(c,(560,300),interpolation=2),t))
    R.append(np.hstack(row))
cv2.imwrite(O+'comparativas/ojos-y-expresion.jpg',np.vstack(R),[1,92])
# fotogrametría
d=np.load('ba.npz');cams={}
FU=dict(A='CLEMENCIA3.JPG (blog, 18-06-2013)',B='CLEMENCIA5.JPG (blog, 2013)',C='L1040859.JPG (blog, 15-09-2010)',D='Hebrea 2012 (3) (blog, 04-02-2012)',E='cartel procesión extraordinaria (blog, 29-11-2015)',F='Hebrea 2012 (1) (blog, 2012)',G='DSC_0051 (blog, 31-01-2010)',H='DSC_0041 (blog, 22-02-2010)',R='clemencia-rostro.jpg (web oficial)',P5='MSC03294 (María Simón, 2026)')
for v,(Rm,s,tx,ty,k) in CAM.items():
    im=cv2.imread(f'v/{v}.jpg');Rn=Rm*S;cams[v]=dict(foto=FU.get(v,v),recorte_px=list(im.shape[1::-1]) if im is not None else None,rotacion_mundo_a_camara=np.round(Rn,6).tolist(),focal_px=round(float(s/k),1),punto_principal_px=[round(float(tx),1),round(float(ty),1)],distancia_mm=round(float(S/k),1),px_por_mm=round(float(np.linalg.norm(Rm[0])*s),3))
json.dump(dict(sistema='mm; X derecha del espectador, -Y frente, Z arriba; origen en el centro de los puntos',escala='SUPUESTA: 56 mm entre pupilas en este sistema',a_modelo='X_m = ((X_mm - b0)/k + a0)/1000',k=float(np.load('fit1.npz')['k']),a0=np.load('fit1.npz')['a0'].tolist(),b0=np.load('fit1.npz')['b0'].tolist(),error_reproyeccion='mediana 2,36 px; p90 7,0 px',camaras=cams),open(O+'fotogrametria/camaras.json','w'),indent=1,ensure_ascii=False)
def ply(fn,X,C=None,cm=''):
    with open(fn,'w') as h:
        h.write(f'ply\nformat ascii 1.0\ncomment {cm}\nelement vertex {len(X)}\nproperty float x\nproperty float y\nproperty float z\n'+('property uchar red\nproperty uchar green\nproperty uchar blue\n' if C is not None else '')+'end_header\n')
        np.savetxt(h,X if C is None else np.c_[X,C],fmt='%.5f' if C is None else ['%.5f']*3+['%d']*3)
ply(O+'fotogrametria/puntos-anatomicos.ply',put(Xw),None,'puntos medidos a mano y triangulados; metros, sistema del modelo');json.dump({k:put(Xw[i][None])[0].round(5).tolist() for k,i in I.items()},open(O+'fotogrametria/puntos-anatomicos.json','w'),indent=1)
cv=np.concatenate([np.concatenate(list(pickle.load(open(f,'rb')).values())) for f in('lid.pkl','lip4s.pkl','brow.pkl')]);ply(O+'fotogrametria/curvas-parpados-labios-cejas.ply',put(cv),None,'curvas trianguladas entre vistas')
s=np.load('smp2048.npz');m=s['m'];w=np.max([s['w'+v] for v in 'ABCGHR'],0);al=cv2.imread('BaseColor2048.png')[m][:,::-1];j=np.nonzero(w>.12)[0];j=np.random.default_rng(0).choice(j,min(250000,len(j)),False);old=np.load('fit4.npz')['old']
ply(O+'fotogrametria/superficie-vista-en-fotos.ply',put(s['P3'][j].astype(float)),al[j],'muestras de la superficie AJUSTADA visibles en fotos; NO es nube densa de correspondencias');shutil.copy('cm/res.txt',O+'fotogrametria/colmap-resultado.txt')
