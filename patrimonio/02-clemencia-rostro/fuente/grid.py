import cv2,sys,numpy as np
v,x0,y0,x1,y1,s=sys.argv[1],*map(float,sys.argv[2:7]);im=cv2.imread(f'v/{v}.jpg');x0,y0,x1,y1=map(int,(x0,y0,x1,y1));c=cv2.resize(im[y0:y1,x0:x1],None,fx=s,fy=s,interpolation=2)
st=20
for x in range((x0//st+1)*st,x1,st):
    X=int((x-x0)*s);b=x%100==0;c[:,X]=c[:,X]*.55+np.array((0,255,255) if b else (255,255,0))*.45
    if x%40==0:cv2.putText(c,str(x),(X+1,11),0,.38,(0,255,0),1,16)
for y in range((y0//st+1)*st,y1,st):
    Y=int((y-y0)*s);b=y%100==0;c[Y]=c[Y]*.55+np.array((0,255,255) if b else (255,255,0))*.45
    if y%40==0:cv2.putText(c,str(y),(1,Y-1),0,.38,(0,255,0),1,16)
cv2.imwrite(sys.argv[7],c)
