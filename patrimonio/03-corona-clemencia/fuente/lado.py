import cv2,numpy as np,sys
v,i,out=sys.argv[1],sys.argv[2],sys.argv[3]; b=list(map(float,sys.argv[4].split(','))) if len(sys.argv)>4 else [0,1,0,1]
r=cv2.imread(f'view/r_{v}_{i}.png',-1).astype(np.float32); a=r[...,3:]/255; r=r[...,:3]*a+np.array([14,11,10])*(1-a); p=cv2.imread(f'jpg/{v}.jpg'); H,W=p.shape[:2]; p=p[int(H*(1-b[3])):int(H*(1-b[2])),int(W*b[0]):int(W*b[1])]; p=cv2.resize(p,(r.shape[1],r.shape[0]),interpolation=cv2.INTER_AREA); o=np.hstack([p,r.clip(0,255).astype(np.uint8)])
if len(sys.argv)>5: o=np.vstack([p,r.clip(0,255).astype(np.uint8)])
cv2.imwrite(out,o)
