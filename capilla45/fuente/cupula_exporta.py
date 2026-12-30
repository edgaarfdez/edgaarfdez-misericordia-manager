import cv2,numpy as np
a=cv2.imread('cupula_master.png').astype(np.float32);N=a.shape[0];yy,xx=np.mgrid[0:N,0:N];r=np.hypot(xx-N/2,yy-N/2)/(N/2)*3.22;th=np.degrees(np.arctan2(xx-N/2,-(yy-N/2)))
z=(r>3.03)&(r<3.15)&(np.abs(th)>45);L=a.sum(2);c=np.median(a[z][L[z]>np.percentile(L[z],55)],0);print('banda',c)
k=np.array([176,203,222.])/c;k=k/k[1]*1.0;k=1+(k-1)*.75;print(k);b=np.clip(a*k,0,255)
# nitidez suave, sin inventar detalle
b=np.clip(b+.35*(b-cv2.GaussianBlur(b,(0,0),1.6)),0,255).astype(np.uint8)
cv2.imwrite('cupula45_maestro.png',b);cv2.imwrite('cupula45.webp',cv2.resize(b,(2048,2048),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,84])
import os;print(os.path.getsize('cupula45.webp')//1024,'KB');cv2.imwrite('v4.jpg',cv2.resize(b,(900,900),interpolation=cv2.INTER_AREA))
